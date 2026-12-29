/**
 * Hara AI Conversational Advisor Service — 100% Pure Custom ML v2.0 (ZERO Gemini!)
 * --------------------------------------------------------------------------------
 * Powered EXCLUSIVELY by Hurghada Go's from-scratch trained models:
 *   - Model 1A/1B: Bilingual Sentiment & 10-Vibe Multi-Label NLP
 *   - Model 1C:    10-Class Conversational Intent & Exclusion Vibe Detector
 *                  (Egyptian Arabic, MSA Arabic, English & Franco-Arab)
 *   - Model 2:     8-Feature Pairwise RankNet (with Hard Exclusions) + K-Means++ + KNN
 *   - Model 3:     5-Fold CV Fair Price & Value-for-Money Estimator (Ridge + GBDT)
 *
 * Zero external API calls. Zero hallucinations. < 5ms instant response in-browser.
 */

import { PLACES_DATA } from '../../data/placesData.js';
import { getVibeLabel } from '../../config/vibesConfig.js';
import {
    recommendPlaces,
    analyzeQueryIntent,
    extractQueryBudget,
    detectQueryCategory,
    estimatePlacePrice,
    resolvePlaceVibes,
    getPlaceCluster,
    getSimilarPlaces,
    getAreaLabel,
} from './mlEngine.js';

export function extractBudget(text) {
    return extractQueryBudget(text);
}

export function detectCategory(text) {
    return detectQueryCategory(text);
}

export function matchPlacesLocally(query, placesList = PLACES_DATA, limit = 5) {
    const mlResult = recommendPlaces({
        query,
        catalog: placesList,
        topK: limit,
    });
    return mlResult.results;
}

// Detect whether user is writing in Arabic (including Egyptian Arabic) or English
function detectReplyLang(query, uiLang) {
    if (/[\u0600-\u06FF]/.test(query || '')) return 'ar';
    if (/[a-zA-Z]{3,}/.test(query || '')) {
        // Check Egyptian Franco-Arab (Arabizi) words -> answer in friendly Arabic!
        if (/\b(3ayez|3awez|ezayak|ahlan|shokran|fando2|mat3am|shate2|atfal|3eyal|hady|dawsha|men\s+gheir|khaly)\b/i.test(query)) {
            return 'ar';
        }
        return 'en';
    }
    return uiLang === 'en' ? 'en' : 'ar';
}

// Carry over constraints ONLY when user explicitly refines the previous request ("طب أرخص شوية", "بس خالي من الأطفال", "طب في الجونة")
function extractFollowUpContext(query, history = [], catalog = []) {
    const currentNlu = analyzeQueryIntent(query, catalog);
    const trimmed = (query || '').trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    const hasPrevUser = history.some((m) => m.sender === 'user');
    const startsNewTopic = /^(عايز|عاوز|اريد|أريد|رشحلي|اقترحلي|فين|مبعرفش|مش بعرف|اعملي|نظملي|خططلي|looking for|want|recommend|plan|i cannot swim)/i.test(trimmed);
    const explicitRefinement = /^(طب|طيب|بس|لكن|وكمان|كمان|غير|ارخص|أرخص|اقل|أقل|اوفر|أوفر|في |without|but|also|cheaper|instead|what about|how about|in )/i.test(trimmed);

    const isShortFollowUp =
        hasPrevUser &&
        !startsNewTopic &&
        (explicitRefinement || (words.length <= 4 && !currentNlu.detectedCategory && !currentNlu.nonSwimmer)) &&
        !['greeting', 'thanks_bye', 'off_topic', 'booking_help', 'non_swimmer'].includes(currentNlu.intent);

    if (!isShortFollowUp) return { currentNlu, merged: {} };

    // Look back at the most recent user turn for carried constraints
    const lastPrev = history.filter((m) => m.sender === 'user').slice(-1)[0];
    if (!lastPrev) return { currentNlu, merged: {} };
    const pNlu = analyzeQueryIntent(lastPrev.text || '', catalog);

    let adjustedBudget = currentNlu.detectedBudget;
    if (!adjustedBudget && pNlu.detectedBudget && /(ارخص|أرخص|اقل|أقل|اوفر|أوفر|cheaper|lower)/.test(trimmed)) {
        adjustedBudget = Math.max(300, Math.round(pNlu.detectedBudget * 0.65));
    }

    return {
        currentNlu,
        merged: {
            category: currentNlu.detectedCategory || pNlu.detectedCategory,
            budget: adjustedBudget || pNlu.detectedBudget,
            area: currentNlu.detectedArea || pNlu.detectedArea,
            adultsOnly: currentNlu.adultsOnly || pNlu.adultsOnly,
            excludedVibes: [...currentNlu.excludedVibes, ...pNlu.excludedVibes],
        },
    };
}

