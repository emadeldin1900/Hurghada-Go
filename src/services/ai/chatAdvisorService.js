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
        if (/\b(3ayez|3awez|ezayak|ahlan|shokran|fando2|mat3am|shate2|atfal|3eyal|hady|dawsha|men\s+gheir|khaly|a7gez|a7gezly|7agz|alghy|elgha2|a2agel|a3adel|daf3|adfa3|3arbon|tawseel|matar|bokra|afrad|layaly|masmoo7|2asemet)\b/i.test(query)) {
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
        !['greeting', 'thanks_bye', 'off_topic', 'booking_help', 'booking_create', 'booking_modify_cancel', 'booking_payment', 'booking_policies', 'booking_logistics', 'non_swimmer'].includes(currentNlu.intent);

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

function formatBookingDateLabel(dateKey, lang) {
    if (!dateKey) return '';
    const mapAr = {
        tomorrow: 'بكرة',
        today: 'النهاردة',
        friday: 'يوم الجمعة',
        saturday: 'يوم السبت',
        thursday: 'يوم الخميس',
        weekend: 'الويك إند الجاي',
        next_week: 'الأسبوع الجاي',
        eid: 'فترة العيد',
    };
    const mapEn = {
        tomorrow: 'Tomorrow',
        today: 'Today',
        friday: 'Friday',
        saturday: 'Saturday',
        thursday: 'Thursday',
        weekend: 'Upcoming Weekend',
        next_week: 'Next Week',
        eid: 'Eid Holiday',
    };
    return lang === 'ar' ? (mapAr[dateKey] || dateKey) : (mapEn[dateKey] || dateKey);
}

function buildDirectBookingReply(nlu, query, catalog, lang) {
    const guests = nlu.guests || 2;
    const nights = nlu.days || 1;
    const children = nlu.children || 0;
    const dateLabel = formatBookingDateLabel(nlu.bookingDate, lang);
    const boardAr = nlu.mealBoard === 'all_inclusive' ? 'All-Inclusive (شامل الوجبات والمشروبات)' : nlu.mealBoard === 'half_board' ? 'Half Board (فطار وعشاء)' : nlu.mealBoard === 'breakfast_only' ? 'إفطار فقط' : '';
    const boardEn = nlu.mealBoard === 'all_inclusive' ? 'All-Inclusive' : nlu.mealBoard === 'half_board' ? 'Half Board' : nlu.mealBoard === 'breakfast_only' ? 'Bed & Breakfast' : '';

    // Pick named venue OR run Hard-Exclusion + RankNet matcher (including Day-Use beaches/resorts!)
    let candidates = [];
    if (nlu.mentionedPlaces && nlu.mentionedPlaces.length > 0) {
        candidates = nlu.mentionedPlaces.map((p) => {
            const vibes = resolvePlaceVibes(p);
            return { ...p, vibes, matchScore: 99, priceEvaluation: estimatePlacePrice({ ...p, vibes }), cluster: getPlaceCluster({ ...p, vibes }) };
        });
    } else {
        const rec = recommendPlaces({
            query,
            category: nlu.isDayUse ? (nlu.detectedCategory || 'beaches') : nlu.detectedCategory,
            budget: nlu.detectedBudget,
            area: nlu.detectedArea,
            vibes: nlu.detectedVibes,
            excludedVibes: nlu.excludedVibes,
            adultsOnly: nlu.adultsOnly,
            nonSwimmer: nlu.nonSwimmer,
            catalog,
            topK: 4,
        });
        candidates = rec.results;
    }

    const top = candidates[0];
    const isPerNight = top && (top.category === 'hotels' || top.category === 'chalets');
    const unitPrice = Number(top?.priceValue) || 0;
    const adultEst = isPerNight ? unitPrice * Math.max(1, nights) : unitPrice * Math.max(1, guests);
    const kidsEst = children > 0 && !isPerNight ? Math.round(unitPrice * 0.5 * children) : 0;
    const totalEst = adultEst + kidsEst;

    if (lang === 'ar') {
        const lines = [
            top
                ? `جهّزتلك تفاصيل وحسبة الحجز الفوري لـ **${top.nameAr}** في **Hurghada Go** 📋✅:`
                : 'جهّزتلك أفضل الخيارات المتاحة للحجز الفوري في **Hurghada Go** 📋✅:',
        ];
        const meta = [];
        meta.push(`👥 **عدد الأفراد:** ${guests} ${guests === 1 ? 'فرد' : guests === 2 ? 'فردين' : 'أفراد'}${children > 0 ? ` + ${children} أطفال (خصم 50% لسن 6–12 ومجاناً تحت 6 سنين)` : ''}`);
        if (isPerNight || nlu.days) meta.push(`🌙 **المدة:** ${nights} ${nights === 1 ? 'ليلة / يوم' : nights === 2 ? 'ليلتين / يومين' : 'ليالي / أيام'}`);
        if (dateLabel) meta.push(`📅 **الموعد:** ${dateLabel}${nlu.bookingTime ? ` — ${nlu.bookingTime}` : ''}`);
        else if (nlu.bookingTime) meta.push(`⏰ **التوقيت:** ${nlu.bookingTime}`);
        if (boardAr) meta.push(`🍽️ **نظام الإقامة:** ${boardAr}`);
        if (nlu.isDayUse) meta.push('🏖️ **نوع الحجز:** داي يوز (Day-Use) — شاطئ + حمام سباحة');
        if (nlu.adultsOnly) meta.push('🚫 **التزام كامل:** للبالغين فقط (تم استبعاد الأماكن العائلية والأطفال)');
        lines.push(meta.join('\n'));

        if (top && totalEst > 0) {
            lines.push(
                `💰 **التكلفة التقديرية:** ~**${totalEst.toLocaleString()} ج.م** (${top.priceAr} • تقييم السعر العادل: **${top.priceEvaluation?.labelAr || 'سعر عادل'} ${top.priceEvaluation?.valueScore || 75}/100**)`
            );
        }
        lines.push(
            '⚡ **لتأكيد الحجز في 30 ثانية:** اضغط على البطاقة تحت ⟵ اختار التاريخ وعدد الأفراد ⟵ اضغط **«تأكيد الحجز الفوري»** (متاح الدفع بـ **InstaPay** أو **Visa/MasterCard** أو **كاش عند الوصول** + إلغاء مجاني حتى 24–48 ساعة).'
        );

        return {
            message: lines.join('\n\n'),
            places: candidates.slice(0, 4),
            budgetInfo: totalEst > 0 ? `تقدير الحجز: ~${totalEst.toLocaleString()} ج.م` : null,
        };
    }

    const lines = [
        top
            ? `Here is your instant booking quote for **${top.name}** on **Hurghada Go** 📋✅:`
            : 'Here are the top immediately bookable options matching your request on **Hurghada Go** 📋✅:',
    ];
    const meta = [];
    meta.push(`👥 **Guests:** ${guests} adult${guests > 1 ? 's' : ''}${children > 0 ? ` + ${children} child(ren) (under 6 free, 6–12 at 50% off)` : ''}`);
    if (isPerNight || nlu.days) meta.push(`🌙 **Duration:** ${nights} ${isPerNight ? (nights > 1 ? 'nights' : 'night') : (nights > 1 ? 'days' : 'day')}`);
    if (dateLabel) meta.push(`📅 **Date:** ${dateLabel}${nlu.bookingTime ? ` (${nlu.bookingTime})` : ''}`);
    else if (nlu.bookingTime) meta.push(`⏰ **Time:** ${nlu.bookingTime}`);
    if (boardEn) meta.push(`🍽️ **Board Basis:** ${boardEn}`);
    if (nlu.isDayUse) meta.push('🏖️ **Pass Type:** Day-Use (Beach & Pool Access)');
    if (nlu.adultsOnly) meta.push('🚫 **Adults-Only Strict Filter:** All family/kids venues excluded');
    lines.push(meta.join('\n'));

    if (top && totalEst > 0) {
        lines.push(
            `💰 **Estimated Total:** ~**${totalEst.toLocaleString()} EGP** (${top.priceEn} • Fair Price Model: **${top.priceEvaluation?.labelEn || 'Fair Price'} ${top.priceEvaluation?.valueScore || 75}/100**)`
        );
    }
    lines.push(
        '⚡ **Confirm in 30 seconds:** Tap the card below → pick your date & guest count → tap **Reserve Now** (supports **InstaPay**, **Visa/MasterCard**, or **Cash on Arrival** with free cancellation up to 24–48h prior).'
    );

    return {
        message: lines.join('\n\n'),
        places: candidates.slice(0, 4),
        budgetInfo: totalEst > 0 ? `Est. Booking Total: ~${totalEst.toLocaleString()} EGP` : null,
    };
}

function buildModifyCancelReply(query, lang) {
    const q = (query || '').toLowerCase();
    const isWeather = /(جو|طقس|موج|ريح|weather|wind|storm)/.test(q);
    if (lang === 'ar') {
        const lines = [
            'سياسة **تعديل وإلغاء الحجوزات والاسترداد** في Hurghada Go واضحة ومرنة بالكامل 🔄✅:',
            '• **الإلغاء المجاني:** مجاني 100% حتى **24 ساعة** قبل ميعاد الرحلات والمطاعم والشواطئ، وحتى **48 ساعة** قبل ميعاد التشيك إن للفنادق والشاليهات.',
            '• **تعديل التاريخ أو عدد الأفراد:** متاح مجاناً من صفحة **«حجوزاتي»** أو بإرسال رقم الحجز للكونسيرج (`bookings@hurghadago.com`) حسب التوافر.',
            '• **مدة استرداد المبلغ (Refund):** عبر **InstaPay** خلال **24 ساعة**، وعبر **Visa / MasterCard** خلال **3–7 أيام عمل** بنكية، وبـ 0 رسوم إدارية.',
            isWeather
                ? '• **إلغاء الرحلات بسبب الطقس:** لو تم إلغاء رحلة بحرية أو غوص بسبب سوء الأحوال الجوية بتختار فوراً بين **استرداد 100% من المبلغ** أو **التأجيل المجاني** لأقرب يوم متاح.'
                : '• **حالة عدم الحضور (No-Show) أو الطوارئ:** لو حصل ظرف طارئ أو تأخير في الطيران بلغنا فوراً وهنحاول نأجّل الحجز بدون أي غرامة.',
        ];
        return lines.join('\n');
    }
    const lines = [
        '**Modification, Cancellation & Refund Policy** on Hurghada Go 🔄✅:',
        '• **Free Cancellation:** 100% free up to **24 hours** before excursions, dining, and beaches, and up to **48 hours** before hotel/chalet check-in.',
        '• **Date & Guest Edits:** Rescheduling or adding/removing guests is free via **My Bookings** or by emailing your booking ID to `bookings@hurghadago.com` (subject to availability).',
        '• **Refund Timeline:** **InstaPay** refunds clear within **24 hours**; **Visa / MasterCard** refunds clear in **3–7 business days** with zero hidden deduction.',
        isWeather
            ? '• **Weather Cancellations:** If a sea or diving trip is cancelled due to wind/weather, you receive an automatic **100% full refund** or **free reschedule**.'
            : '• **Late Changes / Flight Delays:** Contact 24/7 concierge immediately if your flight is delayed so we protect your room or move your pickup time without no-show penalties.',
    ];
    return lines.join('\n');
}

function buildPaymentDepositReply(query, lang) {
    if (lang === 'ar') {
        return [
            'كل تفاصيل **طرق الدفع، العربون، العملات والضرائب** في Hurghada Go 💳💰:',
            '• **وسائل الدفع المتاحة:** **InstaPay**، **فودافون كاش**، **Visa / MasterCard / Meeza**، التحويل البنكي للمجموعات، أو **الدفع كاش عند الوصول** لأغلب المطاعم والشواطئ والرحلات.',
            '• **العربون (Deposit):** **0% عربون** لحجوزات المطاعم والشواطئ؛ والفنادق واليخوت الخاصة يُتاح حجزها بتأكيد فوري أو عربون 20–30% والباقي يوم الوصول حسب المكان.',
            '• **الشفافية والضرائب:** كل الأسعار المعروضة شفافة بدون أي رسوم خفية (ورحلات المحميات مثل الجفتون وأورانج باي موضّح فيها هل رسوم المحمية مشمولة أم تُدفع بالمرسى).',
            '• **العملات والفواتير:** الدفع متاح بالجنيه المصري (**EGP**) أو **الدولار / اليورو** بسعر البنك الرسمي، ومع كل حجز بيوصلك إيصال تأكيد رسمي (ومتاح فاتورة ضريبية للشركات عند الطلب عبر `bookings@hurghadago.com`).',
        ].join('\n');
    }
    return [
        '**Payment Methods, Deposits, Currencies & Tax Transparency** on Hurghada Go 💳💰:',
        '• **Accepted Methods:** **Visa / MasterCard**, **InstaPay**, **Vodafone Cash**, bank transfer (for groups/corporate), and **Cash on Arrival** for most dining, beaches, and day tours.',
        '• **Deposit Policy:** **0% upfront deposit** for restaurants and beaches; private yachts, villas, and peak-season hotels may take a 20–30% confirmation deposit with balance on arrival.',
        '• **Zero Hidden Fees:** Displayed prices include transparent service/tax details (marine park fees for Giftun/Orange Bay are clearly stated up front, with no surprise checkout surcharges).',
        '• **Currencies & Invoices:** Pay in **EGP**, **USD**, or **EUR** at official bank rates; instant digital confirmation receipts are issued for every booking (official corporate tax invoices available via `bookings@hurghadago.com`).',
    ].join('\n');
}

function buildPoliciesCheckinReply(query, nlu, catalog, lang) {
    const q = (query || '').toLowerCase();
    const isDayUse = nlu.isDayUse || /(داي يوز|day\s*use|dayuse)/.test(q);
    const dayUsePlaces = isDayUse
        ? recommendPlaces({ query: 'beach day use pool', category: 'beaches', catalog, topK: 4 }).results
        : [];

    if (lang === 'ar') {
        const blocks = ['أهم **سياسات الفنادق والشاليهات والأوراق المطلوبة** في الغردقة 🏨📋:'];
        if (/(تشيك|شيك|checkin|checkout|ميعاد|شنط|early|late)/.test(q)) {
            blocks.push('• **التشيك إن والتشيك أوت:** التشيك إن القياسي **2:00 ظهراً** والتشيك أوت **12:00 ظهراً** — مع إمكانية طلب **Early Check-in / Late Check-out** (حسب الإتاحة) وحفظ الشنط مجاناً في الاستقبال.');
        }
        if (/(اوراق|أوراق|قسيم|جواز|زواج|بطاق|باسبور|خطيب|كابلز|marriage|passport|id)/.test(q)) {
            blocks.push('• **الأوراق المطلوبة:** بطاقة الرقم القومي أو جواز السفر لكل النزلاء (وشهادات ميلاد الأطفال)؛ وللأزواج المصريين يشترط القانون الفندقي إثبات الزواج في البطاقة أو **قسيمة الجواز**، بينما الرحلات البحرية تتطلب صورة البطاقة أو الباسبور لتصاريح خفر السواحل.');
        }
        if (/(اطفال|أطفال|طفل|سن|سرير|بيبي|kids|child|crib)/.test(q)) {
            blocks.push('• **سياسة الأطفال:** في أغلب فنادق ورحلات الغردقة **الأطفال تحت 6 سنوات مجاناً**، ومن **6 إلى 12 سنة بخصم 50%** (ومتاح سرير بيبي Baby Crib مجاني عند الطلب). فنادق **Adults Only** عادةً للسن **16+ أو 18+** فقط.');
        }
        if (/(انكلوس|هاف بورد|بوفيه|وجبات|فطار|حلال|نبات|all_inclusive|half_board|board|halal)/.test(q)) {
            blocks.push('• **أنظمة الوجبات:**\n  - **All-Inclusive:** فطار + غداء + عشاء + سناكس + مشروبات طول اليوم.\n  - **Soft All-Inclusive:** شامل كل الوجبات والمشروبات غير الكحولية.\n  - **Half Board:** فطار وعشاء فقط. (وكل اللحوم في فنادق ومطاعم الغردقة حلال 100% مع خيارات نباتية).');
        }
        if (/(بوركيني|مايوه|شرعي|لبس|dress|burkini)/.test(q)) {
            blocks.push('• **المايوه الشرعي (البوركيني) واللبس:** البوركيني المصنوع من خامة السباحة (Lycra/Polyester) **مسموح في أغلب الفنادق والشواطئ العائلية**، وبعض الفنادق الفاخرة تطلب Smart Casual في مطاعم العشاء فقط.');
        }
        if (/(حيوان|كلاب|قطط|pet|dog|cat)/.test(q)) {
            blocks.push('• **الحيوانات الأليفة (Pets):** أغلب الفنادق والمنتجعات الكبيرة لا تسمح بالحيوانات الأليفة، بينما عدة **شاليهات خاصة في الجونة والأحياء** تقبلها بموافقة مسبقة عند الحجز.');
        }
        if (isDayUse) {
            blocks.push('• **حجز الداي يوز (Day-Use):** متاح في الشواطئ والبيتش كلوب وبعض الفنادق من 9 صباحاً حتى الغروب (يشمل الشاطئ والمسبح، وبعض الباقات تشمل الغداء) — جبتلك أفضل خيارات الداي يوز المتاحة تحت 👇');
        }
        if (blocks.length === 1) {
            blocks.push(
                '• **التشيك إن / أوت:** 2:00 ظهراً / 12:00 ظهراً (وحفظ الشنط مجاني).\n' +
                '• **الأوراق:** بطاقة/باسبور + قسيمة جواز للأزواج المصريين + شهادات ميلاد الأطفال.\n' +
                '• **الأطفال:** مجاناً تحت 6 سنوات وخصم 50% من 6–12 سنة.\n' +
                '• **المزايا القياسية:** واي فاي وتكييف وباركينج، والعديد من المنتجعات توفر حمامات سباحة مدفأة في الشتاء وغرف متصلة للعائلات.'
            );
        }
        return { message: blocks.join('\n'), places: dayUsePlaces };
    }

    const blocks = ['**Hurghada Hotel, Chalet & Excursion Policies** 🏨📋:'];
    if (/(checkin|checkout|check-in|check-out|early|late|luggage)/.test(q)) {
        blocks.push('• **Check-in / Check-out:** Standard check-in is **2:00 PM** and check-out is **12:00 PM**. Early check-in / late check-out can be requested upon booking (subject to availability), with complimentary luggage storage.');
    }
    if (/(document|passport|marriage|id|couple)/.test(q)) {
        blocks.push('• **ID & Documents:** Valid passport or national ID is required for all guests (Egyptian couples require an official marriage certificate per local hotel regulations; sea trips require passport/ID photo for Coast Guard permits).');
    }
    if (/(kid|child|age|crib|extra bed|adults)/.test(q)) {
        blocks.push('• **Children & Age Policy:** Typically **free under age 6** and **50% off for ages 6–12** (baby cribs free on request). **Adults-Only** resorts enforce **16+ or 18+** minimums.');
    }
    if (/(all_inclusive|half_board|board|meal|halal|vegetarian)/.test(q)) {
        blocks.push('• **Meal Boards:** **All-Inclusive** covers all meals, snacks & drinks; **Soft All-Inclusive** covers all meals + non-alcoholic beverages; **Half Board** covers breakfast & dinner. All venues serve 100% halal meat with vegetarian options.');
    }
    if (/(burkini|swimwear|dress)/.test(q)) {
        blocks.push('• **Swimwear & Dress Code:** Synthetic swimwear burkinis (Lycra/Polyester) are welcome across most family resorts and beaches; fine-dining rooms typically request smart casual evening wear.');
    }
    if (/(pet|dog|cat)/.test(q)) {
        blocks.push('• **Pets Policy:** Major resorts generally do not allow pets, while selected private chalets in El Gouna & Al Ahyaa welcome small pets with advance approval.');
    }
    if (isDayUse) {
        blocks.push('• **Day-Use Passes:** Available from ~9 AM to sunset with beach, pool, and optional lunch access — check our top Day-Use spots below 👇');
    }
    if (blocks.length === 1) {
        blocks.push(
            '• **Check-in / Check-out:** 2:00 PM / 12:00 PM (free luggage storage).\n' +
            '• **Documents:** Valid passport/ID (+ marriage certificate for Egyptian couples; passport copy for marine trips).\n' +
            '• **Kids Policy:** Free under 6 years; 50% discount for ages 6–12.\n' +
            '• **Amenities:** Heated winter pools at major resorts, connecting family rooms, Wi-Fi, AC, and lockers at beaches.'
        );
    }
    return { message: blocks.join('\n'), places: dayUsePlaces };
}

function buildLogisticsPickupReply(query, lang) {
    const q = (query || '').toLowerCase();
    if (lang === 'ar') {
        if (/(جو|الطقس|وقت|شتاء|صيف|موسم|يناير|فبراير|دافي)/.test(q)) {
            return 'أفضل وقت لزيارة الغردقة وحالة البحر ☀️🌊:\n\n• **الربيع والخريف (مارس–مايو / سبتمبر–نوفمبر):** الجو مثالي للسباحة والغوص والسفاري (25–31°م).\n• **الشتاء (ديسمبر–فبراير):** مشمس ودافئ نهاراً (20–24°م)، والبحر الأحمر يحتفظ بدرجة 22–23°م (ومعظم الفنادق الكبيرة حمامات سباحتها مدفأة).\n• **الصيف (يونيو–أغسطس):** مثالي للجزر والسنوركلينج والأنشطة البحرية الصباحية.\n\nقولي هتزورنا إمتى وميزانيتك وهظبطلك أحلى حجز!';
        }
        if (/(اجيبها|أجيبها|البس|لبس|تجهيز|شنط|pack|wear|bring)/.test(q)) {
            return 'قائمة التجهيزات اللي تحتاجها قبل الرحلة 🎒🕶️:\n\n• **لرحلات الجزر والبحر (أورانج باي / الجفتون / الغوص):** فوطة شاطئ، واقي شمس (Sunscreen)، نظارة شمس، صورة البطاقة/الباسبور على الموبايل، وملابس جافة للعودة (معدات السنوركلينج وسترات النجاة متوفرة على المركب).\n• **لسفاري الصحراء والبيتش باجي:** كوتشي رياضي مقفول، شال/كوفية للتراب، نظارة شمس، وجاكيت خفيف لو الرحلة مسائية في الشتاء.';
        }
        if (/(مجموع|شرك|خصم|عيد ميلاد|خطوب|تزيين|تورت|group|corporate|birthday|honeymoon|vip)/.test(q)) {
            return 'حجوزات **المجموعات، الشركات، والمناسبات الخاصة (عيد ميلاد / شهر عسل / يخت VIP)** 🎉🛥️:\n\n• نوفر **خصومات خاصة للمجموعات (6+ أفراد)** وباقات شركات مخصصة شاملة الانتقالات والفواتير الضريبية.\n• متاح ترتيب **تزيين غرف شهر العسل، تورتة أعياد الميلاد، ويخوت خاصة بشيف** عند كتابة ملاحظتك في الحجز أو التواصل المباشر مع الكونسيرج: `bookings@hurghadago.com`.';
        }
        if (/(حاله الحجز|حالة الحجز|تأكيد|اتأكد|رقم التأكيد|track|status|confirmation)/.test(q)) {
            return 'متابعة **حالة الحجز وتفاصيل التأكيد** 📱✅:\n\n• افتح صفحة **«حجوزاتي» (My Bookings)** من القائمة العلوية بعد تسجيل الدخول لمتابعة حالة كل حجز (**مؤكد / قيد المراجعة / مكتمل**) وتاريخه وعدد الأفراد والتكلفة.\n• لأي استفسار فوري عن رقم الحجز تواصل مع الدعم 24/7 عبر `bookings@hurghadago.com`.';
        }
        return [
            'تفاصيل **التوصيل من الفندق والمطار والتنقل** في الغردقة 🚐✈️:',
            '• **توصيل الرحلات البحرية والسفاري:** **مجاني ذهاب وعودة** من فنادق وسط الغردقة (الممشى، الشيراتون، المارينا، الكوثر) — وتتوفر عربيات مكيفة من **الجونة / سهل حشيش / مكادي / سوما باي** برسوم منطقة رمزية تُوضح قبل التأكيد.',
            '• **مطار الغردقة (HRG):** 10–15 دقيقة للممشى والمارينا، 25 دقيقة لسهل حشيش ومكادي، و35–40 دقيقة للجونة وسوما باي. متاح **توصيل مطار خاص 24/7** (بما فيه رحلات الفجر + عربيات فان للعائلات) بالإضافة لأوبر وإندرايف.',
            '• **توقيت التحرك:** عربيات الرحلات الصباحية تتحرك عادةً بين **7:30 و 8:30 صباحاً**، وبيوصلك التوقيت الدقيق قبلها بليلة.',
        ].join('\n');
    }

    if (/(weather|season|winter|summer|best time|warm)/.test(q)) {
        return 'Best Time to Visit Hurghada ☀️🌊:\n\n• **Spring & Autumn (Mar–May / Sep–Nov):** Ideal 25–31°C weather for diving, islands, and desert safaris.\n• **Winter (Dec–Feb):** Sunny mild 20–24°C days with ~22–23°C sea water (and heated resort pools).\n• **Summer (Jun–Aug):** Warm turquoise waters ideal for morning snorkeling and island trips.';
    }
    if (/(pack|bring|wear)/.test(q)) {
        return 'What to Pack for Your Hurghada Excursion 🎒🕶️:\n\n• **Boat & Island Tours:** Beach towel, reef-safe sunscreen, sunglasses, passport/ID copy on phone, and light change of clothes (snorkeling masks, fins & life jackets are provided onboard).\n• **Desert Safari & Quad Bike:** Closed sneakers, sunglasses, scarf for desert dust, and a light jacket for winter sunset rides.';
    }
    if (/(group|corporate|birthday|honeymoon|decoration|party|vip)/.test(q)) {
        return '**Group, Corporate & Special Occasion Bookings** 🎉🛥️:\n\n• Special **group discounts (6+ guests)**, corporate retreat packages, and private yacht charters with onboard chefs are available.\n• We gladly arrange **honeymoon room setups, birthday cakes, and private transfers** — add a note during booking or email `bookings@hurghadago.com`.';
    }
    if (/(track|status|confirmation|code)/.test(q)) {
        return '**Tracking Your Booking Status** 📱✅:\n\n• Sign in and open **My Bookings** from the navigation bar to view live booking statuses (**Confirmed / Pending / Completed**), dates, guest count, and total cost.\n• Need immediate assistance? Reach our 24/7 concierge at `bookings@hurghadago.com`.';
    }
    return [
        '**Hotel Pickup, Airport Transfers & Transport Logistics** 🚐✈️:',
        '• **Excursion Pickup:** **Free round-trip hotel pickup** across central Hurghada (El Mamsha, Sheraton, Marina, El Kawthar); air-conditioned transfers from **El Gouna, Sahl Hasheesh, Makadi Bay & Somabay** are available for a small zone surcharge.',
        '• **Hurghada Airport (HRG):** ~10–15 min to El Mamsha/Marina, ~25 min to Sahl Hasheesh/Makadi, and ~35–40 min to El Gouna/Somabay. **24/7 private airport cars & family vans** (including 3 AM arrivals) plus Uber & InDrive are available.',
        '• **Pickup Window:** Morning boat/diving pickups typically run between **7:30–8:30 AM**, with exact confirmation sent the evening before.',
    ].join('\n');
}

function buildBookingHelpReply(query, lang) {
    if (lang === 'ar') {
        return 'خطوات الحجز الفوري والدعم في **Hurghada Go** 🛡️✅:\n\n1️⃣ افتح صفحة أي فندق أو مطعم أو شاطئ أو رحلة.\n2️⃣ اختار **التاريخ** و**عدد الأفراد** (يُحسب الإجمالي تلقائياً بدون رسوم خفية).\n3️⃣ اضغط **«تأكيد الحجز الفوري»** وتابع كل حجوزاتك من صفحة **«حجوزاتي»**.\n• **طرق الدفع:** InstaPay، فودافون كاش، Visa/MasterCard، أو كاش عند الوصول.\n• **الدعم والكونسيرج 24/7:** `bookings@hurghadago.com` — وتقدر كمان تقولي هنا «عايز أحجز [اسم المكان] لـ [عدد] أفراد» وهجهزلك الحسبة والبطاقة فوراً!';
    }
    return 'How Instant Booking Works on **Hurghada Go** 🛡️✅:\n\n1️⃣ Open any verified hotel, chalet, restaurant, beach, or excursion page.\n2️⃣ Choose your **date** and **guest count** (total price updates transparently with zero hidden fees).\n3️⃣ Tap **"Reserve Now"** and track every reservation anytime in **My Bookings**.\n• **Payment:** Visa/MasterCard, InstaPay, Vodafone Cash, or Cash on Arrival.\n• **24/7 Concierge Support:** `bookings@hurghadago.com` — or simply tell me right here *"Book [venue] for [guests] guests"* for an instant live quote!';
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

        if (currentNlu.intent === 'booking_create') {
            const bookReply = buildDirectBookingReply(currentNlu, query, catalog, replyLang);
            return {
                ...bookReply,
                mlInsights: {
                    intent: 'booking_create',
                    detectedVibes: currentNlu.detectedVibes,
                    excludedVibes: currentNlu.excludedVibes,
                    adultsOnly: currentNlu.adultsOnly,
                    guests: currentNlu.guests,
                    days: currentNlu.days,
                    children: currentNlu.children,
                    bookingDate: currentNlu.bookingDate,
                    mealBoard: currentNlu.mealBoard,
                    isDayUse: currentNlu.isDayUse,
                    latencyMs: currentNlu.latencyMs,
                },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'booking_modify_cancel') {
            return {
                message: buildModifyCancelReply(query, replyLang),
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'booking_modify_cancel', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'booking_payment') {
            return {
                message: buildPaymentDepositReply(query, replyLang),
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'booking_payment', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'booking_policies') {
            const polReply = buildPoliciesCheckinReply(query, currentNlu, catalog, replyLang);
            return {
                message: polReply.message,
                places: polReply.places,
                budgetInfo: null,
                mlInsights: { intent: 'booking_policies', detectedVibes: [], excludedVibes: [], isDayUse: currentNlu.isDayUse, latencyMs: currentNlu.latencyMs },
                source: 'custom-ml-v2',
            };
        }

        if (currentNlu.intent === 'booking_logistics') {
            return {
                message: buildLogisticsPickupReply(query, replyLang),
                places: [],
                budgetInfo: null,
                mlInsights: { intent: 'booking_logistics', detectedVibes: [], excludedVibes: [], latencyMs: currentNlu.latencyMs },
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
