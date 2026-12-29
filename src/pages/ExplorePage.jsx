import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Star, MapPin, Heart, ArrowRight, Sparkles, SlidersHorizontal, Wallet } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTripPlan } from '../context/TripPlanContext';
import { useSiteData } from '../context/SiteDataContext';
import { OFFICIAL_VIBES, PRICE_TIERS, sanitizeVibes, getVibeLabel } from '../config/vibesConfig.js';
import {
  estimatePlacePrice,
  recommendPlaces,
  resolvePlaceVibes,
} from '../services/ai/mlEngine.js';
import VibeBadges from '../components/common/VibeBadges.jsx';
import PriceValueBadge from '../components/common/PriceValueBadge.jsx';

export default function ExplorePage() {
  const { lang, isRtl } = useLanguage();
  const { isFavorite, toggleFavorite } = useTripPlan();
  const { places, categories: liveCategories } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('cat') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const searchDestination = searchParams.get('dest') || '';
  const activePriceTier = searchParams.get('price') || 'all';
  const activeSort = searchParams.get('sort') || 'smart';

  const activeVibes = useMemo(() => {
    const raw = searchParams.get('vibes') || '';
    return sanitizeVibes(raw.split(',').filter(Boolean), 5);
  }, [searchParams]);

  const [localQuery, setLocalQuery] = useState(searchQuery);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const categories = useMemo(
    () => [
      { id: 'all', nameEn: 'All Categories', nameAr: 'جميع التصنيفات' },
      ...liveCategories.map((c) => ({ id: c.slug, nameEn: c.nameEn, nameAr: c.nameAr })),
    ],
    [liveCategories]
  );

  // Enrich catalog with resolved vibes + ML Fair Price evaluation once per catalog update
  const enrichedPlaces = useMemo(
    () =>
      places.map((place) => {
        const vibes = resolvePlaceVibes(place);
        const priceEvaluation = estimatePlacePrice({ ...place, vibes });
        return { ...place, vibes, priceEvaluation };
      }),
    [places]
  );

  // Run Custom ML RankNet scoring whenever query or vibes are active in Smart mode
  const mlScoreMap = useMemo(() => {
    if (!localQuery.trim() && activeVibes.length === 0) return null;
    const mlRes = recommendPlaces({
      query: localQuery.trim(),
      category: activeCategory !== 'all' ? activeCategory : null,
      vibes: activeVibes,
      area: searchDestination || null,
      catalog: enrichedPlaces,
      topK: enrichedPlaces.length,
    });
    const map = new Map();
    for (const item of mlRes.results) {
      map.set(item.id, { matchScore: item.matchScore, rawRankScore: item.rawRankScore });
    }
    return {
      map,
      detectedVibes: mlRes.detectedVibes,
      excludedVibes: mlRes.excludedVibes || [],
      adultsOnly: Boolean(mlRes.adultsOnly),
      latencyMs: mlRes.latencyMs,
    };
  }, [localQuery, activeCategory, activeVibes, searchDestination, enrichedPlaces]);

  const filteredPlaces = useMemo(() => {
    const qLower = localQuery.toLowerCase().trim();
    const destLower = searchDestination.toLowerCase().trim();
    const tierObj = PRICE_TIERS.find((t) => t.id === activePriceTier) || PRICE_TIERS[0];

    const list = enrichedPlaces.filter((place) => {
      const cat = String(place.category || '').toLowerCase();
      const targetCat = activeCategory.toLowerCase();
      const matchCat =
        targetCat === 'all' ||
        cat === targetCat ||
        (targetCat === 'hotels' && cat === 'chalets') ||
        (targetCat === 'activities' && ['diving', 'safari', 'islands'].includes(cat)) ||
        (targetCat === 'restaurants' && cat === 'nightlife');

      // Price tier filter
      const pVal = Number(place.priceValue) || 0;
      const matchPrice =
        activePriceTier === 'all' || (pVal >= tierObj.min && pVal <= tierObj.max);

      // Multi-select vibes filter (match all selected vibes)
      const matchVibes =
        activeVibes.length === 0 ||
        activeVibes.every((v) => place.vibes.includes(v));

      const matchDest =
        !destLower ||
        String(place.location || '').toLowerCase().includes(destLower) ||
        String(place.locationAr || '').includes(searchDestination) ||
        String(place.area || '').toLowerCase().includes(destLower) ||
        String(place.areaAr || '').includes(searchDestination);

      // Smart NLP query match: strictly honor hard exclusions (e.g. "خالي من الاطفال"!)
      let matchQuery = true;
      if (qLower) {
        const hasExclusions = (mlScoreMap?.excludedVibes?.length || 0) > 0 || mlScoreMap?.adultsOnly;
        if (hasExclusions) {
          // Only keep places that survived the Hard Exclusion engine in mlEngine
          matchQuery = Boolean(mlScoreMap?.map?.has(place.id));
        } else {
          const directHit =
            String(place.name || '').toLowerCase().includes(qLower) ||
            String(place.nameAr || '').includes(localQuery) ||
            String(place.description || '').toLowerCase().includes(qLower) ||
            String(place.descriptionAr || '').includes(localQuery) ||
            String(place.area || '').toLowerCase().includes(qLower) ||
            String(place.areaAr || '').includes(localQuery) ||
            String(place.subCategory || '').toLowerCase().includes(qLower) ||
            place.vibes.some((v) => v.includes(qLower)) ||
            (place.tags && place.tags.some((t) => String(t).toLowerCase().includes(qLower)));

          const mlHit = mlScoreMap?.map?.get(place.id)?.matchScore >= 68;
          matchQuery = directHit || mlHit;
        }
      }

      return matchCat && matchPrice && matchVibes && matchDest && matchQuery;
    });

    // Attach ML match scores if available
    const withScores = list.map((place) => ({
      ...place,
      matchScore: mlScoreMap?.map?.get(place.id)?.matchScore || null,
      rawRankScore: mlScoreMap?.map?.get(place.id)?.rawRankScore || 0,
    }));

    // Sort results
    return withScores.sort((a, b) => {
      if (activeSort === 'rating') return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (activeSort === 'value') return (b.priceEvaluation?.valueScore || 0) - (a.priceEvaluation?.valueScore || 0);
      if (activeSort === 'price_asc') return (Number(a.priceValue) || 0) - (Number(b.priceValue) || 0);
      if (activeSort === 'price_desc') return (Number(b.priceValue) || 0) - (Number(a.priceValue) || 0);
      // Smart AI RankNet sort
      if (mlScoreMap) {
        return b.rawRankScore - a.rawRankScore || (Number(b.rating) || 0) - (Number(a.rating) || 0);
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (Number(b.rating) || 0) - (Number(a.rating) || 0);
    });
  }, [enrichedPlaces, activeCategory, activePriceTier, activeVibes, localQuery, searchDestination, activeSort, mlScoreMap]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const toggleVibe = (vibeId) => {
    const exists = activeVibes.includes(vibeId);
    const nextVibes = exists
      ? activeVibes.filter((v) => v !== vibeId)
      : [...activeVibes, vibeId].slice(0, 5);
    updateParam('vibes', nextVibes.join(','));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('q', localQuery.trim());
  };

  const hasActiveFilters =
    searchDestination ||
    activeCategory !== 'all' ||
    activePriceTier !== 'all' ||
    activeVibes.length > 0 ||
    searchQuery;

  return (
    <div className="w-full min-h-screen py-6 sm:py-10 px-3.5 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div className="space-y-2 sm:space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-teal-600" />
          <span>
            {lang === 'ar'
              ? 'مدعوم بمحرك الذكاء الاصطناعي لتصنيف الأجواء وتقدير السعر العادل'
              : 'Powered by Custom ML Vibe Classifier & Fair Price Estimator'}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#032733] tracking-tight">
          {lang === 'ar' ? 'استكشف معالم وتجارب الغردقة' : 'Explore Hurghada & Red Sea'}
        </h1>
        <p className="text-[#5d737a] text-xs sm:text-base lg:text-lg">
          {lang === 'ar'
            ? 'صفّي الأماكن حسب الأجواء (هادي، رومانسي، عائلي، سي فود، مغامرة...) أو الميزانية، وشاهد تقييم القيمة مقابل السعر.'
            : 'Filter venues by vibe, price tier, or natural search, with live AI value-for-money scoring.'}
        </p>
      </div>

      {/* Filter & Smart Search Bar */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute start-3.5 sm:start-4" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث بالاسم أو اكتب طلبك بحرية (مثال: مطعم سي فود على البحر اقتصادي، فندق رومانسي هادي)...'
                : 'Search by name or describe your vibe (e.g. quiet romantic luxury resort, budget seafood)...'
            }
            className="w-full bg-[#FAF8F5] text-[#032733] text-xs sm:text-sm rounded-xl sm:rounded-2xl py-3 ps-10 pe-24 sm:py-3.5 sm:ps-12 sm:pe-28 focus:outline-none focus:ring-2 focus:ring-[#f0644b]/30 font-medium"
          />
          <button
            type="submit"
            className="absolute end-1.5 sm:end-2 px-3.5 py-1.5 sm:px-5 sm:py-2 bg-[#032733] hover:bg-[#f0644b] text-white text-xs font-bold rounded-lg sm:rounded-xl transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'بحث ذكي' : 'Smart Search'}
          </button>
        </form>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none snap-x">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('cat', cat.id)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer snap-start ${
                  active
                    ? 'bg-[#032733] text-white shadow-xs'
                    : 'bg-[#f5efe5] text-[#07384a] hover:bg-slate-200/80'
                }`}
              >
                {lang === 'ar' ? cat.nameAr : cat.nameEn}
              </button>
            );
          })}
        </div>

        {/* 10 Official Vibes Filter Chips */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[#032733] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#f0644b]" />
              <span>{lang === 'ar' ? 'تصفية حسب الأجواء (Vibes):' : 'Filter by Vibes:'}</span>
            </span>
            {activeVibes.length > 0 && (
              <button
                type="button"
                onClick={() => updateParam('vibes', '')}
                className="text-[11px] font-bold text-rose-500 hover:underline cursor-pointer"
              >
                {lang === 'ar' ? 'مسح الأجواء' : 'Clear vibes'}
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {OFFICIAL_VIBES.map((v) => {
              const selected = activeVibes.includes(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => toggleVibe(v.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    selected
                      ? v.activeBgClass + ' shadow-xs scale-[1.02]'
                      : `${v.bgClass} ${v.textClass} ${v.borderClass} hover:opacity-90`
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: selected ? '#ffffff' : v.hex }}
                  />
                  <span>{lang === 'ar' ? v.shortAr : v.shortEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Tier & Sort Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-teal-600 shrink-0 me-1" />
            {PRICE_TIERS.map((tier) => {
              const active = activePriceTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => updateParam('price', tier.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#f0644b] text-white border-[#f0644b] shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'ar' ? tier.labelAr : tier.labelEn}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label={lang === 'ar' ? 'ترتيب النتائج' : 'Sort places'}
              className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#032733] focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/30 cursor-pointer"
            >
              <option value="smart">{lang === 'ar' ? 'الترتيب الذكي (AI RankNet)' : 'Smart AI Match (RankNet)'}</option>
              <option value="value">{lang === 'ar' ? 'أفضل قيمة مقابل السعر (AI)' : 'Best Value for Money (AI)'}</option>
              <option value="rating">{lang === 'ar' ? 'الأعلى تقييماً' : 'Highest Rated'}</option>
              <option value="price_asc">{lang === 'ar' ? 'السعر: الأقل للأعلى' : 'Price: Low to High'}</option>
              <option value="price_desc">{lang === 'ar' ? 'السعر: الأعلى للأقل' : 'Price: High to Low'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live ML Detected Vibes & Exclusions Notice when free-text searching */}
      {mlScoreMap && localQuery.trim() && (mlScoreMap.detectedVibes.length > 0 || mlScoreMap.excludedVibes.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-50/90 border border-teal-200 text-xs font-bold text-teal-900">
          <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
          <span>
            {lang === 'ar'
              ? `فهم البحث عبر Custom ML v2.0 (${mlScoreMap.latencyMs}ms):`
              : `Custom ML v2.0 Query Analysis (${mlScoreMap.latencyMs}ms):`}
          </span>
          {mlScoreMap.detectedVibes.length > 0 && (
            <VibeBadges vibes={mlScoreMap.detectedVibes} lang={lang} max={5} size="sm" showOverflow={false} />
          )}
          {mlScoreMap.excludedVibes.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold">
              🚫 {lang === 'ar' ? 'تم استبعاد: ' : 'Excluded: '}
              {mlScoreMap.excludedVibes.map((v) => getVibeLabel(v, lang, true)).join(lang === 'ar' ? '، ' : ', ')}
              {mlScoreMap.adultsOnly ? (lang === 'ar' ? ' (خالي من الأطفال)' : ' (Adults-Only)') : ''}
            </span>
          )}
        </div>
      )}

      {/* Active Filter Indicators & Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#5d737a]">
        <span>
          {lang === 'ar'
            ? `تم العثور على ${filteredPlaces.length} مكان`
            : `Showing ${filteredPlaces.length} places`}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setLocalQuery('');
              setSearchParams({});
            }}
            className="text-rose-500 hover:underline font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'إعادة ضبط كل الفلاتر' : 'Reset all filters'}
          </button>
        )}
      </div>

      {/* Places Grid */}
      {filteredPlaces.length === 0 ? (
        <div className="py-20 text-center space-y-4 bg-white rounded-3xl border border-slate-200/80 p-8">
          <p className="text-[#032733] text-lg font-bold">
            {lang === 'ar' ? 'لم يتم العثور على نتائج مطابقة' : 'No places found matching your criteria.'}
          </p>
          <p className="text-[#5d737a] text-sm">
            {lang === 'ar'
              ? 'جرّب تقليل الأجواء المختارة أو توسيع نطاق السعر لعرض خيارات أكثر.'
              : 'Try selecting fewer vibes or broadening your price range.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLocalQuery('');
              setSearchParams({});
            }}
            className="px-6 py-2.5 bg-[#f0644b] text-white rounded-full text-xs font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'عرض كل الأماكن' : 'View all places'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          {filteredPlaces.map((place) => {
            const favorited = isFavorite(place.id);
            return (
              <div
                key={place.id}
                className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs border border-slate-200/70 flex flex-col group hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Media */}
                <div className="relative h-48 sm:h-60 overflow-hidden bg-slate-100">
                  <img
                    src={place.image}
                    alt={place.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />

                  {place.matchScore && (
                    <div className="absolute top-3.5 start-3.5 px-2.5 py-1 rounded-full bg-[#032733]/90 backdrop-blur-sm text-amber-300 text-[11px] font-black shadow-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>
                        {lang === 'ar' ? `تطابق ${place.matchScore}%` : `${place.matchScore}% Match`}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleFavorite(place.id)}
                    className={`absolute top-3.5 end-3.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-md ${
                      favorited
                        ? 'bg-[#f0644b] text-white'
                        : 'bg-white/90 text-slate-700 hover:text-[#f0644b]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${favorited ? 'fill-white' : ''}`} />
                  </button>

                  {place.priceEvaluation && (
                    <div className="absolute bottom-3 start-3">
                      <PriceValueBadge evaluation={place.priceEvaluation} lang={lang} />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-4 sm:p-6 flex flex-col flex-1 justify-between gap-3 sm:gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-[#ddf4f1] text-[#07384a] text-xs font-bold px-3 py-1 rounded-full truncate max-w-[65%]">
                        {lang === 'ar' ? place.tagAr : place.tagEn}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-[#032733] font-bold shrink-0">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span>{place.rating}</span>
                        <span className="text-[#5d737a] font-normal">({place.reviewsCount})</span>
                      </div>
                    </div>

                    <Link to={`/place/${place.id}`}>
                      <h3 className="text-[#032733] text-lg sm:text-xl font-extrabold hover:text-[#f0644b] transition-colors leading-tight">
                        {lang === 'ar' ? place.nameAr : place.name}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-1.5 text-xs text-[#5d737a]">
                      <MapPin className="w-4 h-4 text-[#29b8b2] shrink-0" />
                      <span className="truncate">{lang === 'ar' ? place.locationAr : place.location}</span>
                    </div>

                    <VibeBadges vibes={place.vibes} lang={lang} max={3} size="xs" />

                    <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                      {lang === 'ar' ? place.descriptionAr : place.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[#07384a] font-extrabold text-sm truncate">
                      {lang === 'ar' ? place.priceAr : place.priceEn}
                    </span>
                    <Link
                      to={`/place/${place.id}`}
                      className="px-4 py-2 rounded-full bg-[#f5efe5] hover:bg-[#f0644b] text-[#032733] hover:text-white font-bold text-xs flex items-center gap-1 transition-colors shrink-0"
                    >
                      <span>{lang === 'ar' ? 'التفاصيل والحجز' : 'Details & Book'}</span>
                      <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
