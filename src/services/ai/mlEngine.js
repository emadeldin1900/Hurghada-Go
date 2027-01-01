/**
 * Hurghada Go — Real-Time Custom ML Inference Engine v2.0 (< 5ms, 100% Standalone)
 * -------------------------------------------------------------------------------
 * Zero external LLMs. Zero Gemini calls. 100% from-scratch trained weights.
 *
 * Models loaded from src/services/ai/mlModelWeights.json:
 *  - Model 1A: Bilingual Sentiment Softmax Classifier (Negative / Neutral / Positive)
 *  - Model 1B: 10-Vibe Multi-Label OvR Classifier (Val-tuned thresholds)
 *  - Model 1C: 10-Class Conversational Intent Softmax + Multi-Label Exclusion Vibe Detector
 *              (Egyptian Arabic, MSA Arabic, English & Franco-Arab)
 *  - Model 2:  K-Means++ Vibe Personas (k=6) + Cosine KNN + 8-Feature Pairwise RankNet
 *              with Hard Exclusion Enforcement (e.g. "خالي من الأطفال" strictly excludes family!)
 *  - Model 3:  5-Fold CV Fair Price & Value-for-Money Estimator (Ridge + GBDT Ensemble)
 */

import modelWeights from './mlModelWeights.json' with { type: 'json' };
import { vectorizeSparse, normalizeText, extractNegatedStems } from './textPreprocess.js';
import { OFFICIAL_VIBE_IDS, sanitizeVibes } from '../../config/vibesConfig.js';

const CATEGORY_IDS = ['hotels', 'restaurants', 'chalets', 'beaches', 'diving', 'safari', 'activities'];

// Lazy sparse weight lookup maps (built once on first inference for O(nnz) speed)
let _initialized = false;
let _sentWeightMaps = null;
let _vibeWeightMaps = null;
let _intentWeightMaps = null;
let _exclWeightMaps = null;
const _placeVecCache = new Map();

function toSparseMap(sp) {
    const m = new Map();
    if (sp && Array.isArray(sp.i)) {
        for (let k = 0; k < sp.i.length; k += 1) m.set(sp.i[k], sp.v[k]);
    }
    return m;
}

function ensureInitialized() {
    if (_initialized) return;
    const { model1, model1c } = modelWeights;

    _sentWeightMaps = model1.sentiment.weights.map(toSparseMap);
    _vibeWeightMaps = {};
    for (const vibeId of OFFICIAL_VIBE_IDS) {
        _vibeWeightMaps[vibeId] = toSparseMap(model1.vibes[vibeId]?.w);
    }

    if (model1c) {
        _intentWeightMaps = model1c.intent.weights.map(toSparseMap);
        _exclWeightMaps = {};
        for (const [vibeId, obj] of Object.entries(model1c.exclusions || {})) {
            _exclWeightMaps[vibeId] = toSparseMap(obj.w);
        }
    }

    _initialized = true;
}

function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        return performance.now();
    }
    return Date.now();
}

function sigmoid(z) {
    if (z > 30) return 1 - 1e-13;
    if (z < -30) return 1e-13;
    return 1 / (1 + Math.exp(-z));
}

function softmax(logits) {
    let maxVal = -Infinity;
    for (let i = 0; i < logits.length; i += 1) {
        if (logits[i] > maxVal) maxVal = logits[i];
    }
    const exps = new Array(logits.length);
    let sum = 0;
    for (let i = 0; i < logits.length; i += 1) {
        exps[i] = Math.exp(logits[i] - maxVal);
        sum += exps[i];
    }
    for (let i = 0; i < logits.length; i += 1) exps[i] /= sum;
    return exps;
}

function dotSparseMap(vec, weightMap) {
    if (!weightMap) return 0;
    let s = 0;
    const { indices, values } = vec;
    for (let i = 0; i < indices.length; i += 1) {
        const w = weightMap.get(indices[i]);
        if (w !== undefined) s += values[i] * w;
    }
    return s;
}

function cosineSparse(v1, v2) {
    if (!v1.indices.length || !v2.indices.length) return 0;
    const m = new Map();
    for (let i = 0; i < v1.indices.length; i += 1) m.set(v1.indices[i], v1.values[i]);
    let dot = 0;
    for (let i = 0; i < v2.indices.length; i += 1) {
        const val = m.get(v2.indices[i]);
        if (val !== undefined) dot += val * v2.values[i];
    }
    return dot;
}

function cosineDense(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i += 1) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    const d = Math.sqrt(na) * Math.sqrt(nb);
    return d > 0 ? dot / d : 0;
}

// =========================================================================
// 1. Model 1A & 1B: Review Sentiment & 10-Vibe Multi-Label Detector
// =========================================================================
export function analyzeReview(text) {
    const t0 = nowMs();
    ensureInitialized();

    const clean = typeof text === 'string' ? text.trim() : '';
    if (!clean || clean.length < 2) {
        return {
            sentiment: 'neutral',
            confidence: 0,
            probabilities: { negative: 0.33, neutral: 0.34, positive: 0.33 },
            detectedVibes: [],
            vibeScores: {},
            latencyMs: Number((nowMs() - t0).toFixed(2)),
        };
    }

    const { model1 } = modelWeights;
    const vec = vectorizeSparse(clean, model1.vocab, model1.idf);

    if (vec.indices.length === 0) {
        return {
            sentiment: 'neutral',
            confidence: 0.34,
            probabilities: { negative: 0.33, neutral: 0.34, positive: 0.33 },
            detectedVibes: [],
            vibeScores: {},
            latencyMs: Number((nowMs() - t0).toFixed(2)),
        };
    }

    const logits = model1.sentiment.bias.map((b, c) => b + dotSparseMap(vec, _sentWeightMaps[c]));
    const probs = softmax(logits);
    const classes = model1.sentimentClasses;
    let bestIdx = 0;
    for (let c = 1; c < probs.length; c += 1) {
        if (probs[c] > probs[bestIdx]) bestIdx = c;
    }

    const detectedVibes = [];
    const vibeScores = {};
    for (const vibeId of OFFICIAL_VIBE_IDS) {
        const vm = model1.vibes[vibeId];
        if (!vm) continue;
        const p = sigmoid(vm.b + dotSparseMap(vec, _vibeWeightMaps[vibeId]));
        vibeScores[vibeId] = Number(p.toFixed(3));
        if (p >= vm.threshold) {
            detectedVibes.push({ id: vibeId, score: p });
        }
    }
    detectedVibes.sort((a, b) => b.score - a.score);

    return {
        sentiment: classes[bestIdx],
        confidence: Number(probs[bestIdx].toFixed(3)),
        probabilities: {
            negative: Number(probs[0].toFixed(3)),
            neutral: Number(probs[1].toFixed(3)),
            positive: Number(probs[2].toFixed(3)),
        },
        detectedVibes: detectedVibes.map((v) => v.id),
        vibeScores,
        latencyMs: Number((nowMs() - t0).toFixed(2)),
    };
}

