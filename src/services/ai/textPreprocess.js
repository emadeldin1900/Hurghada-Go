/**
 * Isomorphic Egyptian Arabic, MSA Arabic & English NLP Preprocessor (v2.0)
 * ------------------------------------------------------------------------
 * Used identically during:
 *   1. Offline from-scratch ML training (Node.js ESM: ml/src/train.mjs)
 *   2. Real-time browser inference (Vite/React: src/services/ai/mlEngine.js)
 *
 * Key v2.0 upgrades:
 *   - Deep Egyptian Arabic colloquial contractions & idioms:
 *       عالبحر -> علي البحر, عالشط -> علي الشط, سيفود -> سي فود,
 *       خالي من / من غير / بعيد عن / بلاش / مبحبش / مش عايز -> strong exclusion cues
 *   - Compound phrase normalization for Adults-Only / Child-Free & Non-Swimmer intent:
 *       "خالي من الاطفال", "من غير عيال", "للبالغين فقط", "adults only", "kid-free"
 *       -> canonical negation/exclusion tokens so `family` is NEVER falsely triggered!
 *   - Coordination-aware negation window ("خالي من الاطفال والزحمة" negates BOTH!)
 *   - Clause-break & contrast reset ("خالي من الاطفال بس على البحر" resets at "بس")
 *   - Word unigrams + stems + bigrams + boundary char 3-grams (C3:) & negated 3-grams (N3:)
 */

const ARABIC_INDIC_DIGITS = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
};

// Standard negation cues (2-content-word scope)
const AR_NEGATION_CUES = new Set([
    'مش', 'موش', 'ميش', 'لا', 'ليس', 'ليست', 'غير', 'مفيش', 'مافيش',
    'ولا', 'ما', 'ملوش', 'مالهوش', 'ماكانش', 'مكانش', 'مكنش',
    'مبتستاهلش', 'مايستاهلش', 'ميستاهلش', 'مبعرفش', 'ماعرفتش',
]);

// Strong exclusion cues (3-content-word scope, propagates across "و / وال / or / and")
const AR_EXCLUSION_CUES = new Set([
    'بدون', 'بلا', 'بلاش', 'خالي', 'خال', 'ممنوع', 'دون', 'باستثناء', 'عدا', 'ماعدا',
    'مبحبش', 'محبش', 'مابحبش', 'مبفضلش', 'ابعد', 'بعيد', 'متجبليش', 'مترشحليش', 'اتجنب',
]);

const EN_NEGATION_CUES = new Set([
    'not', 'no', 'never', 'none', 'hardly', 'barely', 'neither', 'nor',
    'dont', 'doesnt', 'didnt', 'isnt', 'arent', 'wasnt', 'werent', 'cant', 'cannot', 'wont', 'wouldnt', 'shouldnt',
]);

const EN_EXCLUSION_CUES = new Set([
    'without', 'avoid', 'skip', 'exclude', 'excluding', 'except', 'hate', 'dislike', 'free', 'ban', 'banned',
]);

const SCOPE_RESET_CUES = new Set([
    'لكن', 'ولكن', 'بس', 'الا', 'انما', 'برضو', 'ويكون', 'يكون', 'تكون', 'تفضيل', 'يفضل',
    'but', 'however', 'though', 'although', 'yet', 'instead', 'prefer', 'with',
]);

const FILLER_SKIP_IN_NEG = new Set([
    'في', 'فيه', 'فيها', 'من', 'علي', 'عن', 'كان', 'كانت', 'جدا', 'اوي', 'خالص', 'نهائي', 'نهائيا', 'فعلا',
    'هو', 'هي', 'ده', 'دي', 'اي', 'ايه', 'دخول', 'وجود', 'و', 'او', 'فقط',
    'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'very', 'really', 'so', 'too',
    'at', 'all', 'even', 'of', 'from', 'for', 'any', 'and', 'or', 'to', 'in', 'on', 'place', 'places',
]);