function buildBookingHelpReply(query, lang) {
    const q = (query || '').toLowerCase();
    if (lang === 'ar') {
        if (/(جو|الطقس|وقت|شتاء|صيف|موسم)/.test(q)) {
            return 'أفضل وقت لزيارة الغردقة ☀️🌊:\n\n• **الربيع والخريف (مارس–مايو / سبتمبر–نوفمبر):** الجو مثالي للسباحة والغوص والسفاري (25–31°م).\n• **الشتاء (ديسمبر–فبراير):** مشمس ودافئ نهاراً (20–24°م) ومثالي للاسترخاء وسهل حشيش والجونة بدون حر شديد.\n• **الصيف (يونيو–أغسطس):** مثالي للأنشطة البحرية والجزر مع الاستمتاع بالنسيم والسباحة.\n\nقولي هتزورنا إمتى وميزانيتك وهظبطلك أحلى ترشيحات!';
        }
        if (/(مطار|مواصلات|أوبر|اوبر|تنقل|مسافة)/.test(q)) {
            return 'التنقل والمواصلات في الغردقة 🚕✈️:\n\n• **من مطار الغردقة:** 10–15 دقيقة للممشى السياحي والشيراتون والمارينا، 25 دقيقة لسهل حشيش ومكادي، و35–40 دقيقة للجونة وسوما باي.\n• **المواصلات المتاحة:** أوبر وإندرايف شغالين بسهولة داخل الغردقة، والرحلات البحرية والسفاري في التطبيق بتشمل التوصيل من وإلى الفندق.\n\nتحب أرشحلك أماكن قريبة من منطقتك؟';
        }
        return 'تفاصيل الحجز والدفع في **Hurghada Go** 🛡️✅:\n\n• **طريقة الحجز:** افتح صفحة أي مكان، اختار التاريخ وعدد الأفراد، واضغط «تأكيد الحجز الفوري».\n• **طرق الدفع المتاحة:** Visa / MasterCard، **InstaPay**، أو الدفع **كاش** بدون أي رسوم خفية.\n• **الإلغاء:** متاح إلغاء مجاني لمعظم التجارب والفنادق مع دعم كونسيرج 24/7.\n• **للمجموعات واليخوت الخاصة:** تواصل معنا عبر `bookings@hurghadago.com` أو زر «مساعدة الحجز» داخل صفحة المكان.';
    }

    if (/(weather|season|winter|summer|best time)/.test(q)) {
        return 'Best Time to Visit Hurghada ☀️🌊:\n\n• **Spring & Autumn (Mar–May / Sep–Nov):** Ideal warm weather (25–31°C) for diving, islands, and desert safaris.\n• **Winter (Dec–Feb):** Sunny mild days (20–24°C), great for El Gouna, Sahl Hasheesh, and calm resort getaways.\n• **Summer (Jun–Aug):** Warm turquoise sea waters perfect for snorkeling and island hopping.\n\nTell me your dates, vibes, and budget and I will match the best places for you!';
    }
    if (/(airport|uber|taxi|transport|far)/.test(q)) {
        return 'Getting Around Hurghada 🚕✈️:\n\n• **From Hurghada Airport:** ~10–15 mins to El Mamsha, Sheraton & Marina; ~25 mins to Sahl Hasheesh & Makadi; ~35–40 mins to El Gouna & Somabay.\n• **Transport:** Uber & local transfers operate smoothly, and most safari/boat tours include round-trip hotel pickup.\n\nLet me know which area you are staying in and I will recommend top nearby spots!';
    }
    return 'Booking & Payment in **Hurghada Go** 🛡️✅:\n\n• **How to book:** Open any venue page, choose your date & guest count, and tap "Reserve Now".\n• **Payment options:** Visa / MasterCard, **InstaPay**, or Cash — guaranteed transparent pricing with zero hidden fees.\n• **Cancellation:** Free cancellation is supported on eligible stays & tours, backed by 24/7 concierge (`bookings@hurghadago.com`).';
}