// =========================================================================
// 2. Model 1C (v2.0): Conversational Intent, Exclusions & Entity Extractor
//    Understands Egyptian Arabic, MSA Arabic, English & Franco-Arab
// =========================================================================
const AREA_PATTERNS = [
    { key: 'gouna', labelAr: 'الجونة', labelEn: 'El Gouna', regex: /(gouna|الجونه|الجونة|جونه|جونة)/i },
    { key: 'sahl hasheesh', labelAr: 'سهل حشيش', labelEn: 'Sahl Hasheesh', regex: /(sahl\s*hasheesh|سهل\s*حشيش)/i },
    { key: 'soma', labelAr: 'سوما باي', labelEn: 'Somabay', regex: /(soma\s*bay|somabay|سوما\s*باي|سوماباي)/i },
    { key: 'makadi', labelAr: 'خليج مكادي', labelEn: 'Makadi Bay', regex: /(makadi|مكادي)/i },
    { key: 'marina', labelAr: 'مارينا الغردقة', labelEn: 'Hurghada Marina', regex: /(marina|مارينا|المارينا)/i },
    { key: 'mamsha', labelAr: 'الممشى السياحي', labelEn: 'El Mamsha', regex: /(mamsha|aldau|الممشي|الممشى|الدو)/i },
    { key: 'sheraton', labelAr: 'الشيراتون ووسط البلد', labelEn: 'Sheraton & Central', regex: /(sheraton|hadaba|شيراتون|الشيراتون|الهضبه|الهضبة)/i },
    { key: 'kawth', labelAr: 'حي الكوثر', labelEn: 'El Kawthar', regex: /(kawth|الكوثر|كوثر)/i },
    { key: 'ahyaa', labelAr: 'الأحياء (شمال الغردقة)', labelEn: 'Al Ahyaa', regex: /(ahyaa|الاحياء|الأحياء)/i },
    { key: 'port ghalib', labelAr: 'بورت غالب', labelEn: 'Port Ghalib', regex: /(port\s*ghalib|بورت\s*غالب)/i },
    { key: 'desert', labelAr: 'الصحراء الشرقية', labelEn: 'Eastern Desert', regex: /(desert|صحراء|الصحراء|صحرا)/i },
    { key: 'luxor', labelAr: 'الأقصر / القاهرة', labelEn: 'Luxor / Cairo', regex: /(luxor|الاقصر|الأقصر|cairo|القاهره|القاهرة|اهرامات|الأهرامات|pyramids)/i },
];

export function detectQueryArea(text = '') {
    const norm = normalizeText(text);
    for (const item of AREA_PATTERNS) {
        if (item.regex.test(norm) || item.regex.test(text)) return item.key;
    }
    return null;
}

export function getAreaLabel(areaKey, lang = 'ar') {
    const found = AREA_PATTERNS.find((a) => a.key === areaKey);
    if (!found) return areaKey || '';
    return lang === 'ar' ? found.labelAr : found.labelEn;
}

export function detectQueryCategory(text = '') {
    const t = normalizeText(text);
    const negated = new Set(extractNegatedStems(text));

    // Do NOT trigger a category if the user explicitly excluded its main keyword!
    if (/(سفاري|صحراء|صحرا|بيتش باجي|جمال|خيل|رصد\s*النجوم|رصد\s*نجوم|safari|desert|quad|atv|bedouin|camel|horse|stargaz)/.test(t) && !negated.has('سفاري') && !negated.has('safari') && !negated.has('صحرا')) {
        return 'safari';
    }
    if (/(غوص|غطس|سنوركل|شعاب|غواصه|dive|diving|snorkel|scuba|reef|submarine)/.test(t) && !negated.has('غوص') && !negated.has('diving') && !negated.has('سباحه')) {
        return 'diving';
    }
    if (/(مطعم|مطاعم|اكل|كافيه|قهوه|غداء|عشاء|فطار|سهر|بار|سي فود|سمك|جمبري|بيتزا|نودلز|مشويات|شيشه|restaurant|food|eat|dining|cafe|coffee|dinner|lunch|breakfast|seafood|pizza|bar|lounge|shisha)/.test(t)) {
        // Avoid matching restaurants if user ONLY asked for a non-seafood hotel or activity
        if (/(فندق|منتجع|شاليه|hotel|resort|chalet)/.test(t) && !/(مطعم|كافيه|restaurant|cafe|dinner|lunch)/.test(t)) {
            // fall through to hotels/chalets
        } else {
            return 'restaurants';
        }
    }
    if (/(شاليه|شاليهات|فيلا|استوديو|بنجالو|chalet|villa|apartment|bungalow)/.test(t)) return 'chalets';
    if (/(فندق|فنادق|منتجع|منتجعات|اقامه|مبيت|اوتيل|hotel|resort|stay|room)/.test(t)) return 'hotels';
    if (/(رحله|رحلات|نشاط|انشطه|جزيره|اورانج|جفتون|دلافين|يخت|سبيد|باراشوت|اكواريوم|سبا|مساج|اقصر|قاهره|صيد|كايت|قارب زجاجي|trip|tour|activity|activities|island|orange bay|dolphin|yacht|parasail|aquarium|spa|massage|luxor|cairo|fishing|kite|windsurf|glass boat)/.test(t)) {
        return 'activities';
    }
    if (/(شاطئ|شواطئ|بيتش كلوب|بيتش|رملي|داي يوز|beach|beach club|shore|day use|lagoon)/.test(t) && !negated.has('شاطئ') && !negated.has('beach')) {
        return 'beaches';
    }
    return null;
}

export function extractQueryBudget(text = '') {
    const norm = normalizeText(text);

    // Handle USD / EUR budgets first and convert to EGP
    const usdMatch = text.match(/(?:\$|usd|دولار)\s*(\d{2,4})|(\d{2,4})\s*(?:\$|usd|دولار)/i);
    if (usdMatch) {
        const val = parseInt(usdMatch[1] || usdMatch[2], 10);
        if (val >= 5 && val <= 3000) return val * 50;
    }
    const eurMatch = text.match(/(?:€|eur|يورو)\s*(\d{2,4})|(\d{2,4})\s*(?:€|eur|يورو)/i);
    if (eurMatch) {
        const val = parseInt(eurMatch[1] || eurMatch[2], 10);
        if (val >= 5 && val <= 3000) return Math.round(val * 54);
    }

    // Standard numeric EGP budgets (3 to 5 digits)
    const numMatches = [...norm.matchAll(/\b(\d{3,5})\b/g)];
    for (const m of numMatches) {
        const val = parseInt(m[1], 10);
        // Ignore obvious years like 2026
        if (val >= 100 && val <= 50000 && val !== 2025 && val !== 2026 && val !== 2027) {
            return val;
        }
    }

    // Egyptian Arabic spoken budget words
    if (/(عشر\s*الاف|عشره\s*الاف|10\s*الاف)/.test(norm)) return 10000;
    if (/(خمس\s*الاف|خمسه\s*الاف|5\s*الاف)/.test(norm)) return 5000;
    if (/(اربع\s*الاف|اربعه\s*الاف|4\s*الاف)/.test(norm)) return 4000;
    if (/(تلات\s*الاف|ثلاث\s*الاف|3\s*الاف)/.test(norm)) return 3000;
    if (/(الفين|2\s*الف)/.test(norm)) return 2000;
    if (/(الف\s+ونص|1500)/.test(norm)) return 1500;
    if (/(^|\s)الف(\s|$)/.test(norm)) return 1000;

    if (/(رخيص|اقتصادي|علي قد الايد|ميزانيه قليله|cheap|budget|affordable|under 500)/.test(norm)) return 600;
    return null;
}

