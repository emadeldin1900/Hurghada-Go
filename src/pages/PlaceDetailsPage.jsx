import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  MapPin,
  Heart,
  CalendarDays,
  Users,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Phone,
  Clock,
  Mail,
  HelpCircle,
  ExternalLink,
  Sparkles,
  BrainCircuit,
  MessageSquarePlus,
  Send,
  Layers,
  AlertTriangle,
  MinusCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTripPlan } from '../context/TripPlanContext';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { bookingsService } from '../services/firebase/placesService';
import { contentService } from '../services/firebase/contentService';
import SupportModal from '../components/common/SupportModal';
import VibeBadges from '../components/common/VibeBadges';
import PriceValueBadge from '../components/common/PriceValueBadge';
import { OFFICIAL_VIBES } from '../config/vibesConfig';
import {
  analyzeReview,
  aggregateReviewsInsights,
  estimatePlacePrice,
  getPlaceCluster,
  getSimilarPlaces,
  resolvePlaceVibes,
} from '../services/ai/mlEngine';
import {
  getTodayIsoDate,
  validateBookingInput,
  validateReviewInput,
  reviewRateLimiter,
} from '../utils/security';

export default function PlaceDetailsPage() {
  const { id } = useParams();
  const { lang, isRtl } = useLanguage();
  const { isFavorite, toggleFavorite } = useTripPlan();
  const { user } = useAuth();
  const { places, settings } = useSiteData();

  const place = places.find((p) => p.id === id) || null;
  const contact = settings?.contact || {};

  const [selectedImage, setSelectedImage] = useState({ placeId: place?.id, url: place?.image || '' });
  const [checkIn, setCheckIn] = useState('');
  const [guests, setGuests] = useState(2);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  // Visitor Reviews & Live AI Analysis State
  const [placeReviews, setPlaceReviews] = useState([]);
  const [reviewsLoadedForId, setReviewsLoadedForId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewVibes, setReviewVibes] = useState([]);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const reviewsLoading = Boolean(place?.id && reviewsLoadedForId !== place.id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    let active = true;
    if (!place?.id) return undefined;
    contentService
      .getPlaceReviews(place.id)
      .then((list) => {
        if (active) {
          setPlaceReviews(list);
          setReviewsLoadedForId(place.id);
        }
      })
      .catch(() => {
        if (active) setReviewsLoadedForId(place.id);
      });
    return () => {
      active = false;
    };
  }, [place?.id]);

  const placeVibes = useMemo(() => (place ? resolvePlaceVibes(place) : []), [place]);
  const priceEval = useMemo(() => (place ? estimatePlacePrice({ ...place, vibes: placeVibes }) : null), [place, placeVibes]);
  const vibeCluster = useMemo(() => (place ? getPlaceCluster({ ...place, vibes: placeVibes }) : null), [place, placeVibes]);
  const similarPlaces = useMemo(() => (place ? getSimilarPlaces(place.id, places, 4) : []), [place, places]);
  const reviewsInsights = useMemo(() => aggregateReviewsInsights(placeReviews), [placeReviews]);
  const liveDraftAnalysis = useMemo(() => {
    if (reviewText.trim().length < 6) return null;
    return analyzeReview(reviewText);
  }, [reviewText]);

  if (!place) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#032733]">
          {lang === 'ar' ? 'المكان غير موجود' : 'Place not found'}
        </h1>
        <p className="text-sm text-[#5d737a]">
          {lang === 'ar'
            ? 'قد يكون تم حذف هذا المكان أو تغيير الرابط.'
            : 'This destination may have been removed or its link changed.'}
        </p>
        <Link
          to="/explore"
          className="px-6 py-2.5 rounded-full bg-[#f0644b] text-white text-xs font-bold"
        >
          {lang === 'ar' ? 'تصفح كل الأماكن' : 'Browse all places'}
        </Link>
      </div>
    );
  }

  const activeImage = selectedImage.placeId === place.id ? selectedImage.url : (place.image || '');
  const minDate = getTodayIsoDate();
  const favorited = isFavorite(place.id);
  const bookingsEmail = contact.bookingsEmail || 'bookings@hurghadago.com';
  const supportEmail = contact.supportEmail || 'support@hurghadago.com';

  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingError('');

    const check = validateBookingInput({
      date: checkIn,
      guests,
      priceValue: place.priceValue,
    });

    if (!check.valid) {
      if (check.reason === 'past-date') {
        setBookingError(lang === 'ar' ? 'لا يمكن اختيار تاريخ في الماضي.' : 'Please choose today or a future date.');
      } else {
        setBookingError(lang === 'ar' ? 'يرجى التحقق من التاريخ وعدد الأفراد.' : 'Please verify the selected date and guest count.');
      }
      return;
    }

    setBookingLoading(true);
    try {
      await bookingsService.createBooking(
        {
          placeId: place.id,
          placeName: place.name,
          placeNameAr: place.nameAr,
          customerName: user?.displayName || '',
          customerEmail: user?.email || '',
          customerPhone: user?.phoneNumber || '',
          date: check.sanitized.date,
          guests: check.sanitized.guests,
          totalPrice: check.sanitized.totalPrice,
          currency: place.currency || 'EGP',
          userId: user?.uid || 'guest',
        },
        place
      );
      setBookingSuccess(true);
    } catch (err) {
      setBookingError(err.message || (lang === 'ar' ? 'تعذر إتمام الحجز حالياً.' : 'Unable to complete booking right now.'));
    } finally {
      setBookingLoading(false);
    }
  };

  const cleanPhone = place.phone ? place.phone.replace(/[^0-9+]/g, '') : '+20653400000';

  const toggleDraftVibe = (vibeId) => {
    setReviewVibes((prev) => {
      if (prev.includes(vibeId)) return prev.filter((v) => v !== vibeId);
      if (prev.length >= 3) return prev;
      return [...prev, vibeId];
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    const rate = reviewRateLimiter.check();
    if (!rate.allowed) {
      setReviewError(
        lang === 'ar'
          ? 'لقد أرسلت عدة تقييمات سريعاً. يرجى الانتظار دقيقة قبل المحاولة مرة أخرى.'
          : 'Too many reviews submitted recently. Please wait a moment and try again.'
      );
      return;
    }

    const validation = validateReviewInput({
      rating: reviewRating,
      text: reviewText,
      vibes: reviewVibes,
      author: user?.displayName || reviewAuthor,
    });

    if (!validation.valid) {
      if (validation.reason === 'too-short') {
        setReviewError(lang === 'ar' ? 'يرجى كتابة تقييم لا يقل عن 10 أحرف.' : 'Please write at least 10 characters.');
      } else if (validation.reason === 'spam-detected') {
        setReviewError(lang === 'ar' ? 'تم رفض النص لاحتوائه على نمط غير صالح.' : 'Text rejected due to spam pattern.');
      } else {
        setReviewError(lang === 'ar' ? 'يرجى التحقق من التقييم والنص المدخل.' : 'Please verify your rating and text.');
      }
      return;
    }

    setReviewSubmitting(true);
    try {
      const saved = await contentService.submitPlaceReview({
        placeId: place.id,
        placeName: place.name,
        placeNameAr: place.nameAr,
        author: validation.sanitized.author,
        origin: user?.email ? 'Verified Member' : (lang === 'ar' ? 'زائر الغردقة' : 'Hurghada Visitor'),
        rating: validation.sanitized.rating,
        text: validation.sanitized.text,
        vibes: validation.sanitized.vibes,
        userId: user?.uid || 'guest',
      });

      setPlaceReviews((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
      setReviewText('');
      setReviewVibes([]);
      setReviewRating(5);
      setReviewSuccess(
        lang === 'ar'
          ? `تم نشر تقييمك بنجاح وتحليله عبر نموذج الذكاء الاصطناعي (${saved.mlAnalysis.sentiment === 'positive' ? 'إيجابي' : saved.mlAnalysis.sentiment === 'negative' ? 'سلبي' : 'محايد'}).`
          : `Review published and analyzed by Custom ML (${saved.mlAnalysis.sentiment}).`
      );
    } catch (err) {
      setReviewError(err?.message || (lang === 'ar' ? 'تعذر إرسال التقييم حالياً.' : 'Unable to submit review right now.'));
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen py-5 sm:py-8 px-3.5 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#07384a] hover:text-[#f0644b] transition-colors"
        >
          <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          <span>{lang === 'ar' ? 'العودة إلى الاستكشاف' : 'Back to explore'}</span>
        </Link>

        {/* Quick Concierge Support Button */}
        <button
          type="button"
          onClick={() => setSupportModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-bold transition-all border border-cyan-200 cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-cyan-600" />
          <span>{lang === 'ar' ? 'مساعدة الحجز والاستفسارات' : 'Booking Inquiries'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-8 space-y-6 sm:space-y-8">
          
          {/* Main Media Gallery Section */}
          <div className="space-y-3">
            <div className="relative h-64 sm:h-[420px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg bg-slate-100">
              <img
                src={activeImage || place.image}
                alt={place.name}
                className="w-full h-full object-cover transition-all duration-500"
              />
              <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(place.id)}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-transform active:scale-90 shadow-md ${
                    favorited ? 'bg-[#f0644b] text-white' : 'bg-white/90 text-slate-700 hover:text-[#f0644b]'
                  }`}
                  title="Favorite"
                >
                  <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${favorited ? 'fill-white' : ''}`} />
                </button>
              </div>

              <div className="absolute bottom-3.5 start-3.5 sm:bottom-4 sm:start-4 bg-[#032733]/85 backdrop-blur-md text-white text-[11px] sm:text-xs font-bold px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border border-white/20 shadow-md flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#29b8b2]" />
                <span>{lang === 'ar' ? place.tagAr : place.tagEn}</span>
              </div>
            </div>

            {place.images && place.images.length > 1 && (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {place.images.map((imgUrl, idx) => {
                  const isSelected = activeImage === imgUrl;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage({ placeId: place.id, url: imgUrl })}
                      className={`relative h-20 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all cursor-pointer group ${
                        isSelected
                          ? 'border-[#f0644b] ring-2 ring-[#f0644b]/30 scale-[1.02]'
                          : 'border-transparent opacity-75 hover:opacity-100 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${place.name} - photo ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-[#f0644b]/15 pointer-events-none" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Place Title, Rating & Sub-badge */}
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#032733] tracking-tight">
                {lang === 'ar' ? place.nameAr : place.name}
              </h1>
              <div className="flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full text-xs font-extrabold text-amber-900 shadow-2xs">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{place.rating}</span>
                <span className="text-amber-700 font-normal">({place.reviewsCount} {lang === 'ar' ? 'تقييم' : 'reviews'})</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#5d737a]">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#29b8b2] shrink-0" />
                <span>{lang === 'ar' ? place.locationAr : place.location}</span>
              </div>
              <span className="text-slate-300">•</span>
              <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold text-xs">
                {place.subCategory || place.category}
              </span>
              {vibeCluster && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-800 border border-indigo-200 px-2.5 py-0.5 rounded-full font-bold text-xs">
                    <Layers className="w-3 h-3 text-indigo-600" />
                    <span>{lang === 'ar' ? vibeCluster.nameAr : vibeCluster.nameEn}</span>
                  </span>
                </>
              )}
            </div>

            {/* Official Vibes & Fair Price Valuation Strip */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <VibeBadges vibes={placeVibes} lang={lang} max={5} size="sm" short={false} />
              {priceEval && <PriceValueBadge evaluation={priceEval} lang={lang} showExpected />}
            </div>
          </div>

          {/* Overview / Description */}
          <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 space-y-4 shadow-2xs">
            <h3 className="text-xl font-bold text-[#032733]">
              {lang === 'ar' ? 'نبذة عن المكان والتجربة' : 'About this place'}
            </h3>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {lang === 'ar' ? place.descriptionAr : place.description}
            </p>

            {place.tags && place.tags.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {place.tags.map((t, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-[#f5efe5] text-[#07384a] text-xs font-semibold"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-100 text-xs text-[#07384a]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{lang === 'ar' ? 'حجز فوري ومؤكد' : 'Instant confirmation'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{lang === 'ar' ? 'إلغاء مجاني متاح' : 'Free cancellation'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{lang === 'ar' ? 'دعم كونسيرج 24/7' : '24/7 Concierge'}</span>
              </div>
            </div>
          </div>

          {/* Venue Details & Practical Info Card */}
          <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 space-y-4 shadow-2xs">
            <h3 className="text-lg font-bold text-[#032733] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#f0644b]" />
              <span>{lang === 'ar' ? 'معلومات التواصل وساعات العمل' : 'Venue Information & Contact'}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] text-slate-500 font-bold block">
                    {lang === 'ar' ? 'رقم الهاتف المباشر' : 'Direct Phone / WhatsApp'}
                  </span>
                  <a
                    href={`tel:${cleanPhone}`}
                    className="font-mono font-bold text-[#032733] hover:text-[#f0644b] hover:underline"
                  >
                    {place.phone || '+20 65 340 0000'}
                  </a>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] text-slate-500 font-bold block">
                    {lang === 'ar' ? 'مواعيد العمل / تسجيل الوصول' : 'Opening Hours / Check-in'}
                  </span>
                  <span className="font-bold text-[#032733]">
                    {lang === 'ar' ? place.openingHoursAr : place.openingHours}
                  </span>
                </div>
              </div>

              <div className="md:col-span-2 p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] text-slate-500 font-bold block">
                    {lang === 'ar' ? 'العنوان التفصيلي' : 'Address'}
                  </span>
                  <span className="font-medium text-[#032733]">
                    {lang === 'ar' ? place.addressAr : place.address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Visitor Reviews & Live Custom ML Sentiment/Vibe Analysis */}
          <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 space-y-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#032733] flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-[#29b8b2]" />
                  <span>{lang === 'ar' ? 'آراء الزوار وتحليل الأجواء بالذكاء الاصطناعي' : 'Visitor Reviews & Live AI Insights'}</span>
                </h3>
                <p className="text-xs text-[#5d737a] mt-0.5">
                  {lang === 'ar'
                    ? 'يتم تحليل كل تقييم تلقائياً عبر نموذجنا المدرب من الصفر لاكتشاف المشاعر والأجواء الحقيقية.'
                    : 'Every review is analyzed in real time by our custom from-scratch Arabic/English NLP model.'}
                </p>
              </div>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {reviewsInsights.total} {lang === 'ar' ? 'تقييم مُحلَّل' : 'Analyzed Reviews'}
              </span>
            </div>

            {/* Aggregated Sentiment Meter + Top Vibes */}
            {reviewsInsights.total > 0 && (
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-emerald-700">
                    {lang === 'ar' ? `إيجابي ${reviewsInsights.positivePct}%` : `Positive ${reviewsInsights.positivePct}%`}
                  </span>
                  <span className="text-amber-700">
                    {lang === 'ar' ? `محايد ${reviewsInsights.neutralPct}%` : `Neutral ${reviewsInsights.neutralPct}%`}
                  </span>
                  <span className="text-rose-700">
                    {lang === 'ar' ? `سلبي ${reviewsInsights.negativePct}%` : `Negative ${reviewsInsights.negativePct}%`}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden flex">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${reviewsInsights.positivePct}%` }} />
                  <div className="bg-amber-400 h-full transition-all" style={{ width: `${reviewsInsights.neutralPct}%` }} />
                  <div className="bg-rose-500 h-full transition-all" style={{ width: `${reviewsInsights.negativePct}%` }} />
                </div>
                {reviewsInsights.topVibes.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-bold text-slate-500">
                      {lang === 'ar' ? 'أبرز الأجواء من كلام الزوار:' : 'Most mentioned vibes by visitors:'}
                    </span>
                    <VibeBadges vibes={reviewsInsights.topVibes.map((v) => v.id)} lang={lang} max={4} size="xs" />
                  </div>
                )}
              </div>
            )}

            {/* Write a Review Form with Live Real-Time AI Preview */}
            <form onSubmit={handleReviewSubmit} className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-extrabold text-sm text-[#032733] flex items-center gap-2">
                  <MessageSquarePlus className="w-4 h-4 text-[#f0644b]" />
                  <span>{lang === 'ar' ? 'أضف تجربتك وتقييمك' : 'Write a Visitor Review'}</span>
                </h4>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setReviewRating(starVal)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                      title={`${starVal} / 5`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starVal <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {!user && (
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder={lang === 'ar' ? 'اسمك (اختياري)' : 'Your name (optional)'}
                  maxLength={80}
                  className="w-full bg-white text-[#032733] text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/30"
                />
              )}

              <textarea
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'اكتب رأيك بصراحة (مثلاً: المكان هادي ومريح، الأكل والسي فود طازة، أو السعر غالي ومش هادي)...'
                    : 'Share your honest experience (e.g. quiet sunset vibe, fresh seafood, or too noisy/overpriced)...'
                }
                maxLength={1000}
                className="w-full bg-white text-[#032733] text-xs sm:text-sm p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/30"
              />

              {/* Live Custom ML Analysis Preview (<5ms as user types!) */}
              {liveDraftAnalysis && (
                <div className="p-3 rounded-xl bg-white border border-teal-200 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#032733]">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                    <span>{lang === 'ar' ? 'تحليل AI لحظي:' : 'Live ML Preview:'}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold border ${
                      liveDraftAnalysis.sentiment === 'positive'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : liveDraftAnalysis.sentiment === 'negative'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {liveDraftAnalysis.sentiment === 'positive'
                      ? (lang === 'ar' ? 'إيجابي' : 'Positive')
                      : liveDraftAnalysis.sentiment === 'negative'
                      ? (lang === 'ar' ? 'سلبي' : 'Negative')
                      : (lang === 'ar' ? 'محايد' : 'Neutral')}{' '}
                    ({Math.round(liveDraftAnalysis.confidence * 100)}%)
                  </span>
                  {liveDraftAnalysis.detectedVibes.length > 0 && (
                    <VibeBadges vibes={liveDraftAnalysis.detectedVibes} lang={lang} max={4} size="xs" />
                  )}
                  <span className="text-[10px] text-slate-400 ms-auto">{liveDraftAnalysis.latencyMs}ms</span>
                </div>
              )}

              {/* Optional Vibe Tags Selector (up to 3) */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 block">
                  {lang === 'ar'
                    ? `اختر حتى 3 أجواء تناسب المكان (${reviewVibes.length}/3):`
                    : `Tag up to 3 vibes (${reviewVibes.length}/3):`}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {OFFICIAL_VIBES.map((v) => {
                    const selected = reviewVibes.includes(v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => toggleDraftVibe(v.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                          selected
                            ? v.activeBgClass
                            : `${v.bgClass} ${v.textClass} ${v.borderClass} opacity-75 hover:opacity-100`
                        }`}
                      >
                        {lang === 'ar' ? v.shortAr : v.shortEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {reviewError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {reviewError}
                </div>
              )}
              {reviewSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                  {reviewSuccess}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={reviewSubmitting || reviewText.trim().length < 10}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#032733] hover:bg-[#f0644b] text-white text-xs font-extrabold transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <Send className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                  <span>
                    {reviewSubmitting
                      ? (lang === 'ar' ? 'جاري النشر...' : 'Submitting...')
                      : (lang === 'ar' ? 'نشر التقييم' : 'Post Review')}
                  </span>
                </button>
              </div>
            </form>

            {/* Reviews List */}
            {reviewsLoading ? (
              <p className="text-xs text-slate-400 text-center py-4">
                {lang === 'ar' ? 'جاري تحميل آراء الزوار...' : 'Loading visitor reviews...'}
              </p>
            ) : (
              <div className="space-y-3">
                {placeReviews.map((rev) => {
                  const analysis = rev.mlAnalysis || analyzeReview(rev.text || '');
                  return (
                    <div key={rev.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/70 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#032733] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                            {(rev.author || 'H')[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-[#032733]">{rev.author}</p>
                            <p className="text-[10px] text-slate-400">{rev.origin || 'Hurghada'}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[...Array(Math.min(5, Math.max(1, Number(rev.rating) || 5)))].map((_, idx) => (
                              <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              analysis.sentiment === 'positive'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : analysis.sentiment === 'negative'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {analysis.sentiment === 'positive' ? (
                              <CheckCircle2 className="w-2.5 h-2.5" />
                            ) : analysis.sentiment === 'negative' ? (
                              <AlertTriangle className="w-2.5 h-2.5" />
                            ) : (
                              <MinusCircle className="w-2.5 h-2.5" />
                            )}
                            <span>
                              {analysis.sentiment === 'positive'
                                ? (lang === 'ar' ? 'إيجابي' : 'Positive')
                                : analysis.sentiment === 'negative'
                                ? (lang === 'ar' ? 'سلبي' : 'Negative')
                                : (lang === 'ar' ? 'محايد' : 'Neutral')}
                            </span>
                          </span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{rev.text}</p>

                      <VibeBadges
                        vibes={[...(rev.vibes || []), ...(analysis.detectedVibes || [])]}
                        lang={lang}
                        max={4}
                        size="xs"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Similar Places by Vibe (Model 2 Cosine KNN) */}
          {similarPlaces.length > 0 && (
            <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 space-y-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#032733] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#f0644b]" />
                    <span>{lang === 'ar' ? 'أماكن مشابهة بنفس الأجواء (AI Cosine KNN)' : 'Similar Places by Vibe (AI Cosine KNN)'}</span>
                  </h3>
                  <p className="text-xs text-[#5d737a] mt-0.5">
                    {lang === 'ar'
                      ? 'تم اختيارها تلقائياً بناءً على تشابه الأجواء والتصنيف ونطاق السعر.'
                      : 'Automatically matched by vibe vector similarity, category, and price profile.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {similarPlaces.map((sim) => (
                  <Link
                    key={sim.id}
                    to={`/place/${sim.id}`}
                    className="flex gap-3 p-3 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 hover:border-[#f0644b] hover:shadow-md transition-all group"
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-200">
                      <img
                        src={sim.image}
                        alt={lang === 'ar' ? sim.nameAr : sim.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <span className="absolute top-1 start-1 px-1.5 py-0.5 rounded-md bg-[#032733]/90 text-amber-300 text-[10px] font-black">
                        {sim.similarityScore}%
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-extrabold text-sm text-[#032733] group-hover:text-[#f0644b] transition-colors truncate">
                        {lang === 'ar' ? sim.nameAr : sim.name}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="flex items-center gap-0.5 font-bold text-amber-600">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {sim.rating}
                        </span>
                        <span>•</span>
                        <span className="font-bold text-[#07384a] truncate">
                          {lang === 'ar' ? sim.priceAr : sim.priceEn}
                        </span>
                      </div>
                      <VibeBadges vibes={sim.vibes} lang={lang} max={2} size="xs" />
                      <div className="flex items-center justify-between pt-0.5">
                        {sim.priceEvaluation && <PriceValueBadge evaluation={sim.priceEvaluation} lang={lang} compact />}
                        <ArrowRight className={`w-3.5 h-3.5 text-[#f0644b] ${isRtl ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Booking Widget & Direct Concierge Support */}
        <div className="lg:col-span-4 sticky top-24 space-y-5">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 space-y-6">
            
            <div className="flex items-baseline justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xl sm:text-2xl font-extrabold text-[#032733] block">
                  {lang === 'ar' ? place.priceAr : place.priceEn}
                </span>
                <span className="text-[11px] text-[#5d737a]">
                  {lang === 'ar' ? 'متوسط السعر التقريبي شامل الخدمة' : 'Verified average pricing'}
                </span>
              </div>
              <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                {lang === 'ar' ? 'سعر مضمون' : 'Best Guarantee'}
              </span>
            </div>

            {bookingSuccess ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-extrabold text-[#032733] text-base">
                  {lang === 'ar' ? 'تم تأكيد طلب حجزك بنجاح!' : 'Booking Request Confirmed!'}
                </h4>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  {lang === 'ar'
                    ? `تم حفظ حجزك لـ ${place.nameAr} بتاريخ ${checkIn}. أرسلنا إشعاراً لفريق الحجوزات، ويمكنك متابعته عبر ${bookingsEmail}.`
                    : `Your reservation for ${place.name} on ${checkIn} has been recorded. Our team will contact you from ${bookingsEmail}.`}
                </p>
                <button
                  onClick={() => setBookingSuccess(false)}
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'حجز موعد آخر' : 'Book another date'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                {bookingError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {bookingError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#032733] flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-[#f0644b]" />
                    <span>{lang === 'ar' ? 'تاريخ الحجز / الوصول' : 'Date / Check-in'}</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={minDate}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-[#f5efe5] text-[#032733] font-medium text-sm p-3 rounded-xl border-none focus:ring-2 focus:ring-[#f0644b]/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#032733] flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#f0644b]" />
                    <span>{lang === 'ar' ? 'عدد الأفراد' : 'Number of Guests'}</span>
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-[#f5efe5] text-[#032733] font-medium text-sm p-3 rounded-xl border-none focus:ring-2 focus:ring-[#f0644b]/30 cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 15].map((num) => (
                      <option key={num} value={num}>
                        {num} {lang === 'ar' ? 'أفراد' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-4 rounded-full bg-[#f0644b] hover:bg-[#d94a35] text-white font-extrabold text-sm shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
                >
                  {bookingLoading
                    ? (lang === 'ar' ? 'جاري التأكيد...' : 'Confirming...')
                    : (lang === 'ar' ? 'تأكيد الحجز الفوري' : 'Reserve Now')}
                </button>

                <div className="flex flex-col items-center justify-center gap-2 text-xs text-slate-400 text-center pt-2">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{lang === 'ar' ? 'دفع آمن ومعتمد بدون أي رسوم خفية' : 'Secure booking · No hidden fees'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                    <span>{lang === 'ar' ? 'طرق الدفع:' : 'Payment:'}</span>
                    <span className="bg-white/80 px-2 py-0.5 rounded-md border border-slate-200/80 font-bold text-slate-700">Visa / MC</span>
                    <span className="bg-white/80 px-2 py-0.5 rounded-md border border-slate-200/80 font-bold text-slate-900">
                      InstaPay / Cash
                    </span>
                  </div>
                </div>
              </form>
            )}

          </div>

          <div className="bg-[#FAF8F5] rounded-3xl p-5 border border-slate-200/90 space-y-3">
            <div className="flex items-center gap-2.5 text-[#032733]">
              <div className="w-8 h-8 rounded-full bg-[#29b8b2]/20 flex items-center justify-center text-[#07384a]">
                <Mail className="w-4 h-4 text-[#29b8b2]" />
              </div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider">
                {lang === 'ar' ? 'تحتاج مساعدة خاصة في الحجز؟' : 'Need Booking Help?'}
              </h4>
            </div>

            <p className="text-xs text-[#5d737a] leading-relaxed">
              {lang === 'ar'
                ? 'فريق كونسيرج جو غردقة متواجد لتأكيد الحجوزات الكبيرة وترتيبات النقل والمجموعات:'
                : 'Our concierge desk can assist with custom schedules, VIP yacht charters, and group bookings:'}
            </p>

            <div className="space-y-1.5 text-xs font-medium">
              <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                <span className="text-slate-500">{lang === 'ar' ? 'إيميل الحجوزات:' : 'Bookings:'}</span>
                <a href={`mailto:${bookingsEmail}`} className="font-bold text-[#07384a] hover:text-[#f0644b] font-mono">
                  {bookingsEmail}
                </a>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                <span className="text-slate-500">{lang === 'ar' ? 'الدعم العام:' : 'Support:'}</span>
                <a href={`mailto:${supportEmail}`} className="font-bold text-[#07384a] hover:text-[#f0644b] font-mono">
                  {supportEmail}
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSupportModalOpen(true)}
              className="w-full py-2 rounded-xl bg-white hover:bg-slate-100 text-[#032733] border border-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{lang === 'ar' ? 'عرض جميع وسائل الدعم والطوارئ' : 'All Support Channels'}</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </button>
          </div>

        </div>

      </div>

      <SupportModal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
      />

    </div>
  );
}