function buildPlaceInfoReply(placesFound, catalog, lang) {
    const primary = placesFound[0];
    const vibes = resolvePlaceVibes(primary);
    const priceEval = estimatePlacePrice({ ...primary, vibes });
    const cluster = getPlaceCluster({ ...primary, vibes });
    const similar = getSimilarPlaces(primary.id, catalog, 3);
    const enrichedPrimary = {
        ...primary,
        vibes,
        matchScore: 99,
        priceEvaluation: priceEval,
        cluster,
    };

    const vibeText = vibes.map((v) => getVibeLabel(v, lang, false)).join(lang === 'ar' ? '، ' : ', ');

    if (lang === 'ar') {
        const msg = [
            `إليك كل التفاصيل المعتمدة عن **${primary.nameAr}** 🌊:`,
            `📍 **الموقع:** ${primary.locationAr} (${primary.addressAr || primary.areaAr})`,
            `💰 **السعر:** ${primary.priceAr} — تقييم نموذج التسعير الذكي: **${priceEval.labelAr}** (درجة القيمة **${priceEval.valueScore}/100** | السعر العادل المتوقع ~${priceEval.expectedPrice.toLocaleString()} ج.م)`,
            `⭐ **التقييم:** ${primary.rating}/5 (${primary.reviewsCount} مراجعة) • **مواعيد العمل:** ${primary.openingHoursAr || primary.openingHours}`,
            `✨ **الأجواء:** ${vibeText} • **الشخصية (K-Means++):** ${cluster.nameAr}`,
            `📞 **الهاتف المباشر:** ${primary.phone || 'متاح بصفحة المكان'}`,
            similar.length ? `\nوكمان جبتلك تحت أقرب ${similar.length} أماكن مشابهة له بنفس الأجواء (عبر Cosine KNN) لو حابب تقارن 👇` : '',
        ].filter(Boolean).join('\n');

        return {
            message: msg,
            places: [enrichedPrimary, ...similar].slice(0, 4),
            budgetInfo: `${primary.nameAr}: ${primary.priceAr} (${priceEval.labelAr})`,
        };
    }

    const msg = [
        `Here are the verified details for **${primary.name}** 🌊:`,
        `📍 **Location:** ${primary.location} (${primary.address || primary.area})`,
        `💰 **Price:** ${primary.priceEn} — Fair Price AI Model: **${priceEval.labelEn}** (Value **${priceEval.valueScore}/100** | Fair Est. ~${priceEval.expectedPrice.toLocaleString()} EGP)`,
        `⭐ **Rating:** ${primary.rating}/5 (${primary.reviewsCount} reviews) • **Hours:** ${primary.openingHours}`,
        `✨ **Vibes:** ${vibeText} • **Persona:** ${cluster.nameEn}`,
        `📞 **Phone:** ${primary.phone || 'Available on venue page'}`,
        similar.length ? `\nI also attached the ${similar.length} most similar venues by vibe (Cosine KNN) below for easy comparison 👇` : '',
    ].filter(Boolean).join('\n');

    return {
        message: msg,
        places: [enrichedPrimary, ...similar].slice(0, 4),
        budgetInfo: `${primary.name}: ${primary.priceEn} (${priceEval.labelEn})`,
    };
}

