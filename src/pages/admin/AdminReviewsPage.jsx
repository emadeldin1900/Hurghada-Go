import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, Star, Sparkles, MessageSquare, BrainCircuit, CheckCircle2, MinusCircle, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { AdminModal, ConfirmModal, FieldInput, FieldTextarea, ImageUploadField } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';
import { aggregateReviewsInsights, getModelMetadata } from '../../services/ai/mlEngine';
import VibeBadges from '../../components/common/VibeBadges';

const EMPTY_REV = {
  id: '',
  author: '',
  origin: '',
  avatar: '',
  rating: 5,
  titleEn: '',
  titleAr: '',
  commentEn: '',
  commentAr: '',
  date: '',
  order: 0,
};

function SentimentChip({ sentiment, confidence, lang }) {
  const pct = Math.round((confidence || 0) * 100);
  if (sentiment === 'positive') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
        <CheckCircle2 className="w-3 h-3" />
        <span>{lang === 'ar' ? `إيجابي (${pct}%)` : `Positive (${pct}%)`}</span>
      </span>
    );
  }
  if (sentiment === 'negative') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
        <AlertTriangle className="w-3 h-3" />
        <span>{lang === 'ar' ? `سلبي (${pct}%)` : `Negative (${pct}%)`}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
      <MinusCircle className="w-3 h-3" />
      <span>{lang === 'ar' ? `محايد (${pct}%)` : `Neutral (${pct}%)`}</span>
    </span>
  );
}