const STOPWORDS = new Set([
    'في', 'من', 'علي', 'الي', 'عن', 'مع', 'او', 'و', 'ان', 'انا', 'احنا', 'انت', 'هو', 'هي', 'هم',
    'ده', 'دي', 'دول', 'اللي', 'الي', 'كان', 'كانت', 'يكون', 'تكون', 'فيه', 'فيها', 'عشان', 'علشان',
    'لانه', 'لان', 'عايز', 'عاوز', 'اريد', 'ابحث', 'محتاج', 'ممكن', 'لو', 'سمحت', 'يا', 'هيرا', 'مكان', 'اماكن',
    'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'is', 'are', 'was', 'were',
    'be', 'been', 'it', 'its', 'this', 'that', 'we', 'i', 'you', 'they', 'my', 'our', 'your', 'very', 'so',
    'want', 'looking', 'need', 'please', 'place', 'places', 'spot', 'spots', 'somewhere', 'me',
]);

const AL_KEEP_EXCEPTIONS = new Set([
    'الله', 'الوان', 'الماس', 'المان', 'الماني', 'المانيا', 'الاب', 'الام',
]);

// Egyptian & MSA lexical canonicalization (keeps colloquial diversity understandable as unified semantic stems)
const DIALECT_STEM_MAP = {
    'عيال': 'اطفال',
    'العيال': 'اطفال',
    'ولاد': 'اطفال',
    'اولاد': 'اطفال',
    'الاولاد': 'اطفال',
    'الولاد': 'اطفال',
    'بزوره': 'اطفال',
    'بيبي': 'اطفال',
    'صغار': 'اطفال',
    'kids': 'kids',
    'kid': 'kids',
    'child': 'kids',
    'children': 'kids',
    'toddler': 'kids',
    'toddlers': 'kids',
    'دوشه': 'ازعاج',
    'الدوشه': 'ازعاج',
    'صخب': 'ازعاج',
    'ضوضاء': 'ازعاج',
    'ضجه': 'ازعاج',
    'زحمه': 'زحام',
    'الزحمه': 'زحام',
    'رايق': 'هادي',
    'رايقه': 'هادي',
    'روقان': 'هادي',
    'هادئ': 'هادي',
    'هادئه': 'هادي',
    'سكينه': 'هادي',
    'استجمام': 'استرخاء',
    'عروستي': 'رومانسي',
    'خطيبتي': 'رومانسي',
    'كابلز': 'رومانسي',
    'ازواج': 'رومانسي',
    'للازواج': 'رومانسي',
    'فخفخه': 'فخم',
    'الترا': 'فخم',
    'لوكس': 'فخم',
    'حنينه': 'رخيص',
    'حنين': 'رخيص',
    'اوفر': 'رخيص',
    'توفير': 'رخيص',
    'اكشن': 'مغامره',
    'ادرينالين': 'مغامره',
    'شله': 'سهر',
    'سهره': 'سهر',
    'انستا': 'انستجرام',
    'فوتوجينيك': 'تصوير',
    // Franco-Arab (Egyptian Arabizi) canonical mappings
    '3ayez': 'عايز',
    '3awez': 'عايز',
    'makan': 'مكان',
    'fando2': 'فندق',
    'fondok': 'فندق',
    'mat3am': 'مطعم',
    'shate2': 'شاطئ',
    'bahr': 'بحر',
    'hady': 'هادي',
    'hadi': 'هادي',
    'atfal': 'اطفال',
    '3eyal': 'اطفال',
    '3a2ely': 'عائلي',
    'ghaly': 'غالي',
    'r5ees': 'رخيص',
    'rekhees': 'رخيص',
    'samak': 'سمك',
    'gambary': 'جمبري',
    'sahra': 'سهر',
    '7aflat': 'حفلات',
    'dawsha': 'ازعاج',
    'za7ma': 'زحام',
    're7la': 'رحله',
    'ghows': 'غوص',
    'shalih': 'شاليه',
    'shokran': 'شكرا',
    'ezayak': 'ازيك',
    'ahlan': 'اهلا',
    // Franco-Arab & Egyptian Booking Vocabulary
    'a7gez': 'احجز',
    'a7gezly': 'احجز',
    '7agz': 'حجز',
    'alghy': 'الغاء',
    'elgha2': 'الغاء',
    'a2agel': 'تاجيل',
    'a3adel': 'تعديل',
    'daf3': 'دفع',
    'adfa3': 'دفع',
    '3arbon': 'عربون',
    'bokra': 'بكره',
    'tawseel': 'توصيل',
    'matar': 'مطار',
    'afrad': 'افراد',
    'ash5as': 'افراد',
    'layaly': 'ليالي',
    'dareeba': 'ضريبه',
    'khosomat': 'خصم',
    'masmoo7': 'مسموح',
    '2asemet': 'قسيمه',
    'gawaz': 'زواج',
    'kelab': 'حيوانات',
    'اكنسل': 'الغاء',
    'كنسل': 'الغاء',
    'تكنسل': 'الغاء',
    'الغي': 'الغاء',
    'لغيت': 'الغاء',
    'اجل': 'تاجيل',
    'ااجل': 'تاجيل',
    'تغيير': 'تعديل',
    'اغير': 'تعديل',
    'اعدل': 'تعديل',
    'احجزلي': 'احجز',
    'احجز': 'حجز',
};