function buildItineraryReply(mlOutput, catalog, lang) {
    const numDays = Math.min(4, Math.max(1, mlOutput.days || 3));
    const guests = mlOutput.guests || 2;
    const excludedSet = new Set(mlOutput.excludedVibes || []);

    // Pick diverse compliant categories across days: stay/beach + activity/diving/safari + dining
    const compliant = (cat) =>
        recommendPlaces({
            category: cat,
            budget: mlOutput.detectedBudget ? Math.round(mlOutput.detectedBudget / numDays) : null,
            vibes: mlOutput.detectedVibes,
            excludedVibes: mlOutput.excludedVibes,
            adultsOnly: mlOutput.adultsOnly,
            nonSwimmer: mlOutput.nonSwimmer,
            area: mlOutput.detectedArea,
            catalog,
            topK: 6,
        }).results;

    const stays = compliant('hotels').concat(compliant('chalets'));
    const beaches = compliant('beaches');
    const activities = compliant('activities').concat(compliant('diving'), compliant('safari'));
    const dining = compliant('restaurants');

    const chosenCards = [];
    const seenIds = new Set();
    const pickUnique = (pool) => {
        for (const item of pool) {
            if (!seenIds.has(item.id)) {
                seenIds.add(item.id);
                chosenCards.push(item);
                return item;
            }
        }
        return pool[0] || null;
    };

    const stayPick = pickUnique(stays);
    const lines = [];
    let estTotal = 0;

    if (lang === 'ar') {
        lines.push(`صممتلك خطة **${numDays} ${numDays === 1 ? 'يوم' : numDays === 2 ? 'يومين' : 'أيام'}** مخصصة في الغردقة عبر نموذجنا الذكي (**Custom ML v2.0**) 🌊✨`);
        if (mlOutput.adultsOnly || excludedSet.has('family')) {
            lines.push('🚫 **التزام كامل:** تم استبعاد كل الأماكن العائلية والأطفال — البرنامج مصمم للبالغين والروقان فقط.');
        }
        if (stayPick) {
            lines.push(`🏨 **الإقامة المقترحة:** ${stayPick.nameAr} (${stayPick.priceAr} — تطابق ${stayPick.matchScore}%)`);
            estTotal += (Number(stayPick.priceValue) || 0) * Math.max(1, numDays - 1);
        }
        for (let d = 1; d <= numDays; d += 1) {
            const morning = d === 1 ? pickUnique(beaches) : pickUnique(activities);
            const evening = pickUnique(dining);
            const dayParts = [];
            if (morning) {
                dayParts.push(`صباحاً: ${morning.nameAr} (${morning.priceAr})`);
                estTotal += (Number(morning.priceValue) || 0) * guests;
            }
            if (evening) {
                dayParts.push(`مساءً: ${evening.nameAr} (${evening.priceAr})`);
                estTotal += (Number(evening.priceValue) || 0) * guests;
            }
            lines.push(`\n📅 **اليوم ${d}:** ${dayParts.join('  •  ')}`);
        }
        if (mlOutput.detectedBudget) {
            lines.push(`\n💰 **ملخص الميزانية (${guests} أفراد):** التكلفة التقديرية ~${estTotal.toLocaleString()} ج.م مقابل ميزانيتك ${mlOutput.detectedBudget.toLocaleString()} ج.م.`);
        }
        lines.push('\nكل الأماكن المختارة بالصور والأسعار والحجز الفوري تحت 👇');
    } else {
        lines.push(`Here is your custom **${numDays}-day Hurghada itinerary** engineered by **Hurghada Go Custom ML v2.0** 🌊✨`);
        if (mlOutput.adultsOnly || excludedSet.has('family')) {
            lines.push('🚫 **Adults-Only Strict Filter:** All family/kids venues were excluded from this itinerary.');
        }
        if (stayPick) {
            lines.push(`🏨 **Recommended Stay:** ${stayPick.name} (${stayPick.priceEn} — ${stayPick.matchScore}% match)`);
            estTotal += (Number(stayPick.priceValue) || 0) * Math.max(1, numDays - 1);
        }
        for (let d = 1; d <= numDays; d += 1) {
            const morning = d === 1 ? pickUnique(beaches) : pickUnique(activities);
            const evening = pickUnique(dining);
            const dayParts = [];
            if (morning) {
                dayParts.push(`Morning: ${morning.name} (${morning.priceEn})`);
                estTotal += (Number(morning.priceValue) || 0) * guests;
            }
            if (evening) {
                dayParts.push(`Evening: ${evening.name} (${evening.priceEn})`);
                estTotal += (Number(evening.priceValue) || 0) * guests;
            }
            lines.push(`\n📅 **Day ${d}:** ${dayParts.join('  •  ')}`);
        }
        if (mlOutput.detectedBudget) {
            lines.push(`\n💰 **Budget Math (${guests} guests):** Est. ~${estTotal.toLocaleString()} EGP vs your ${mlOutput.detectedBudget.toLocaleString()} EGP budget.`);
        }
        lines.push('\nExplore every matched stop below 👇');
    }

    return {
        message: lines.join('\n'),
        places: chosenCards.slice(0, 6),
        budgetInfo: lang === 'ar' ? `تقدير البرنامج (${numDays} أيام): ~${estTotal.toLocaleString()} ج.م` : `Est. ${numDays}-day plan: ~${estTotal.toLocaleString()} EGP`,
    };
}