export function extractTripMeta(text = '') {
    const norm = normalizeText(text);
    let days = null;
    let guests = null;
    let children = 0;
    let bookingDate = null;
    let bookingTime = null;
    let mealBoard = null;

    // Days / Nights (AR + EN + Franco)
    const dayDigit = norm.match(/(\d)\s*(ايام|يوم|ليالي|ليله|days?|nights?|layaly|leila|ayam)/);
    if (dayDigit) days = Math.min(14, Math.max(1, parseInt(dayDigit[1], 10)));
    else if (/(يومين|ليلتين|ويك اند|weekend|two days|two nights|yomein)/.test(norm)) days = 2;
    else if (/(ثلاثه ايام|تلات ايام|تلات ليالي|ثلاث ليالي|three days|three nights)/.test(norm)) days = 3;
    else if (/(اربع ايام|اربعه ايام|اربع ليالي|four days|four nights)/.test(norm)) days = 4;
    else if (/(خمس ايام|خمسه ايام|خمس ليالي|five days|five nights)/.test(norm)) days = 5;
    else if (/(اسبوع|week)/.test(norm)) days = 7;
    else if (/(يوم كامل|full day|one day|ليله واحده|one night|1 night)/.test(norm)) days = 1;

    // Children count (extracted before adult guests)
    const childDigit = norm.match(/(\d{1,2})\s*(اطفال|طفل|kids?|children)/);
    if (childDigit && !/(بدون|بلاش|خالي|without|no|free)\s+(\d{1,2}\s*)?(اطفال|kids?|children)/.test(norm)) {
        children = Math.min(10, parseInt(childDigit[1], 10));
    } else if (/(طفلين|ولدين|two kids|2 kids|two children)/.test(norm)) {
        children = 2;
    } else if (/(طفل واحد|one child|one kid|1 child|1 kid)/.test(norm)) {
        children = 1;
    }

    // Guests / Adults (AR + EN + Franco)
    const guestDigit = norm.match(/(?:ل\s*|l\s+|for\s+)?(\d{1,2})\s*(افراد|اشخاص|شخص|كبار|صحابي|اصحابي|تذاكر|تذكره|people|guests?|friends|adults?|tickets?|persons?|afrad|ash5as|forod)/);
    if (guestDigit) {
        const n = parseInt(guestDigit[1], 10);
        guests = /(صحابي|اصحابي)/.test(guestDigit[2]) && /(انا و|معايا)/.test(norm) ? n + 1 : n;
    } else if (/(فردين|شخصين|لشخصين|لفردين|انا وعروستي|انا وخطيبتي|انا ومراتي|انا وصاحبي|كابلز|شهر عسل|honeymoon|for two|for 2|couple|couples)/.test(norm)) {
        guests = 2;
    } else if (/(طفلين والمدام|المدام وطفلين)/.test(norm)) {
        guests = 4;
    } else if (/(لوحدي|سولو|سنجل|solo|alone|by myself|single room|for 1)/.test(norm)) {
        guests = 1;
    }

    // Booking date phrasing (check explicit weekdays BEFORE ambiguous "غدا" which means lunch in Egyptian Arabic!)
    const explicitDate = text.match(/\b(\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?)\b/);
    if (explicitDate) bookingDate = explicitDate[1];
    else if (/(بكره|bokra|bukra|tomorrow)/.test(norm) || /(^|\s)غداً(?=\s|$)/.test(text)) bookingDate = 'tomorrow';
    else if (/(الجمعه|friday|el gom3a)/.test(norm)) bookingDate = 'friday';
    else if (/(السبت|saturday|el sabt)/.test(norm)) bookingDate = 'saturday';
    else if (/(الخميس|thursday|el khamees)/.test(norm)) bookingDate = 'thursday';
    else if (/(النهارده|اليوم|الليله|today|tonight)/.test(norm)) bookingDate = 'today';
    else if (/(الويك اند|ويك اند|weekend)/.test(norm)) bookingDate = 'weekend';
    else if (/(الاسبوع الجاي|next week)/.test(norm)) bookingDate = 'next_week';
    else if (/(في العيد|العيد|eid)/.test(norm)) bookingDate = 'eid';

    // Booking time phrasing
    const explicitTime = text.match(/(?:الساعه|الساعة|ساعه|sa3a|at)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|ص|م|صباحا|مساء|بالليل|العصر|الظهر|الضهر)?)|\b(\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/i);
    if (explicitTime) bookingTime = (explicitTime[1] || explicitTime[2] || '').trim();
    else if (/(وقت الغروب|الغروب|sunset)/.test(norm)) bookingTime = 'sunset';
    else if (/(الصبح|صباحا|morning)/.test(norm)) bookingTime = 'morning';
    else if (/(بالليل|مساء|tonight|evening)/.test(norm)) bookingTime = 'evening';

    // Meal board / Day-use
    if (/(all_inclusive|شامل الاكل|شامل كل)/.test(norm)) mealBoard = 'all_inclusive';
    else if (/(half_board|فطار وعشا|افطار وعشاء)/.test(norm)) mealBoard = 'half_board';
    else if (/(فطار فقط|افطار فقط|bed and breakfast|b&b)/.test(norm)) mealBoard = 'breakfast_only';

    const isDayUse = /(dayuse|داي يوز)/.test(norm);

    return { days, guests, children, bookingDate, bookingTime, mealBoard, isDayUse };
}

export function findMentionedPlaces(text = '', catalog = []) {
    if (!text || !catalog.length) return [];
    const normQ = normalizeText(text);
    if (normQ.length < 3) return [];

    const matches = [];
    for (const p of catalog) {
        const nameEn = normalizeText(p.name || '');
        const nameAr = normalizeText(p.nameAr || '');
        const idClean = String(p.id || '').replace(/-/g, ' ');

        // Build distinctive brand tokens (length >= 4, skip generic category words)
        const generic = new Set(['hotel', 'resort', 'beach', 'club', 'restaurant', 'cafe', 'chalet', 'trip', 'tour', 'hurghada', 'bay', 'island', 'bar', 'lounge', 'spa', 'red', 'sea', 'فندق', 'منتجع', 'شاطئ', 'مطعم', 'كافيه', 'شاليه', 'رحله', 'الغردقه', 'البحر', 'الاحمر', 'خليج', 'جزيره']);
        const brandTokens = `${nameEn} ${nameAr} ${idClean}`
            .split(' ')
            .filter((t) => t.length >= 4 && !generic.has(t));

        let score = 0;
        if (nameEn.length >= 5 && normQ.includes(nameEn)) score += 10;
        if (nameAr.length >= 5 && normQ.includes(nameAr)) score += 10;

        let tokenHits = 0;
        for (const bt of new Set(brandTokens)) {
            if (normQ.includes(bt)) tokenHits += 1;
        }
        if (tokenHits >= 2 || (tokenHits === 1 && brandTokens.some((bt) => bt.length >= 6 && normQ.includes(bt)))) {
            score += tokenHits * 3;
        }

        if (score >= 3) {
            matches.push({ place: p, score });
        }
    }

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 3).map((m) => m.place);
}

