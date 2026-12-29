/**
 * Official Hurghada Go 10-Vibe Taxonomy
 * Single source of truth shared between:
 *  - From-scratch ML training pipeline (ml/src/*)
 *  - Live browser ML inference engine (src/services/ai/mlEngine.js)
 *  - Explore, Place Details, Hara AI, Admin UI, and Security validation
 */

export const OFFICIAL_VIBES = [
    {
        id: 'quiet',
        labelAr: 'هادي ومريح',
        labelEn: 'Quiet & Relaxing',
        shortAr: 'هادي',
        shortEn: 'Quiet',
        hex: '#0D9488',
        bgClass: 'bg-teal-50',
        textClass: 'text-teal-700',
        borderClass: 'border-teal-200',
        activeBgClass: 'bg-teal-600 text-white border-teal-600',
    },
    {
        id: 'romantic',
        labelAr: 'رومانسي',
        labelEn: 'Romantic',
        shortAr: 'رومانسي',
        shortEn: 'Romantic',
        hex: '#E11D48',
        bgClass: 'bg-rose-50',
        textClass: 'text-rose-700',
        borderClass: 'border-rose-200',
        activeBgClass: 'bg-rose-600 text-white border-rose-600',
    },
    {
        id: 'family',
        labelAr: 'عائلي',
        labelEn: 'Family-Friendly',
        shortAr: 'عائلي',
        shortEn: 'Family',
        hex: '#D97706',
        bgClass: 'bg-amber-50',
        textClass: 'text-amber-800',
        borderClass: 'border-amber-200',
        activeBgClass: 'bg-amber-500 text-white border-amber-500',
    },
    {
        id: 'party',
        labelAr: 'سهر وحفلات',
        labelEn: 'Party & Nightlife',
        shortAr: 'سهر وحفلات',
        shortEn: 'Party',
        hex: '#9333EA',
        bgClass: 'bg-purple-50',
        textClass: 'text-purple-700',
        borderClass: 'border-purple-200',
        activeBgClass: 'bg-purple-600 text-white border-purple-600',
    },
    {
        id: 'luxury',
        labelAr: 'فخامة ورفاهية',
        labelEn: 'Luxury',
        shortAr: 'فخامة',
        shortEn: 'Luxury',
        hex: '#B45309',
        bgClass: 'bg-yellow-50',
        textClass: 'text-yellow-800',
        borderClass: 'border-yellow-300',
        activeBgClass: 'bg-yellow-600 text-white border-yellow-600',
    },
    {
        id: 'budget',
        labelAr: 'اقتصادي',
        labelEn: 'Budget-Friendly',
        shortAr: 'اقتصادي',
        shortEn: 'Budget',
        hex: '#16A34A',
        bgClass: 'bg-emerald-50',
        textClass: 'text-emerald-700',
        borderClass: 'border-emerald-200',
        activeBgClass: 'bg-emerald-600 text-white border-emerald-600',
    },
    {
        id: 'beachfront',
        labelAr: 'على البحر',
        labelEn: 'Beachfront',
        shortAr: 'على البحر',
        shortEn: 'Beachfront',
        hex: '#0284C7',
        bgClass: 'bg-sky-50',
        textClass: 'text-sky-700',
        borderClass: 'border-sky-200',
        activeBgClass: 'bg-sky-600 text-white border-sky-600',
    },
    {
        id: 'adventure',
        labelAr: 'مغامرة وأنشطة',
        labelEn: 'Adventure',
        shortAr: 'مغامرة',
        shortEn: 'Adventure',
        hex: '#EA580C',
        bgClass: 'bg-orange-50',
        textClass: 'text-orange-700',
        borderClass: 'border-orange-200',
        activeBgClass: 'bg-orange-600 text-white border-orange-600',
    },
    {
        id: 'seafood',
        labelAr: 'سي فود',
        labelEn: 'Seafood',
        shortAr: 'سي فود',
        shortEn: 'Seafood',
        hex: '#2563EB',
        bgClass: 'bg-blue-50',
        textClass: 'text-blue-700',
        borderClass: 'border-blue-200',
        activeBgClass: 'bg-blue-600 text-white border-blue-600',
    },
    {
        id: 'instagrammable',
        labelAr: 'للتصوير وإطلالة',
        labelEn: 'Instagrammable',
        shortAr: 'للتصوير',
        shortEn: 'Photo Spot',
        hex: '#DB2777',
        bgClass: 'bg-pink-50',
        textClass: 'text-pink-700',
        borderClass: 'border-pink-200',
        activeBgClass: 'bg-pink-600 text-white border-pink-600',
    },
];

export const OFFICIAL_VIBE_IDS = OFFICIAL_VIBES.map((v) => v.id);

export const OFFICIAL_VIBE_SET = new Set(OFFICIAL_VIBE_IDS);

export const VIBES_MAP = Object.assign(Object.create(null), Object.fromEntries(OFFICIAL_VIBES.map((v) => [v.id, v])));

export function getVibeMeta(vibeId) {
    const id = String(vibeId || '').toLowerCase();
    return OFFICIAL_VIBE_SET.has(id) ? VIBES_MAP[id] : null;
}

export function getVibeLabel(vibeId, lang = 'ar', short = false) {
    const meta = getVibeMeta(vibeId);
    if (!meta) return String(vibeId || '');
    if (lang === 'en') return short ? meta.shortEn : meta.labelEn;
    return short ? meta.shortAr : meta.labelAr;
}

export function sanitizeVibes(vibes, maxCount = 5) {
    if (!Array.isArray(vibes)) return [];
    const seen = new Set();
    const clean = [];
    for (const raw of vibes) {
        const id = String(raw || '').trim().toLowerCase();
        if (OFFICIAL_VIBE_SET.has(id) && !seen.has(id)) {
            seen.add(id);
            clean.push(id);
            if (clean.length >= maxCount) break;
        }
    }
    return clean;
}

export const PRICE_TIERS = [
    { id: 'all', labelAr: 'كل الأسعار', labelEn: 'All Prices', min: 0, max: Infinity },
    { id: 'budget', labelAr: 'اقتصادي (أقل من 600 ج)', labelEn: 'Budget (< 600 EGP)', min: 0, max: 599 },
    { id: 'mid', labelAr: 'متوسط (600 - 1,800 ج)', labelEn: 'Mid (600 - 1,800 EGP)', min: 600, max: 1800 },
    { id: 'premium', labelAr: 'مميز (1,800 - 5,000 ج)', labelEn: 'Premium (1,800 - 5,000 EGP)', min: 1801, max: 5000 },
    { id: 'luxury', labelAr: 'فاخر (+5,000 ج)', labelEn: 'Luxury (5,000+ EGP)', min: 5001, max: Infinity },
];