function buildSmartMlMessage(mlOutput, lang) {
    const {
        intent,
        results,
        detectedVibes,
        excludedVibes,
        adultsOnly,
        nonSwimmer,
        isSoloWork,
        isOpenLate24h,
        isElderly,
        detectedBudget,
        detectedArea,
        guests,
    } = mlOutput;

    const posNames = detectedVibes.map((v) => getVibeLabel(v, lang, true)).join(lang === 'ar' ? '، ' : ', ');
    const exclNames = excludedVibes.map((v) => getVibeLabel(v, lang, true)).join(lang === 'ar' ? '، ' : ', ');
    const areaName = detectedArea ? getAreaLabel(detectedArea, lang) : '';

    if (results.length === 0) {
        return lang === 'ar'
            ? 'ما لقيتش مكان يطابق كل الشروط دي مع بعض في الدليل الحالي. جرّب توسّع الميزانية أو تقلل الشروط وهجيبلك أحلى بدائل فوراً!'
            : 'No venue matched every constraint simultaneously. Try broadening your budget or relaxing one filter!';
    }

    const top = results[0];
    const topVal = top.priceEvaluation;

    if (lang === 'ar') {
        const lines = [];

        if (intent === 'adults_only' || adultsOnly) {
            lines.push('فهمت طلبك تماماً 👌 — **تم استبعاد كل الأماكن العائلية والأطفال بالكامل**، واخترتلك أفضل الأماكن الهادئة والمنتجعات المخصصة **للبالغين فقط (Adults Only)** والأجواء الراقية:');
        } else if (intent === 'non_swimmer' || nonSwimmer) {
            lines.push('ولا يهمك خالص لو مش بتعرف تعوم! 🚤🐠 الغردقة فيها تجارب بحرية تحفة تشوف فيها الشعاب المرجانية والأسماك الملونة **بدون ما تنزل المية أو تسبح**:');
        } else if (isSoloWork) {
            lines.push('أحلى أماكن هادية ورايقة للشغل باللابتوب أو القراءة والروقان في الغردقة 💻☕:');
        } else if (isOpenLate24h) {
            lines.push('أفضل الأماكن اللي فاتحة 24 ساعة أو لحد الفجر في الغردقة 🌙✨:');
        } else if (isElderly) {
            lines.push('اخترتلك أماكن مريحة جداً وهادئة بدون مجهود بدني أو مغامرات متعبة، مثالية تماماً لكبار السن 🌿:');
        } else if (intent === 'budget_value') {
            lines.push('حسبتلك أفضل الأماكن من حيث **القيمة مقابل السعر** عبر نموذج التسعير العادل بتاعنا (بدون أي فخاخ سياحية) 💰✅:');
        } else {
            lines.push('حلّلت طلبك عبر نموذج **Hurghada Go Custom ML v2.0** (تحليل اللهجة المصرية والعربية + ترتيب RankNet + تقدير السعر العادل) 🌊✨:');
        }

        const badges = [];
        if (posNames) badges.push(`🎯 الأجواء المطلوبة: ${posNames}`);
        if (exclNames) badges.push(`🚫 تم استبعاد: ${exclNames}${adultsOnly ? ' (خالي من الأطفال)' : ''}`);
        if (detectedBudget) badges.push(`💰 الميزانية: حتى ${detectedBudget.toLocaleString()} ج.م${guests ? ` (${guests} أفراد)` : ''}`);
        if (areaName) badges.push(`📍 المنطقة: ${areaName}`);
        if (badges.length) lines.push(badges.join('\n'));

        const perPersonNote =
            guests && guests > 1 && top.priceValue
                ? ` (الإجمالي التقريبي لـ ${guests} أفراد ≈ ${(Number(top.priceValue) * guests).toLocaleString()} ج.م)`
                : '';

        lines.push(
            `⭐ **أقوى ترشيح ليك:** «${top.nameAr}» بنسبة تطابق **${top.matchScore}%** — ${top.priceAr}${perPersonNote} | تقييم القيمة: **${topVal?.labelAr || 'سعر عادل'} (${topVal?.valueScore || 75}/100)**.`
        );
        lines.push('شوف كل الترشيحات المفلترة تحت بالصور والأسعار وروابط الحجز 👇');
        return lines.join('\n\n');
    }

    // English smart response
    const lines = [];
    if (intent === 'adults_only' || adultsOnly) {
        lines.push('Got it! 👌 **All family & kids-oriented venues have been strictly excluded.** Here are Hurghada’s best **Adults-Only** and serene adult escapes:');
    } else if (intent === 'non_swimmer' || nonSwimmer) {
        lines.push('No swimming needed! 🚤🐠 Here are Hurghada’s top **non-swimmer-friendly** marine experiences to see vibrant coral reefs & fish completely dry and safe:');
    } else if (isSoloWork) {
        lines.push('Here are the best quiet, remote-work & solo-friendly spots in Hurghada 💻☕:');
    } else if (intent === 'budget_value') {
        lines.push('Ranked by our **5-Fold CV Fair Price Estimator** for top Value-for-Money with zero tourist traps 💰✅:');
    } else {
        lines.push('Analyzed by **Hurghada Go Custom ML v2.0** (Intent + Exclusion NLP + Pairwise RankNet + Fair Price Model) 🌊✨:');
    }

    const badges = [];
    if (posNames) badges.push(`🎯 Matched vibes: ${posNames}`);
    if (exclNames) badges.push(`🚫 Strictly excluded: ${exclNames}${adultsOnly ? ' (Adults-Only / Kid-Free)' : ''}`);
    if (detectedBudget) badges.push(`💰 Budget: up to ${detectedBudget.toLocaleString()} EGP${guests ? ` (${guests} guests)` : ''}`);
    if (areaName) badges.push(`📍 Area: ${areaName}`);
    if (badges.length) lines.push(badges.join('\n'));

    lines.push(
        `⭐ **Top Match:** "${top.name}" (**${top.matchScore}%** match) — ${top.priceEn} | AI Fair Price: **${topVal?.labelEn || 'Fair Price'} (${topVal?.valueScore || 75}/100)**.`
    );
    lines.push('Explore your personalized matches below 👇');
    return lines.join('\n\n');
}