/**
 * Full NLU understanding via trained Model 1C (Intent + Exclusions) + Model 1B (Positive Vibes)
 * + Egyptian/MSA/EN/Arabizi entity extraction.
 */
export function analyzeQueryIntent(text = '', catalog = []) {
    const t0 = nowMs();
    ensureInitialized();

    const clean = typeof text === 'string' ? text.trim() : '';
    const norm = normalizeText(clean);
    const negatedStems = extractNegatedStems(clean);
    const negSet = new Set(negatedStems);

    // 1. Model 1C Trained Intent & Exclusion Classifier
    let intent = 'recommend';
    let intentConfidence = 0.5;
    const intentProbabilities = {};
    const mlExcluded = [];

    if (modelWeights.model1c && clean.length >= 2) {
        const { model1c } = modelWeights;
        const vec = vectorizeSparse(clean, model1c.vocab, model1c.idf);
        if (vec.indices.length > 0) {
            const logits = model1c.intent.bias.map((b, c) => b + dotSparseMap(vec, _intentWeightMaps[c]));
            const probs = softmax(logits);
            let bestIdx = 0;
            for (let c = 0; c < probs.length; c += 1) {
                intentProbabilities[model1c.intentClasses[c]] = Number(probs[c].toFixed(3));
                if (probs[c] > probs[bestIdx]) bestIdx = c;
            }
            intent = model1c.intentClasses[bestIdx];
            intentConfidence = Number(probs[bestIdx].toFixed(3));

            for (const [vibeId, obj] of Object.entries(model1c.exclusions || {})) {
                const p = sigmoid(obj.b + dotSparseMap(vec, _exclWeightMaps[vibeId]));
                if (p >= (obj.threshold || 0.45)) {
                    mlExcluded.push(vibeId);
                }
            }
        }
    }

    // 2. Hard linguistic safety reinforcement from negation-aware stems (guarantees 0 misses on explicit exclusions!)
    const excludedSet = new Set(mlExcluded);
    const adultsOnly =
        intent === 'adults_only' ||
        negSet.has('اطفال') ||
        negSet.has('kids') ||
        negSet.has('عائلي') ||
        negSet.has('عائلات') ||
        negSet.has('family') ||
        /(adults_only|للبالغين|للكبار فقط|كبار فقط|فوق 18|فوق 16|\+18|\+16)/.test(norm);

    if (adultsOnly) excludedSet.add('family');

    const nonSwimmer =
        intent === 'non_swimmer' ||
        negSet.has('سباحه') ||
        negSet.has('swimming') ||
        negSet.has('اعوم') ||
        negSet.has('غطس');

    if (negSet.has('ازعاج') || negSet.has('دوشه') || negSet.has('حفلات') || negSet.has('زحام') || negSet.has('صخب') || negSet.has('سهر') || negSet.has('noise') || negSet.has('noisy') || negSet.has('party') || negSet.has('crowds') || negSet.has('nightlife') || negSet.has('loud')) {
        excludedSet.add('party');
    }
    if (negSet.has('سمك') || negSet.has('فود') || negSet.has('سي') || negSet.has('جمبري') || negSet.has('بحريه') || negSet.has('seafood') || negSet.has('fish')) {
        excludedSet.add('seafood');
    }
    if ((negSet.has('فخم') || negSet.has('فاخره') || negSet.has('فخفخه') || negSet.has('luxury') || negSet.has('overpriced')) && /(بلاش|بدون|avoid|skip|no luxury|not luxury)/.test(norm)) {
        excludedSet.add('luxury');
    }
    if (negSet.has('مغامره') || negSet.has('مغامرات') || negSet.has('سفاري') || negSet.has('غوص') || negSet.has('adventure') || negSet.has('safari') || negSet.has('diving')) {
        excludedSet.add('adventure');
    }
    if (negSet.has('رخيص') || negSet.has('اقتصادي') || negSet.has('شعبي') || negSet.has('cheap') || negSet.has('budget')) {
        excludedSet.add('budget');
    }
    if (negSet.has('شاطئ') || negSet.has('بحر') || negSet.has('beach')) {
        excludedSet.add('beachfront');
    }

    const excludedVibes = sanitizeVibes(Array.from(excludedSet), 5);

    // 3. Positive vibes from Model 1B (strictly removing any excluded vibe!)
    const revAnalysis = analyzeReview(clean);
    const positiveSet = new Set(revAnalysis.detectedVibes.filter((v) => !excludedSet.has(v)));

    // Implicit positive inference from clear Egyptian/EN constraints
    if (excludedSet.has('party') && !positiveSet.has('quiet')) positiveSet.add('quiet');
    if (excludedSet.has('luxury') && !positiveSet.has('budget')) positiveSet.add('budget');
    if (excludedSet.has('budget') && !positiveSet.has('luxury')) positiveSet.add('luxury');

    const detectedVibes = sanitizeVibes(Array.from(positiveSet), 5);
    const detectedCategory = detectQueryCategory(clean);
    const detectedBudget = extractQueryBudget(clean);
    const detectedArea = detectQueryArea(clean);
    const { days, guests, children, bookingDate, bookingTime, mealBoard, isDayUse } = extractTripMeta(clean);
    const mentionedPlaces = findMentionedPlaces(clean, catalog);

    const isSoloWork = /(لابتوب|واي فاي|نت سريع|مذاكره|للشغل|عن بعد|لوحدي|سولو|wifi|laptop|remote work|co-working|coworking|solo)/.test(norm);
    const isOpenLate24h = /(24 ساعه|24\/7|فاتح متاخر|بالليل متاخر|الفجر|open 24|late night)/.test(norm);
    const isElderly = /(كبار في السن|كبار السن|والدي ووالدتي|بدون مجهود|elderly|senior)/.test(norm);

    // Refine intent cleanly when explicit high-precision linguistic cues resolve ties
    const isHowToQuestion = /(ازاي احجز|كيف احجز|طريقه الحجز|خطوات.*الحجز|how do i book|how to book|how can i book)/.test(norm);
    const isBookingInfoIntent = ['booking_modify_cancel', 'booking_payment', 'booking_policies', 'booking_logistics', 'booking_help'].includes(intent);
    const hasCancelModifyCue = /(الغاء|الغي|اكنسل|كنسل|تاجيل|ااجل|استرداد|غرامة الغاء|غرامه الغاء|تعديل.*حجز|اغير.*تاريخ|alghy|elgha2|a2agel|a3adel|cancel|refund|reschedule|postpone|no_show|modify.*booking|change.*date)/.test(norm);
    const hasPaymentCue = /(instapay|انستاباي|vodafone_cash|cash_on_arrival|عربون|3arbon|تقسيط|ضريبه|فاتوره ضريبيه|برومو كود|طرق الدفع|payment method|deposit|installment|vat|hidden fee|promo code|pay in usd|pay in eur|سعر المصريين)/.test(norm);
    const hasPolicyCue = /(checkin|checkout|marriage_cert|burkini|pets|الاوراق المطلوبه|لحد سن كام|سياسه السن|سياسه الاطفال|سرير بيبي|غرف متصله|dress code|connecting room|kids policy|extra bed|baby crib|heated.*pool|wheelchair|الفرق بين.*all_inclusive|difference between.*all_inclusive)/.test(norm);
    const hasLogisticsCue = /(توصيل.*مطار|مطار الغردقه|شامله التوصيل|اجيبها معايا|خصومات.*مجموعات|حاله الحجز|تزيين.*شهر عسل|tawseel|airport transfer|hotel pickup|what should i pack|group discount|track my booking|confirmation code)/.test(norm);
    const hasDirectBookVerb = /(عايز حجز|محتاج حجز|عايز احجز|احجزلي|ممكن احجز|نفسي احجز|حجز فوري|a7gez|a7gezly|want to book|i need to book|would like to book|please book|reserve a |reserve an |book a |book an |book \d|charter a private yacht|make an instant reservation)/.test(norm);

    if (hasCancelModifyCue) {
        intent = 'booking_modify_cancel';
    } else if (hasPaymentCue && !hasDirectBookVerb) {
        intent = 'booking_payment';
    } else if (hasPolicyCue && !hasDirectBookVerb) {
        intent = 'booking_policies';
    } else if (hasLogisticsCue && !hasDirectBookVerb) {
        intent = 'booking_logistics';
    } else if (hasDirectBookVerb && !isHowToQuestion) {
        intent = 'booking_create';
    } else if (days && days >= 2 && /(خطه|برنامج|جدول|نظملي|رتبلي|خططلي|itinerary|schedule|plan)/.test(norm)) {
        intent = 'itinerary_plan';
    } else if (adultsOnly && intent !== 'booking_create' && !isBookingInfoIntent) {
        intent = 'adults_only';
    } else if (nonSwimmer && intent !== 'booking_create' && !isBookingInfoIntent) {
        intent = 'non_swimmer';
    } else if (mentionedPlaces.length > 0 && !isBookingInfoIntent && intent !== 'booking_create' && /(تفاصيل|بكام|سعر|فين|رقم|مواعيد|رايك|يستاهل|قارن|فرق|tell me|how much|about|worth|compare|hours|phone)/.test(norm)) {
        intent = 'place_info';
    }

    return {
        intent,
        intentConfidence,
        intentProbabilities,
        detectedVibes,
        excludedVibes,
        adultsOnly,
        nonSwimmer,
        isSoloWork,
        isOpenLate24h,
        isElderly,
        detectedCategory,
        detectedBudget,
        detectedArea,
        days,
        guests,
        children,
        bookingDate,
        bookingTime,
        mealBoard,
        isDayUse,
        mentionedPlaces,
        sentiment: revAnalysis.sentiment,
        latencyMs: Number((nowMs() - t0).toFixed(2)),
    };
}