export default function AdminReviewsPage() {
  const { lang } = useLanguage();
  const { reviews, setReviews, places } = useSiteData();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [activeTab, setActiveTab] = useState('place_reviews');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [placeReviews, setPlaceReviews] = useState([]);
  const [loadingPlaceReviews, setLoadingPlaceReviews] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_REV);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteKind, setDeleteKind] = useState('testimonial');
  const [deleting, setDeleting] = useState(false);

  const mlMeta = useMemo(() => getModelMetadata(), []);
  const placesById = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);

  useEffect(() => {
    let active = true;
    contentService
      .getAllPlaceReviews()
      .then((list) => {
        if (active) setPlaceReviews(list);
      })
      .finally(() => {
        if (active) setLoadingPlaceReviews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const placeInsights = useMemo(() => aggregateReviewsInsights(placeReviews), [placeReviews]);

  const filteredPlaceReviews = useMemo(() => {
    if (sentimentFilter === 'all') return placeReviews;
    return placeReviews.filter((r) => (r.mlAnalysis?.sentiment || r.sentiment) === sentimentFilter);
  }, [placeReviews, sentimentFilter]);

  const openCreate = () => {
    setIsNew(true);
    setForm({ ...EMPTY_REV, order: reviews.length });
    setModalOpen(true);
  };

  const openEdit = (rev) => {
    setIsNew(false);
    setForm({ ...EMPTY_REV, ...rev });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await contentService.saveReview(form, { isNew, actor: adminProfile });
      setReviews((prev) => {
        const next = isNew ? [...prev.filter((r) => r.id !== saved.id), saved] : prev.map((r) => (r.id === saved.id ? saved : r));
        return next.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      });
      showToast(lang === 'ar' ? 'تم حفظ التقييم بنجاح.' : 'Review saved.');
      setModalOpen(false);
    } catch (err) {
      showToast(err?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteKind === 'place_review') {
        await contentService.deletePlaceReview(deleteTarget.id, adminProfile);
        setPlaceReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      } else {
        await contentService.deleteReview(deleteTarget.id, adminProfile, deleteTarget.author);
        setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      }
      showToast(lang === 'ar' ? 'تم حذف التقييم.' : 'Review deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733]">
            {lang === 'ar' ? 'التقييمات وتحليل الذكاء الاصطناعي' : 'Reviews & AI Sentiment Analytics'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'إدارة تقييمات الزوار للأماكن مع التحليل الآلي للمشاعر والأجواء + شهادات الصفحة الرئيسية.'
              : 'Monitor ML-analyzed venue reviews (sentiment & 10-vibe tags) and homepage testimonials.'}
          </p>
        </div>
        {activeTab === 'testimonials' && (
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إضافة شهادة للرئيسية' : 'Add Testimonial'}</span>
          </button>
        )}
      </div>

      {/* Custom ML Model Performance Strip */}
      <div className="bg-gradient-to-r from-[#032733] via-[#053242] to-[#07384a] text-white rounded-3xl p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-cyan-300" />
            <h2 className="font-extrabold text-sm sm:text-base">
              {lang === 'ar'
                ? `نموذج Hurghada Go المخصص (Custom ML v${mlMeta.version})`
                : `Hurghada Go Custom From-Scratch ML v${mlMeta.version}`}
            </h2>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
            {lang === 'ar'
              ? `مدرّب على ${mlMeta.placesCount} مكان و ${mlMeta.reviewsCount?.toLocaleString()} مراجعة`
              : `Trained on ${mlMeta.placesCount} places & ${mlMeta.reviewsCount?.toLocaleString()} reviews`}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-white/10 rounded-2xl p-3 border border-white/10">
            <p className="text-slate-300 text-[11px]">{lang === 'ar' ? 'دقة تحليل المشاعر (Test)' : 'Sentiment Test Acc'}</p>
            <p className="text-lg font-black text-emerald-300 mt-0.5">
              {(Number(mlMeta.sentimentTestAccuracy || 0) * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 border border-white/10">
            <p className="text-slate-300 text-[11px]">{lang === 'ar' ? 'تصنيف الأجواء الـ 10 (Micro F1)' : '10-Vibe Micro F1'}</p>
            <p className="text-lg font-black text-cyan-300 mt-0.5">
              {(Number(mlMeta.vibesTestMicroF1 || 0) * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 border border-white/10">
            <p className="text-slate-300 text-[11px]">{lang === 'ar' ? 'دقة الترتيب RankNet (P@5)' : 'RankNet Precision@5'}</p>
            <p className="text-lg font-black text-amber-300 mt-0.5">
              {(Number(mlMeta.rankerPrecisionAt5 || 0) * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 border border-white/10">
            <p className="text-slate-300 text-[11px]">{lang === 'ar' ? 'تقدير السعر العادل (5-Fold R²)' : 'Price Estimator 5-Fold R²'}</p>
            <p className="text-lg font-black text-rose-300 mt-0.5">
              {Number(mlMeta.priceCvR2Log || 0).toFixed(3)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('place_reviews')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'place_reviews'
              ? 'bg-[#032733] text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {lang === 'ar'
              ? `تقييمات الأماكن بالذكاء الاصطناعي (${placeReviews.length})`
              : `AI-Analyzed Place Reviews (${placeReviews.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('testimonials')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'testimonials'
              ? 'bg-[#032733] text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>
            {lang === 'ar'
              ? `شهادات الصفحة الرئيسية (${reviews.length})`
              : `Homepage Testimonials (${reviews.length})`}
          </span>
        </button>
      </div>

      {activeTab === 'place_reviews' ? (
        <div className="space-y-5">
          {/* Live Sentiment Filter Pills */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', ar: `الكل (${placeInsights.total})`, en: `All (${placeInsights.total})` },
                { id: 'positive', ar: `إيجابي ${placeInsights.positivePct}% (${placeInsights.positiveCount})`, en: `Positive ${placeInsights.positivePct}%` },
                { id: 'neutral', ar: `محايد ${placeInsights.neutralPct}% (${placeInsights.neutralCount})`, en: `Neutral ${placeInsights.neutralPct}%` },
                { id: 'negative', ar: `سلبي ${placeInsights.negativePct}% (${placeInsights.negativeCount})`, en: `Negative ${placeInsights.negativePct}%` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSentimentFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    sentimentFilter === opt.id
                      ? 'bg-[#f0644b] text-white border-[#f0644b]'
                      : 'bg-[#FAF8F5] text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'ar' ? opt.ar : opt.en}
                </button>
              ))}
            </div>

            {placeInsights.topVibes.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-500">
                  {lang === 'ar' ? 'أكثر الأجواء تكراراً:' : 'Top detected vibes:'}
                </span>
                <VibeBadges vibes={placeInsights.topVibes.map((v) => v.id)} lang={lang} max={4} size="xs" />
              </div>
            )}
          </div>

          {loadingPlaceReviews ? (
            <div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200/80">
              {lang === 'ar' ? 'جاري تحميل وتحليل التقييمات...' : 'Loading and analyzing place reviews...'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPlaceReviews.map((rev) => {
                const placeObj = placesById.get(rev.placeId);
                const placeTitle = placeObj
                  ? lang === 'ar' ? placeObj.nameAr : placeObj.name
                  : (lang === 'ar' ? rev.placeNameAr : rev.placeName) || rev.placeId;
                const analysis = rev.mlAnalysis || { sentiment: rev.sentiment || 'neutral', confidence: rev.mlConfidence || 0.5, detectedVibes: [] };

                return (
                  <div key={rev.id} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#07384a] bg-[#ddf4f1] px-2.5 py-1 rounded-lg truncate max-w-[60%]">
                          {placeTitle}
                        </span>
                        <SentimentChip sentiment={analysis.sentiment} confidence={analysis.confidence} lang={lang} />
                      </div>

                      <div className="flex items-center gap-1">
                        {[...Array(Math.min(5, Math.max(1, Number(rev.rating) || 4)))].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-[11px] font-bold text-slate-400 ms-2">
                          {rev.source === 'firestore' ? 'Cloud' : rev.source === 'local' ? 'Local' : 'Verified Seed'}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{rev.text}</p>

                      <VibeBadges
                        vibes={[...(rev.vibes || []), ...(analysis.detectedVibes || [])]}
                        lang={lang}
                        max={4}
                        size="xs"
                      />
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-[#032733]">{rev.author}</p>
                        <p className="text-[10px] text-slate-400">
                          {rev.origin || 'Hurghada'} · {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                        </p>
                      </div>
                      {rev.source !== 'verified_seed' && (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteKind('place_review');
                            setDeleteTarget(rev);
                          }}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                          title={lang === 'ar' ? 'حذف التقييم' : 'Delete review'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(Math.min(5, Math.max(1, Number(rev.rating) || 5)))].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-slate-400">#{rev.order ?? 0}</span>
                </div>
                <h3 className="font-extrabold text-[#032733] text-sm">"{lang === 'ar' ? rev.titleAr : rev.titleEn}"</h3>
                <p className="text-xs text-[#5d737a] leading-relaxed line-clamp-3">{lang === 'ar' ? rev.commentAr : rev.commentEn}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {rev.avatar ? (
                    <img src={rev.avatar} alt={rev.author} className="w-9 h-9 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#ddf4f1] text-[#07384a] flex items-center justify-center font-bold text-xs shrink-0">
                      {(rev.author || 'T')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-[#032733] truncate">{rev.author}</p>
                    <p className="text-[10px] text-[#5d737a] truncate">{rev.origin} · {rev.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => openEdit(rev)} className="p-1.5 rounded-lg bg-[#ddf4f1] text-[#07384a] hover:bg-[#29b8b2] hover:text-white cursor-pointer">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteKind('testimonial');
                      setDeleteTarget(rev);
                    }}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={isNew ? (lang === 'ar' ? 'إضافة رأي مسافر' : 'Add Review') : (lang === 'ar' ? 'تعديل الرأي' : 'Edit Review')}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" form="rev-form" disabled={saving} className="px-5 py-2 rounded-xl bg-[#f0644b] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
              {saving ? '...' : (lang === 'ar' ? 'حفظ' : 'Save')}
            </button>
          </>
        }
      >
        <form id="rev-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label={lang === 'ar' ? 'اسم المسافر' : 'Author Name'} required value={form.author} onChange={(v) => setForm({ ...form, author: v })} />
            <FieldInput label={lang === 'ar' ? 'البلد / المدينة' : 'Origin'} value={form.origin} onChange={(v) => setForm({ ...form, origin: v })} />
            <FieldInput label={lang === 'ar' ? 'التاريخ' : 'Date'} value={form.date} onChange={(v) => setForm({ ...form, date: v })} placeholder="November 2026" />
            <FieldInput label={lang === 'ar' ? 'التقييم (1-5)' : 'Rating (1-5)'} type="number" value={form.rating} onChange={(v) => setForm({ ...form, rating: Number(v) })} />
            <FieldInput label="Title (EN)" value={form.titleEn} onChange={(v) => setForm({ ...form, titleEn: v })} />
            <FieldInput label="العنوان (AR)" dir="rtl" value={form.titleAr} onChange={(v) => setForm({ ...form, titleAr: v })} />
            <FieldTextarea label="Comment (EN)" value={form.commentEn} onChange={(v) => setForm({ ...form, commentEn: v })} />
            <FieldTextarea label="التعليق (AR)" dir="rtl" value={form.commentAr} onChange={(v) => setForm({ ...form, commentAr: v })} />
            <FieldInput label={lang === 'ar' ? 'الترتيب' : 'Order'} type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) })} />
          </div>
          <ImageUploadField label={lang === 'ar' ? 'صورة المسافر' : 'Avatar URL'} folder="reviews" value={form.avatar} onChange={(url) => setForm({ ...form, avatar: url })} />
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'حذف التقييم؟' : 'Delete review?'}
        message={deleteTarget ? `${deleteTarget.author}` : ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