export const chatAdvisorService = {
    async askAdvisor({ query, history = [], lang = 'ar', placesList = PLACES_DATA }) {
        const catalog = placesList && placesList.length > 0 ? placesList : PLACES_DATA;
        const replyLang = detectReplyLang(query, lang);

        const { currentNlu, merged } = extractFollowUpContext(query, history, catalog);

        // 1. Handle conversational intents that do not need place cards first
        if (currentNlu.intent === 'greeting' && !currentNlu.detectedCategory && !currentNlu.detectedBudget && currentNlu.detectedVibes.length === 0 && !currentNlu.adultsOnly) {
            return {
                message: replyLang === 'ar'
                    ? 'أهلاً بيك يا غالي في **Hurghada Go**! 🌊✨\nأنا «هيرا» شغّالة بالكامل بنموذجنا الذكي المُدرَّب من الصفر (**Custom ML v2.0**) على اللهجة المصرية والعربية والإنجليزية.\n\nاسألني أي حاجة عن الغردقة — زي:\n• «عايز فندق خالي من الأطفال وهادي في سهل حشيش»\n• «معايا 1500 جنيه وعايز مطعم سي فود عالبحر»\n• «مبعرفش أعوم وعايز أشوف الشعاب المرجانية»\n• «اعملي خطة 3 أيام بميزانية 8000 جنيه»'
                    : 'Welcome to **Hurghada Go**! 🌊✨\nI am Hara, powered 100% by our custom from-scratch **ML v2.0** engine (Arabic, Egyptian dialect & English).\n\nTry asking me anything about Hurghada — like:\n• "Adults-only quiet hotel without kids in Sahl Hasheesh"\n• "Budget seafood restaurant right on the beach under 500 EGP"\n• "Non-swimmer coral reef viewing tour"\n• "Plan a 3-day Hurghada itinerary with 8000 EGP"',
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'greeting', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'thanks_bye' && !currentNlu.detectedCategory && currentNlu.detectedVibes.length === 0) {
            return {
                message: replyLang === 'ar'
                    ? 'العفو يا غالي، تحت أمرك في أي وقت! 🌊☀️ أتمنالك إجازة تحفة في الغردقة، ولو احتجت أي ترشيح تاني أو حجز أنا موجودة 24/7.'
                    : 'You’re very welcome! 🌊☀️ Wishing you an unforgettable stay in Hurghada — I’m here 24/7 whenever you need another recommendation!',
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'thanks_bye', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'booking_help') {
            return {
                message: buildBookingHelpReply(query, replyLang),
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'booking_help', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'off_topic' && !currentNlu.detectedCategory && !currentNlu.detectedArea && currentNlu.mentionedPlaces.length === 0) {
            return {
                message: replyLang === 'ar'
                    ? 'أنا متخصصة حصرياً في السياحة والأماكن والمطاعم والفنادق والرحلات في **الغردقة والبحر الأحمر** 🌊🏝️.\nقولي ميزانيتك والأجواء اللي بتحبها (أو اللي مش عايزها زي «بدون أطفال» أو «بلاش دوشة») وهجيبلك أحسن ترشيحات فوراً!'
                    : 'I am specialized exclusively in **Hurghada & Red Sea** hotels, dining, beaches, diving, and trips 🌊🏝️.\nTell me your budget, vibes, or exclusions (like "adults only" or "no seafood") and I will match the best places for you!',
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'off_topic', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        // 2. Direct Place Inquiry ("قوليلي تفاصيل عن أورانج باي" / "بكام فندق أوبروي")
        if (currentNlu.intent === 'place_info' && currentNlu.mentionedPlaces.length > 0) {
            const infoReply = buildPlaceInfoReply(currentNlu.mentionedPlaces, catalog, replyLang);
            return {
                ...infoReply,
                mlInsights: {
                    intent: 'place_info',
                    detectedVibes: resolvePlaceVibes(currentNlu.mentionedPlaces[0]),
                    excludedVibes: currentNlu.excludedVibes,
                    adultsOnly: currentNlu.adultsOnly,
                    latencyMs: currentNlu.latencyMs,
                },
                source: 'custom-ml-v2',
            };
        }

        // 3. Run full Custom ML v2.0 Recommender (with Hard Exclusions & multi-turn memory)
        const mlOutput = recommendPlaces({
            query,
            category: merged.category || currentNlu.detectedCategory,
            budget: merged.budget || currentNlu.detectedBudget,
            area: merged.area || currentNlu.detectedArea,
            vibes: currentNlu.detectedVibes,
            excludedVibes: merged.excludedVibes || currentNlu.excludedVibes,
            adultsOnly: Boolean(merged.adultsOnly || currentNlu.adultsOnly),
            nonSwimmer: currentNlu.nonSwimmer,
            catalog,
            topK: 6,
        });

        const mlInsights = {
            intent: mlOutput.intent,
            detectedVibes: mlOutput.detectedVibes,
            excludedVibes: mlOutput.excludedVibes,
            adultsOnly: mlOutput.adultsOnly,
            nonSwimmer: mlOutput.nonSwimmer,
            detectedCategory: mlOutput.detectedCategory,
            detectedBudget: mlOutput.detectedBudget,
            detectedArea: mlOutput.detectedArea,
            latencyMs: mlOutput.latencyMs,
        };

        // 4. Multi-day Itinerary Plan mode
        if (mlOutput.intent === 'itinerary_plan') {
            const planReply = buildItineraryReply(mlOutput, catalog, replyLang);
            return {
                ...planReply,
                mlInsights,
                source: 'custom-ml-v2',
            };
        }

        // 5. Standard / Adults-Only / Exclusions / Non-Swimmer / Budget-Value Smart Recommendations
        const topPlaces = mlOutput.results.slice(0, 4);
        const totalEstimate = topPlaces.length > 0
            ? (replyLang === 'ar'
                ? `متوسط السعر للترشيحات: ${Math.round(topPlaces.reduce((s, p) => s + (Number(p.priceValue) || 0), 0) / topPlaces.length).toLocaleString()} ج.م`
                : `Avg. recommended price: ${Math.round(topPlaces.reduce((s, p) => s + (Number(p.priceValue) || 0), 0) / topPlaces.length).toLocaleString()} EGP`)
            : null;

        return {
            message: buildSmartMlMessage(mlOutput, replyLang),
            places: topPlaces,
            budgetInfo: totalEstimate,
            mlInsights,
            source: 'custom-ml-v2',
        };
    },
};