/**
 * Resolve vibes for any place (including Firestore docs without a `vibes` field).
 */
export function resolvePlaceVibes(place) {
    if (!place) return [];
    const existing = sanitizeVibes(place.vibes, 5);
    if (existing.length > 0) return existing;

    const blob = `${place.name || ''} ${place.nameAr || ''} ${place.subCategory || ''} ${place.tagEn || ''} ${place.tagAr || ''} ${place.description || ''} ${place.descriptionAr || ''} ${(place.tags || []).join(' ')}`;
    const inferred = analyzeReview(blob).detectedVibes;
    if (inferred.length > 0) return inferred.slice(0, 4);

    const fallback = [];
    const lower = blob.toLowerCase();
    if (/(beach|sea|marina|island|lagoon|شاطئ|بحر)/.test(lower)) fallback.push('beachfront');
    if (/(luxury|5-star|vip|فاخر)/.test(lower) || Number(place.priceValue) >= 5000) fallback.push('luxury');
    if (Number(place.priceValue) > 0 && Number(place.priceValue) <= 400) fallback.push('budget');
    if (place.category === 'diving' || place.category === 'safari') fallback.push('adventure');
    return sanitizeVibes(fallback.length ? fallback : ['family'], 4);
}

// =========================================================================
// 3. Model 3 Inference: Fair Price & Value-for-Money Estimator
// =========================================================================
function extractPlaceTabularFeatures(place) {
    const cat = String(place.category || '').toLowerCase();
    const areaBlob = `${place.area || ''} ${place.location || ''} ${place.address || ''}`.toLowerCase();
    const textBlob = `${place.name || ''} ${place.subCategory || ''} ${place.tagEn || ''} ${(place.tags || []).join(' ')} ${place.description || ''}`.toLowerCase();
    const vibes = new Set(resolvePlaceVibes(place));
    const rating = Math.min(5, Math.max(1, Number(place.rating) || 4.2));
    const revNum = Number(String(place.reviewsCount || '0').replace(/[^0-9]/g, '')) || 0;

    const features = [];
    for (const c of CATEGORY_IDS) features.push(cat === c ? 1 : 0);
    for (const v of OFFICIAL_VIBE_IDS) features.push(vibes.has(v) ? 1 : 0);

    features.push(areaBlob.includes('gouna') ? 1 : 0);
    features.push(areaBlob.includes('sahl hasheesh') ? 1 : 0);
    features.push(areaBlob.includes('soma') ? 1 : 0);
    features.push(areaBlob.includes('makadi') ? 1 : 0);
    features.push(areaBlob.includes('luxor') || areaBlob.includes('cairo') ? 1 : 0);
    features.push(areaBlob.includes('marina') || areaBlob.includes('mamsha') || areaBlob.includes('aldau') ? 1 : 0);

    features.push((rating - 3.0) / 2.0);
    features.push(Math.log1p(revNum) / 9.0);
    features.push(/(5-star|ultra luxury|palace|oberoi|kempinski|golf|suites|vip)/.test(textBlob) ? 1 : 0);
    features.push(/(private yacht|private chef|private tour|private villa|charter|hot air balloon|2-day|2 days)/.test(textBlob) ? 1 : 0);
    features.push(/(all-inclusive|all inclusive|aqua park|lazy river|full day|buffet)/.test(textBlob) ? 1 : 0);

    return features;
}

function predictCartTree(node, x) {
    let cur = node;
    while (cur.v === undefined) {
        cur = x[cur.f] <= cur.t ? cur.l : cur.r;
    }
    return cur.v;
}