/**
 * Normalize Egyptian Arabic, MSA Arabic, and English text cleanly.
 */
export function normalizeText(rawText) {
    if (!rawText || typeof rawText !== 'string') return '';

    let text = rawText.trim();

    // Normalize Arabic-Indic & Persian digits to ASCII digits
    text = text.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_INDIC_DIGITS[d] || d);

    // Strip HTML tags defensively
    text = text.replace(/<[^>]*>/g, ' ');

    // Preserve common English negative contractions before removing apostrophes
    text = text
        .replace(/\b(don|doesn|didn|isn|aren|wasn|weren|can|won|wouldn|shouldn)['’]t\b/gi, '$1t')
        .replace(/\bcan['’]t\b/gi, 'cant')
        .replace(/\bwon['’]t\b/gi, 'wont');

    // Remove Arabic diacritics (tashkeel) and tatweel
    text = text.replace(/[\u064B-\u065F\u0670\u0640]/g, '');

    // Normalize Arabic orthography
    text = text
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي');

    // Lowercase Latin characters
    text = text.toLowerCase();

    // Collapse exaggerated elongations (e.g., جمييييل -> جميل, تحفهههه -> تحفه, amaaaazing -> amaazing)
    text = text
        .replace(/([\u0621-\u064A])\1{2,}/g, '$1')
        .replace(/([a-z])\1{2,}/g, '$1$1');

    // ---- Compound Egyptian / MSA / English idiom normalization ----
    text = text
        // Egyptian prepositional contractions
        .replace(/(^|\s)عالبحر(?=\s|$)/g, '$1علي البحر')
        .replace(/(^|\s)عالشط(?=\s|$)/g, '$1علي الشاطئ')
        .replace(/(^|\s)عالمايه(?=\s|$)/g, '$1علي البحر')
        .replace(/(^|\s)ع\s+البحر(?=\s|$)/g, '$1علي البحر')
        .replace(/(^|\s)سيفود(?=\s|$)/g, '$1سي فود')
        .replace(/(^|\s)السيفود(?=\s|$)/g, '$1السي فود')
        // Arabic multi-word exclusion idioms -> unified exclusion cue "بدون"
        .replace(/(^|\s)خالي\s+من(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)خاليه\s+من(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)خال\s+من(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)من\s+غير(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)بعيد\s+عن(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)بعيده\s+عن(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)مش\s+عايز(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)مش\s+عاوز(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)مش\s+حابب(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)مش\s+بحب(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)ما\s+بحبش(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)مليش\s+في(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)ماليش\s+في(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)لا\s+احب(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)لا\s+اريد(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)لا\s+ارغب\s+في(?=\s|$)/g, '$1بلاش')
        .replace(/(^|\s)لا\s+يوجد(?=\s|$)/g, '$1بدون')
        .replace(/(^|\s)ما\s+فيش(?=\s|$)/g, '$1مفيش')
        // Adults-only idioms (Egyptian + MSA + English) -> explicit adults-only + without kids
        .replace(/(^|\s)للبالغين\s+(فقط|بس)(?=\s|$)/g, '$1للبالغين بدون اطفال')
        .replace(/(^|\s)للكبار\s+(فقط|بس)(?=\s|$)/g, '$1للبالغين بدون اطفال')
        .replace(/(^|\s)كبار\s+(فقط|بس)(?=\s|$)/g, '$1للبالغين بدون اطفال')
        .replace(/(^|\s)بالغين\s+(فقط|بس)(?=\s|$)/g, '$1للبالغين بدون اطفال')
        .replace(/\badults?\s*[- ]?\s*only\b/g, 'adults_only without kids')
        .replace(/\b(kid|kids|child|children)\s*[- ]?\s*free\b/g, 'adults_only without kids')
        .replace(/\bfree\s+(of|from)\s+(kid|kids|child|children)\b/g, 'adults_only without kids')
        .replace(/\b(noise|crowd|crowds)\s*[- ]?\s*free\b/g, 'without $1')
        .replace(/\b(away\s+from|stay\s+away\s+from|free\s+of|free\s+from)\b/g, 'without')
        .replace(/\b(dont\s+want|do\s+not\s+want|dont\s+like|do\s+not\s+like|not\s+into)\b/g, 'avoid')
        // Franco-Arab multi-word idioms
        .replace(/\b(men\s+gheir|bela|bedoon|khaly\s+men|5aly\s+men)\b/g, 'بدون')
        .replace(/\b(msh|mesh)\s+(3ayez|3awez|7abeb|ba7eb)\b/g, 'بلاش')
        .replace(/\b(msh|mesh)\b/g, 'مش')
        .replace(/\b3al\s*bahr\b/g, 'علي البحر')
        // Allergy / elderly / non-swimmer idioms
        .replace(/(^|\s)(حساسيه|حساسية)\s+(من\s+)?(السمك|سمك|السي\s+فود|سي\s+فود|الجمبري|المأكولات\s+البحريه|الماكولات\s+البحريه)(?=\s|$)/g, '$1بدون سي فود سمك')
        .replace(/\b(seafood|fish|shellfish|shrimp)\s+allerg(y|ic)\b/g, 'without seafood fish')
        .replace(/(^|\s)(مبعرفش|مش\s+بعرف|ما\s+بعرف|مبتعرفش|مبيعرفش|لا\s+اعرف|لا\s+اجيد)\s+(اعوم|يعوم|تعوم|السباحه|سباحه)(?=\s|$)/g, '$1بدون سباحه')
        .replace(/\b(cant\s+swim|cannot\s+swim|dont\s+know\s+how\s+to\s+swim|non\s*[- ]?\s*swimmer)\b/g, 'without swimming')
        // Booking, Check-in, Meal Boards, Payment & Policy Compound Idioms (AR + EN + Franco)
        .replace(/(^|\s)(ال)?(تشيك|شيك)\s+ان(?=\s|$)/g, '$1checkin')
        .replace(/(^|\s)(ال)?(تشيك|شيك)\s+اوت(?=\s|$)/g, '$1checkout')
        .replace(/\bcheck\s*[- ]?\s*in\b/g, 'checkin')
        .replace(/\bcheck\s*[- ]?\s*out\b/g, 'checkout')
        .replace(/(^|\s)(ال)?داي\s+يوز(?=\s|$)/g, '$1dayuse')
        .replace(/\bday\s*[- ]?\s*use\b/g, 'dayuse')
        .replace(/(^|\s)(ال)?(اول\s+انكلوس[يف]+|اوبن\s+بوفيه|شامل\s+كل\s+حاجه|شامله\s+كل\s+شيء)(?=\s|$)/g, '$1all_inclusive')
        .replace(/\ball\s*[- ]?\s*inclusive\b/g, 'all_inclusive')
        .replace(/(^|\s)(ال)?(هاف\s+بورد|نصف\s+اقامه)(?=\s|$)/g, '$1half_board')
        .replace(/\bhalf\s*[- ]?\s*board\b/g, 'half_board')
        .replace(/(^|\s)(بال|ب|ال)?انستا\s*باي(?=\s|$)/g, '$1instapay')
        .replace(/(^|\s)(ب|ال)?فودافون\s+كاش(?=\s|$)/g, '$1vodafone_cash')
        .replace(/\bvodafone\s+cash\b/g, 'vodafone_cash')
        .replace(/(^|\s)(كاش\s+عند\s+الوصول|الدفع\s+عند\s+الوصول)(?=\s|$)/g, '$1cash_on_arrival')
        .replace(/\b(cash|pay)\s+on\s+arrival\b/g, 'cash_on_arrival')
        .replace(/(^|\s)(ال)?(قسيمه|عقد)\s+(ال)?(جواز|زواج)(?=\s|$)/g, '$1marriage_cert')
        .replace(/\bmarriage\s+certificate\b/g, 'marriage_cert')
        .replace(/(^|\s)(ال)?(مايوه\s+(ال)?شرعي|بوركيني)(?=\s|$)/g, '$1burkini')
        .replace(/\b(modest\s+swimwear|burkini)\b/g, 'burkini')
        .replace(/(^|\s)(و)?(ال)?حيوانات\s+(ال)?اليفه(?=\s|$)/g, '$1pets')
        .replace(/\bno\s*[- ]?\s*show\b/g, 'no_show');

    // Replace punctuation with clause separators so negation resets cleanly across sentences
    text = text.replace(/[.,!?;:،؛\n\r]+/g, ' __SEP__ ');

    // Keep Arabic letters, Latin letters, ASCII digits, underscores, and spaces
    text = text.replace(/[^\u0621-\u064Aa-z0-9_\s]/g, ' ');

    return text.replace(/\s+/g, ' ').trim();
}

/**
 * Light Arabic prefix stripper (handles الـ, والـ, بالـ, للـ, كالـ safely).
 */
export function stripArabicPrefix(token) {
    if (!/^[\u0621-\u064A]+$/.test(token) || AL_KEEP_EXCEPTIONS.has(token)) {
        return token;
    }
    if (token.length >= 6 && (token.startsWith('وال') || token.startsWith('بال') || token.startsWith('كال'))) {
        return token.slice(3);
    }
    if (token.length >= 5 && token.startsWith('ال')) {
        return token.slice(2);
    }
    if (token.length >= 5 && token.startsWith('لل')) {
        return token.slice(2);
    }
    return token;
}

/**
 * Canonicalize Egyptian/MSA/EN colloquial token to its semantic stem when applicable.
 */
export function canonicalizeToken(token) {
    if (DIALECT_STEM_MAP[token]) return DIALECT_STEM_MAP[token];
    const stripped = stripArabicPrefix(token);
    if (DIALECT_STEM_MAP[stripped]) return DIALECT_STEM_MAP[stripped];
    return stripped;
}

/**
 * Extract negation-aware word unigrams, stems, canonical dialect stems, bigrams,
 * and boundary character 3-grams (C3: positive / N3: negated).
 */
export function extractFeatures(rawText, options = {}) {
    const {
        includeBigrams = true,
        includeCharNgrams = true,
        maxCharGramsPerWord = 8,
    } = options;

    const normalized = normalizeText(rawText);
    if (!normalized) return [];

    const rawTokens = normalized.split(' ').filter(Boolean);
    const features = [];
    const effectiveSequence = [];

    let negWindow = 0;
    let inStrongExclusion = false;

    for (let i = 0; i < rawTokens.length; i += 1) {
        const tok = rawTokens[i];

        if (tok === '__SEP__') {
            negWindow = 0;
            inStrongExclusion = false;
            effectiveSequence.push('__SEP__');
            continue;
        }

        if (SCOPE_RESET_CUES.has(tok)) {
            negWindow = 0;
            inStrongExclusion = false;
            effectiveSequence.push(tok);
            continue;
        }

        if (AR_EXCLUSION_CUES.has(tok) || EN_EXCLUSION_CUES.has(tok)) {
            negWindow = 3;
            inStrongExclusion = true;
            features.push(`EXCL_${tok}`);
            features.push('CUE_EXCL');
            effectiveSequence.push(tok);
            continue;
        }

        if (AR_NEGATION_CUES.has(tok) || EN_NEGATION_CUES.has(tok)) {
            negWindow = 2;
            inStrongExclusion = false;
            features.push(`CUE_${tok}`);
            effectiveSequence.push(tok);
            continue;
        }

        if (/^\d+$/.test(tok)) {
            continue;
        }

        // Handle Arabic conjunction prefix "و" inside active strong exclusion ("بدون اطفال والزحمة")
        const isCoordinatedArabic =
            inStrongExclusion &&
            tok.length >= 4 &&
            tok.startsWith('و') &&
            /^[\u0621-\u064A]+$/.test(tok);

        const isFiller = FILLER_SKIP_IN_NEG.has(tok);
        const stem = stripArabicPrefix(tok);
        const canon = canonicalizeToken(tok);

        if (negWindow > 0 || isCoordinatedArabic) {
            if (isFiller) {
                effectiveSequence.push(tok);
                continue;
            }

            const negTok = `NEG_${tok}`;
            features.push(negTok);
            if (stem !== tok) features.push(`NEG_${stem}`);
            if (canon !== stem && canon !== tok) features.push(`NEG_${canon}`);
            if (inStrongExclusion) {
                features.push(`EXCL_TARGET_${canon}`);
            }
            effectiveSequence.push(`NEG_${canon}`);

            if (includeCharNgrams && canon.length >= 3) {
                const bounded = `<${canon}>`;
                const limit = Math.min(bounded.length - 2, maxCharGramsPerWord);
                for (let c = 0; c < limit; c += 1) {
                    features.push(`N3:${bounded.slice(c, c + 3)}`);
                }
            }

            if (negWindow > 0) negWindow -= 1;
            continue;
        }

        if (STOPWORDS.has(tok)) {
            effectiveSequence.push(tok);
            continue;
        }

        features.push(tok);
        if (stem !== tok) features.push(stem);
        if (canon !== stem && canon !== tok) features.push(canon);
        effectiveSequence.push(canon);

        if (includeCharNgrams && canon.length >= 3) {
            const bounded = `<${canon}>`;
            const limit = Math.min(bounded.length - 2, maxCharGramsPerWord);
            for (let c = 0; c < limit; c += 1) {
                features.push(`C3:${bounded.slice(c, c + 3)}`);
            }
        }
    }

    if (includeBigrams) {
        for (let i = 0; i < effectiveSequence.length - 1; i += 1) {
            const a = effectiveSequence[i];
            const b = effectiveSequence[i + 1];
            if (a === '__SEP__' || b === '__SEP__') continue;
            if (STOPWORDS.has(a) && STOPWORDS.has(b)) continue;
            features.push(`BG:${a}_${b}`);
        }
    }

    return features;
}

/**
 * Extract explicit negated/excluded canonical stems from text (for debugging & hybrid rules).
 */
export function extractNegatedStems(rawText) {
    const feats = extractFeatures(rawText, { includeBigrams: false, includeCharNgrams: false });
    const negs = new Set();
    for (const f of feats) {
        if (f.startsWith('NEG_')) negs.add(f.slice(4));
        if (f.startsWith('EXCL_TARGET_')) negs.add(f.slice(12));
    }
    return Array.from(negs);
}

/**
 * Build a sparse L2-normalized TF-IDF vector using a fitted vocabulary & IDF array.
 */
export function vectorizeSparse(rawText, vocab, idf, options = {}) {
    const feats = extractFeatures(rawText, options);
    if (feats.length === 0) return { indices: [], values: [] };

    const tfMap = new Map();
    for (let i = 0; i < feats.length; i += 1) {
        const idx = vocab[feats[i]];
        if (idx !== undefined) {
            tfMap.set(idx, (tfMap.get(idx) || 0) + 1);
        }
    }

    if (tfMap.size === 0) return { indices: [], values: [] };

    const indices = [];
    const values = [];
    let normSq = 0;

    for (const [idx, count] of tfMap.entries()) {
        const val = (1 + Math.log(count)) * (idf[idx] || 1);
        indices.push(idx);
        values.push(val);
        normSq += val * val;
    }

    const norm = Math.sqrt(normSq) || 1;
    for (let i = 0; i < values.length; i += 1) {
        values[i] /= norm;
    }

    return { indices, values };
}