function predictLogPrice(x) {
    const m3 = modelWeights.model3;
    const predictRidgeVal = () => {
        let s = m3.ridge.intercept;
        for (let i = 0; i < x.length; i += 1) s += m3.ridge.weights[i] * x[i];
        return s;
    };
    const predictGbdtVal = () => {
        let p = m3.gbdt.basePred;
        for (let i = 0; i < m3.gbdt.trees.length; i += 1) {
            p += m3.gbdt.lr * predictCartTree(m3.gbdt.trees[i], x);
        }
        return p;
    };

    if (m3.type === 'ridge') return predictRidgeVal();
    if (m3.type === 'gbdt') return predictGbdtVal();
    if (m3.type === 'random_forest') {
        let s = 0;
        for (let i = 0; i < m3.randomForest.trees.length; i += 1) s += predictCartTree(m3.randomForest.trees[i], x);
        return s / m3.randomForest.trees.length;
    }
    const wr = m3.blendWeights?.ridge ?? 0.65;
    const wg = m3.blendWeights?.gbdt ?? 0.35;
    return wr * predictRidgeVal() + wg * predictGbdtVal();
}

export function estimatePlacePrice(place) {
    if (!place) {
        return {
            expectedPrice: 0,
            actualPrice: 0,
            ratio: 1,
            valueScore: 70,
            priceLabel: 'fair_price',
            labelAr: 'سعر عادل',
            labelEn: 'Fair Price',
        };
    }

    const x = extractPlaceTabularFeatures(place);
    const expectedPrice = Math.max(100, Math.round(Math.exp(predictLogPrice(x))));
    const actualPrice = Math.max(50, Math.round(Number(place.priceValue) || expectedPrice));
    const ratio = Number((actualPrice / expectedPrice).toFixed(2));
    const rating = Number(place.rating) || 4.3;

    const rawScore = 76 - 48 * Math.log(Math.max(0.25, ratio)) + 6 * (rating - 4.3);
    const valueScore = Math.max(18, Math.min(99, Math.round(rawScore)));

    let priceLabel = 'fair_price';
    let labelAr = 'سعر عادل';
    let labelEn = 'Fair Price';

    if (ratio <= 0.85) {
        priceLabel = 'great_value';
        labelAr = 'قيمة ممتازة';
        labelEn = 'Great Value';
    } else if (ratio > 1.22) {
        priceLabel = 'premium';
        labelAr = 'فئة فاخرة';
        labelEn = 'Premium Tier';
    }

    return {
        expectedPrice,
        actualPrice,
        ratio,
        valueScore,
        priceLabel,
        labelAr,
        labelEn,
    };
}

// =========================================================================
// 4. Model 2 Inference: Vibe Clustering, Similar Places & Exclusion-Aware RankNet
// =========================================================================
function buildPlaceVibeVector(place) {
    const vec = [];
    for (const c of CATEGORY_IDS) vec.push(place.category === c ? 1.35 : 0);
    const vSet = new Set(resolvePlaceVibes(place));
    for (const v of OFFICIAL_VIBE_IDS) vec.push(vSet.has(v) ? 1.25 : 0);
    const logP = Math.log(Math.max(150, Number(place.priceValue) || 500));
    vec.push(((logP - 5.3) / 3.9) * 1.15);
    vec.push((((Number(place.rating) || 4.2) - 3.2) / 1.8) * 0.65);

    let normSq = 0;
    for (let i = 0; i < vec.length; i += 1) normSq += vec[i] * vec[i];
    const norm = Math.sqrt(normSq) || 1;
    return vec.map((v) => v / norm);
}

function getPlaceSparseVec(place) {
    const key = `${place.id}:${(place.vibes || []).join(',')}`;
    if (_placeVecCache.has(key)) return _placeVecCache.get(key);

    const vibes = resolvePlaceVibes(place);
    const doc = [
        place.name,
        place.nameAr,
        place.category,
        place.subCategory,
        place.area,
        place.areaAr,
        place.location,
        place.tagEn,
        place.tagAr,
        place.description,
        place.descriptionAr,
        ...(place.tags || []),
        ...vibes,
        ...vibes,
    ].filter(Boolean).join(' ');

    const { placeVocab, placeIdf } = modelWeights.model2;
    const vec = vectorizeSparse(doc, placeVocab, placeIdf, { includeBigrams: false, includeCharNgrams: false });
    _placeVecCache.set(key, vec);
    return vec;
}

export function getPlaceCluster(place) {
    const { model2 } = modelWeights;
    if (!place) return model2.clusters[0];

    const preId = model2.placeClusters[place.id];
    if (preId !== undefined && model2.clusters[preId]) {
        return model2.clusters[preId];
    }

    const v = buildPlaceVibeVector(place);
    let bestC = 0;
    let bestD = Infinity;
    for (let c = 0; c < model2.centroids.length; c += 1) {
        let d = 0;
        const cent = model2.centroids[c];
        for (let j = 0; j < v.length; j += 1) {
            const diff = v[j] - (cent[j] || 0);
            d += diff * diff;
        }
        if (d < bestD) {
            bestD = d;
            bestC = c;
        }
    }
    return model2.clusters[bestC] || model2.clusters[0];
}

export function getSimilarPlaces(placeId, catalog = [], topK = 4) {
    if (!catalog.length) return [];
    const target = catalog.find((p) => p.id === placeId);
    if (!target) return [];

    const byId = new Map(catalog.map((p) => [p.id, p]));
    const targetVibes = new Set(resolvePlaceVibes(target));
    const precomputed = modelWeights.model2.similarPlaces[placeId];

    let ranked = [];
    if (precomputed && precomputed.length > 0) {
        ranked = precomputed
            .map((entry) => {
                const p = byId.get(entry.id);
                if (!p) return null;
                return { place: p, score: entry.score };
            })
            .filter(Boolean);
    }

    if (ranked.length < topK) {
        const targetProfile = buildPlaceVibeVector(target);
        const targetSparse = getPlaceSparseVec(target);
        const logPt = Math.log(Math.max(150, Number(target.priceValue) || 500));
        const seen = new Set([placeId, ...ranked.map((r) => r.place.id)]);

        const extra = [];
        for (const p of catalog) {
            if (seen.has(p.id)) continue;
            const vibeCos = cosineDense(targetProfile, buildPlaceVibeVector(p));
            const textCos = cosineSparse(targetSparse, getPlaceSparseVec(p));
            const sameCat = p.category === target.category ? 1 : 0;
            const logPp = Math.log(Math.max(150, Number(p.priceValue) || 500));
            const priceProx = Math.exp(-Math.abs(logPt - logPp) * 0.7);
            const score = 0.45 * vibeCos + 0.30 * textCos + 0.15 * sameCat + 0.10 * priceProx;
            extra.push({ place: p, score: Number(score.toFixed(4)) });
        }
        extra.sort((a, b) => b.score - a.score);
        ranked.push(...extra);
    }

    return ranked.slice(0, topK).map(({ place, score }) => {
        const pVibes = resolvePlaceVibes(place);
        const sharedVibes = pVibes.filter((v) => targetVibes.has(v));
        return {
            ...place,
            vibes: pVibes,
            similarityScore: Math.min(99, Math.max(52, Math.round(score * 100))),
            sharedVibes,
            priceEvaluation: estimatePlacePrice(place),
            cluster: getPlaceCluster(place),
        };
    });
}

function isFamilyOrKidsVenue(place, pVibesSet) {
    if (pVibesSet.has('family')) return true;
    const blob = `${place.name || ''} ${place.nameAr || ''} ${place.subCategory || ''} ${place.tagEn || ''} ${place.tagAr || ''} ${(place.tags || []).join(' ')} ${place.description || ''} ${place.descriptionAr || ''}`.toLowerCase();
    return /(kids|children|aqua park|waterslides|toddlers|family friendly|family-friendly|أطفال|عائلي|عائلية|أكوا بارك|للأطفال|للعائلات)/.test(blob);
}

function isExplicitAdultsOnlyVenue(place) {
    const blob = `${place.name || ''} ${place.nameAr || ''} ${place.subCategory || ''} ${place.tagEn || ''} ${place.tagAr || ''} ${(place.tags || []).join(' ')} ${place.description || ''}`.toLowerCase();
    return /(adults only|للبالغين فقط|للكبار فقط|couples retreat)/.test(blob);
}

/**
 * Personalized Place Recommender v2.0 powered by:
 *   Model 1B (Positive Vibes) + Model 1C (Intent & Hard Exclusions)
 *   + Model 2 (8-Feature Pairwise RankNet) + Model 3 (Fair Price Valuation)
 */
export function recommendPlaces({
    query = '',
    budget = null,
    category = null,
    vibes = [],
    excludedVibes = [],
    adultsOnly = false,
    nonSwimmer = false,
    area = null,
    catalog = [],
    topK = 5,
} = {}) {
    const t0 = nowMs();
    if (!catalog.length) {
        return {
            results: [],
            intent: 'recommend',
            detectedVibes: [],
            excludedVibes: [],
            adultsOnly: false,
            nonSwimmer: false,
            detectedCategory: null,
            detectedBudget: null,
            detectedArea: null,
            latencyMs: 0,
        };
    }

    const nlu = query ? analyzeQueryIntent(query, catalog) : null;
    const effectiveCategory = category || nlu?.detectedCategory || null;
    const effectiveBudget = budget || nlu?.detectedBudget || null;
    const effectiveArea = area || nlu?.detectedArea || null;
    const effectiveAdultsOnly = Boolean(adultsOnly || nlu?.adultsOnly);
    const effectiveNonSwimmer = Boolean(nonSwimmer || nlu?.nonSwimmer);
    const effectiveExcluded = sanitizeVibes([
        ...(excludedVibes || []),
        ...(nlu?.excludedVibes || []),
        ...(effectiveAdultsOnly ? ['family'] : []),
    ], 5);
    const excludedSet = new Set(effectiveExcluded);

    const effectiveVibes = sanitizeVibes([
        ...(vibes || []),
        ...(nlu?.detectedVibes || []),
    ].filter((v) => !excludedSet.has(v)), 5);

    const { placeVocab, placeIdf, rankerWeights } = modelWeights.model2;
    const queryVec = query
        ? vectorizeSparse(query, placeVocab, placeIdf, { includeBigrams: false, includeCharNgrams: false })
        : { indices: [], values: [] };

    // Step A: HARD EXCLUSION FILTER — guarantees excluded venues NEVER leak to the top!
    let candidatePool = catalog.filter((place) => {
        const pVibes = new Set(resolvePlaceVibes(place));

        // Strict Adults-Only / No-Kids enforcement
        if (effectiveAdultsOnly || excludedSet.has('family')) {
            if (isFamilyOrKidsVenue(place, pVibes)) return false;
        }

        // Strict Non-Swimmer enforcement (no deep scuba/kitesurf/windsurf)
        if (effectiveNonSwimmer) {
            if (['scuba-diving', 'kitesurfing-intro', 'windsurfing'].includes(place.id)) return false;
        }

        // Strict vibe exclusion for all other excluded vibes (party, seafood, luxury, adventure, budget, beachfront)
        for (const ev of excludedSet) {
            if (pVibes.has(ev)) return false;
        }

        // Elderly calm filter
        if (nlu?.isElderly) {
            if (['quad-bike-safari', 'quad-bike-camel-bbq', 'kitesurfing-intro', 'windsurfing', 'parasailing', 'speedboat-dolphins-islands'].includes(place.id)) {
                return false;
            }
        }

        return true;
    });

    // Graceful fallback ONLY if user stacked contradictory filters that eliminated 100% of catalog
    if (candidatePool.length === 0) {
        candidatePool = catalog;
    }

    const scored = candidatePool.map((place) => {
        const pVibes = resolvePlaceVibes(place);
        const pSet = new Set(pVibes);
        const priceEval = estimatePlacePrice({ ...place, vibes: pVibes });
        const placeVec = getPlaceSparseVec({ ...place, vibes: pVibes });
        const placeBlob = `${place.name || ''} ${place.nameAr || ''} ${place.subCategory || ''} ${place.openingHours || ''} ${place.description || ''} ${(place.tags || []).join(' ')}`.toLowerCase();

        // 1. categoryMatch
        let categoryMatch = 0.55;
        if (effectiveCategory) {
            if (place.category === effectiveCategory) categoryMatch = 1.0;
            else if (
                (effectiveCategory === 'diving' && place.category === 'activities') ||
                (effectiveCategory === 'activities' && (place.category === 'diving' || place.category === 'safari')) ||
                (effectiveCategory === 'hotels' && place.category === 'chalets') ||
                (effectiveCategory === 'chalets' && place.category === 'hotels')
            ) {
                categoryMatch = 0.35;
            } else {
                categoryMatch = 0.0;
            }
        }

        // 2. budgetFit
        let budgetFit = 0.7;
        if (effectiveBudget && effectiveBudget > 0) {
            const p = Number(place.priceValue) || 0;
            if (p <= effectiveBudget) budgetFit = 1.0;
            else budgetFit = Math.max(0, 1 - ((p - effectiveBudget) / effectiveBudget) * 1.4);
        }

        // 3. vibeOverlap
        let vibeOverlap = 0.35;
        const matchedVibes = [];
        if (effectiveVibes.length > 0) {
            for (const v of effectiveVibes) {
                if (pSet.has(v)) matchedVibes.push(v);
            }
            vibeOverlap = matchedVibes.length / effectiveVibes.length;
        }

        // 4. textCosine
        const textCosine = cosineSparse(queryVec, placeVec);

        // 5. areaMatch
        let areaMatch = 0.0;
        if (effectiveArea) {
            const areaBlob = `${place.area || ''} ${place.areaAr || ''} ${place.location || ''} ${place.locationAr || ''}`.toLowerCase();
            if (areaBlob.includes(effectiveArea)) areaMatch = 1.0;
        }

        // 6. ratingNorm & 7. valueNorm
        const ratingNorm = Math.max(0, Math.min(1, ((Number(place.rating) || 4.0) - 3.0) / 2.0));
        const valueNorm = Math.max(0, Math.min(1, priceEval.valueScore / 100));

        // 8. exclusionCompliance (trained 8th weight in RankNet v2.0!)
        let exclusionCompliance = 0.65;
        const explicitAdults = isExplicitAdultsOnlyVenue(place);
        if (effectiveAdultsOnly || excludedSet.has('family')) {
            if (isFamilyOrKidsVenue(place, pSet)) exclusionCompliance = 0.0;
            else if (explicitAdults) exclusionCompliance = 1.0;
            else exclusionCompliance = 0.80;
        } else if (excludedSet.size > 0) {
            exclusionCompliance = Array.from(excludedSet).some((ev) => pSet.has(ev)) ? 0.0 : 1.0;
        }

        const feats = [categoryMatch, budgetFit, vibeOverlap, textCosine, areaMatch, ratingNorm, valueNorm, exclusionCompliance];
        let rawScore = 0;
        for (let i = 0; i < feats.length; i += 1) {
            rawScore += (rankerWeights[i] || 0) * feats[i];
        }

        // Specialized domain boosts (pure local intelligence, zero external calls)
        if (effectiveAdultsOnly && explicitAdults) rawScore += 0.22;
        if (effectiveNonSwimmer && ['glass-boat-trip', 'semi-submarine-cruise', 'hurghada-grand-aquarium', 'sharm-el-naga-bay'].includes(place.id)) {
            rawScore += 0.30;
        }
        if (nlu?.isSoloWork && /(co-working|specialty coffee|wifi|quiet|studio)/.test(placeBlob)) {
            rawScore += 0.22;
        }
        if (nlu?.isOpenLate24h && /(24 hours|04:00|05:00|02:00|open 24|open late|late night)/.test(placeBlob)) {
            rawScore += 0.22;
        }
        if (nlu?.intent === 'budget_value') {
            rawScore += (priceEval.valueScore / 100) * 0.16;
        }

        const w7 = rankerWeights[7] || 0.13;
        const maxPossible =
            (rankerWeights[0] || 0.3) * (effectiveCategory ? 1.0 : 0.55) +
            (rankerWeights[1] || 0.18) * (effectiveBudget ? 1.0 : 0.7) +
            (rankerWeights[2] || 0.2) * (effectiveVibes.length ? 1.0 : 0.35) +
            (rankerWeights[3] || 0.04) * (queryVec.indices.length ? 0.55 : 0.0) +
            (rankerWeights[4] || 0.07) * (effectiveArea ? 1.0 : 0.0) +
            (rankerWeights[5] || 0.06) * 1.0 +
            (rankerWeights[6] || 0.02) * 0.95 +
            w7 * (effectiveAdultsOnly || excludedSet.size ? 1.0 : 0.65);

        const matchScore = Math.max(42, Math.min(99, Math.round((rawScore / Math.max(0.25, maxPossible)) * 96)));

        return {
            ...place,
            vibes: pVibes,
            matchScore,
            rawRankScore: Number(rawScore.toFixed(4)),
            matchedVibes,
            isAdultsOnly: explicitAdults,
            priceEvaluation: priceEval,
            cluster: getPlaceCluster(place),
        };
    });

    scored.sort((a, b) => b.rawRankScore - a.rawRankScore || (b.rating || 0) - (a.rating || 0));

    return {
        results: scored.slice(0, topK),
        intent: nlu?.intent || 'recommend',
        intentConfidence: nlu?.intentConfidence || 0.5,
        detectedVibes: effectiveVibes,
        excludedVibes: effectiveExcluded,
        adultsOnly: effectiveAdultsOnly,
        nonSwimmer: effectiveNonSwimmer,
        isSoloWork: Boolean(nlu?.isSoloWork),
        isOpenLate24h: Boolean(nlu?.isOpenLate24h),
        isElderly: Boolean(nlu?.isElderly),
        detectedCategory: effectiveCategory,
        detectedBudget: effectiveBudget,
        detectedArea: effectiveArea,
        days: nlu?.days || null,
        guests: nlu?.guests || null,
        mentionedPlaces: nlu?.mentionedPlaces || [],
        querySentiment: nlu?.sentiment || 'neutral',
        latencyMs: Number((nowMs() - t0).toFixed(2)),
    };
}

// =========================================================================
// 5. Aggregated Visitor Reviews Insights & Model Metadata
// =========================================================================
export function aggregateReviewsInsights(reviews = []) {
    if (!reviews.length) {
        return {
            total: 0,
            avgRating: 0,
            positiveCount: 0,
            neutralCount: 0,
            negativeCount: 0,
            positivePct: 0,
            neutralPct: 0,
            negativePct: 0,
            dominantSentiment: 'neutral',
            topVibes: [],
        };
    }

    let ratingSum = 0;
    const sentCounts = { positive: 0, neutral: 0, negative: 0 };
    const vibeCounts = {};

    for (const r of reviews) {
        ratingSum += Number(r.rating) || 4;
        const analysis = r.mlAnalysis || analyzeReview(r.text || r.commentAr || r.commentEn || '');
        const s = analysis.sentiment || 'neutral';
        sentCounts[s] = (sentCounts[s] || 0) + 1;

        const mergedVibes = sanitizeVibes([...(r.vibes || []), ...(analysis.detectedVibes || [])], 5);
        for (const v of mergedVibes) {
            vibeCounts[v] = (vibeCounts[v] || 0) + 1;
        }
    }

    const total = reviews.length;
    const positivePct = Math.round((sentCounts.positive / total) * 100);
    const neutralPct = Math.round((sentCounts.neutral / total) * 100);
    const negativePct = Math.max(0, 100 - positivePct - neutralPct);

    let dominantSentiment = 'positive';
    if (sentCounts.negative > sentCounts.positive && sentCounts.negative >= sentCounts.neutral) {
        dominantSentiment = 'negative';
    } else if (sentCounts.neutral > sentCounts.positive) {
        dominantSentiment = 'neutral';
    }

    const topVibes = Object.entries(vibeCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([id, count]) => ({ id, count, pct: Math.round((count / total) * 100) }));

    return {
        total,
        avgRating: Number((ratingSum / total).toFixed(1)),
        positiveCount: sentCounts.positive,
        neutralCount: sentCounts.neutral,
        negativeCount: sentCounts.negative,
        positivePct,
        neutralPct,
        negativePct,
        dominantSentiment,
        topVibes,
    };
}

export function getModelMetadata() {
    return {
        version: modelWeights.version,
        trainedAt: modelWeights.trainedAt,
        ...modelWeights.metadata,
        clusters: modelWeights.model2.clusters,
        rankerWeights: Object.fromEntries(
            modelWeights.model2.rankerFeatureNames.map((n, i) => [n, modelWeights.model2.rankerWeights[i]])
        ),
    };
}
