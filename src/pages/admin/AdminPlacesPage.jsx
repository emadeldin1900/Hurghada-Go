import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Star,
  Pencil,
  Trash2,
  MapPin,
  Sparkles,
  ExternalLink,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService, slugifyId } from '../../services/firebase/contentService';
import { OFFICIAL_VIBES, sanitizeVibes } from '../../config/vibesConfig';
import { estimatePlacePrice, resolvePlaceVibes } from '../../services/ai/mlEngine';
import VibeBadges from '../../components/common/VibeBadges';
import PriceValueBadge from '../../components/common/PriceValueBadge';
import {
  AdminModal,
  ConfirmModal,
  FieldInput,
  FieldTextarea,
  ImageUploadField,
  ToggleSwitch,
} from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

const EMPTY_PLACE = {
  id: '',
  name: '',
  nameAr: '',
  category: 'hotels',
  subCategory: '',
  tagEn: '',
  tagAr: '',
  rating: 4.8,
  reviewsCount: '120',
  location: 'Hurghada · Red Sea',
  locationAr: 'الغردقة · البحر الأحمر',
  area: '',
  areaAr: '',
  phone: '+20 ',
  openingHours: '09:00–23:00',
  openingHoursAr: '09:00 – 23:00 (يومياً)',
  address: '',
  addressAr: '',
  priceEn: '',
  priceAr: '',
  priceValue: 1000,
  currency: 'EGP',
  priceUsd: '',
  image: '',
  images: [],
  description: '',
  descriptionAr: '',
  featured: false,
  tags: [],
  vibes: [],
};

export default function AdminPlacesPage() {
  const { lang } = useLanguage();
  const { places, categories, setPlaces, refreshSiteData } = useSiteData();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_PLACE);
  const [tagsInput, setTagsInput] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return places.filter((p) => {
      if (catFilter !== 'all' && String(p.category || '').toLowerCase() !== catFilter.toLowerCase()) {
        return false;
      }
      if (onlyFeatured && !p.featured) return false;
      if (!q) return true;
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.nameAr || '').includes(query.trim()) ||
        String(p.area || '').toLowerCase().includes(q) ||
        String(p.areaAr || '').includes(query.trim()) ||
        String(p.id || '').toLowerCase().includes(q)
      );
    });
  }, [places, query, catFilter, onlyFeatured]);

  const openCreate = () => {
    setIsNew(true);
    setForm({ ...EMPTY_PLACE, category: categories[0]?.slug || 'hotels' });
    setTagsInput('');
    setGalleryUrlInput('');
    setModalOpen(true);
  };

  const openEdit = (place) => {
    setIsNew(false);
    setForm({
      ...EMPTY_PLACE,
      ...place,
      images: Array.isArray(place.images) ? [...place.images] : place.image ? [place.image] : [],
      tags: Array.isArray(place.tags) ? [...place.tags] : [],
      vibes: resolvePlaceVibes(place),
    });
    setTagsInput(Array.isArray(place.tags) ? place.tags.join(', ') : '');
    setGalleryUrlInput('');
    setModalOpen(true);
  };

  const toggleFormVibe = (vibeId) => {
    setForm((prev) => {
      const current = Array.isArray(prev.vibes) ? prev.vibes : [];
      if (current.includes(vibeId)) {
        return { ...prev, vibes: current.filter((v) => v !== vibeId) };
      }
      if (current.length >= 5) return prev;
      return { ...prev, vibes: sanitizeVibes([...current, vibeId], 5) };
    });
  };

  const livePriceEval = useMemo(() => {
    if (!modalOpen) return null;
    return estimatePlacePrice(form);
  }, [modalOpen, form]);

  const addGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      images: prev.images.includes(url) ? prev.images : [...prev.images, url],
      image: prev.image || url,
    }));
    setGalleryUrlInput('');
  };

  const removeGalleryUrl = (url) => {
    setForm((prev) => {
      const next = prev.images.filter((i) => i !== url);
      return {
        ...prev,
        images: next,
        image: prev.image === url ? next[0] || '' : prev.image,
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.nameAr.trim()) {
      showToast(lang === 'ar' ? 'يرجى إدخال الاسم بالعربية والإنجليزية.' : 'Please enter both English and Arabic names.', 'error');
      return;
    }
    setSaving(true);
    try {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const id = isNew ? slugifyId(form.id || form.name, 'place') : form.id;
      const saved = await contentService.savePlace(
        { ...form, id, tags: parsedTags, vibes: sanitizeVibes(form.vibes, 5) },
        { isNew, actor: adminProfile }
      );
      setPlaces((prev) =>
        isNew ? [saved, ...prev.filter((p) => p.id !== saved.id)] : prev.map((p) => (p.id === saved.id ? saved : p))
      );
      showToast(isNew ? (lang === 'ar' ? 'تمت إضافة المكان بنجاح.' : 'Place added!') : (lang === 'ar' ? 'تم تحديث بيانات المكان.' : 'Place updated!'));
      setModalOpen(false);
    } catch (err) {
      showToast(err?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (place) => {
    try {
      const nextVal = !place.featured;
      await contentService.togglePlaceFeatured(place.id, nextVal, adminProfile, place.name);
      setPlaces((prev) => prev.map((p) => (p.id === place.id ? { ...p, featured: nextVal } : p)));
      showToast(
        nextVal
          ? (lang === 'ar' ? 'تم تمييز المكان بالرئيسية.' : 'Marked as featured.')
          : (lang === 'ar' ? 'تمت إزالة التمييز.' : 'Removed from featured.')
      );
    } catch (err) {
      showToast(err?.message || 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await contentService.deletePlace(deleteTarget.id, adminProfile, deleteTarget.name);
      setPlaces((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(lang === 'ar' ? 'تم حذف المكان.' : 'Place deleted.');
      setDeleteTarget(null);
      refreshSiteData();
    } catch (err) {
      showToast(err?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733]">
            {lang === 'ar' ? 'إدارة الأماكن والوجهات' : 'Places & Venues'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? `${places.length} مكان متاح في الموقع والمساعد الذكي هيرا`
              : `${places.length} destinations synced across the site & Hara AI`}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة مكان جديد' : 'Add New Place'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'بحث بالاسم أو المنطقة أو المعرف...' : 'Search by name, area, or ID...'}
            className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-2.5 ps-10 pe-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#032733] focus:outline-none"
        >
          <option value="all">{lang === 'ar' ? 'كل التصنيفات' : 'All Categories'}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {lang === 'ar' ? c.nameAr : c.nameEn}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOnlyFeatured((v) => !v)}
          className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
            onlyFeatured
              ? 'bg-amber-100 border-amber-300 text-amber-900'
              : 'bg-[#FAF8F5] border-slate-200 text-[#5d737a] hover:text-[#032733]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'المميزة فقط' : 'Featured Only'}</span>
        </button>
      </div>

      {/* Results count */}
      <p className="text-xs font-bold text-[#5d737a]">
        {lang === 'ar' ? `عرض ${filtered.length} من ${places.length}` : `Showing ${filtered.length} of ${places.length} places`}
      </p>

      {/* Table / Cards */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-[#5d737a] text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'المكان' : 'Place'}</th>
                <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'التصنيف والأجواء' : 'Category & Vibes'}</th>
                <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'السعر (AI Value)' : 'Price (AI Value)'}</th>
                <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'التقييم' : 'Rating'}</th>
                <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'مميز' : 'Featured'}</th>
                <th className="px-4 py-3 text-end font-extrabold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((place) => (
                <tr key={place.id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <img
                        src={place.image}
                        alt={place.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#032733] truncate max-w-[220px]">
                          {lang === 'ar' ? place.nameAr : place.name}
                        </p>
                        <p className="text-[11px] text-[#5d737a] flex items-center gap-1 truncate max-w-[220px]">
                          <MapPin className="w-3 h-3 text-[#29b8b2] shrink-0" />
                          <span>{lang === 'ar' ? place.areaAr || place.locationAr : place.area || place.location}</span>
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-1.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ddf4f1] text-[#07384a] text-[11px] font-bold">
                        {place.category}
                      </span>
                      <VibeBadges vibes={resolvePlaceVibes(place)} lang={lang} max={2} size="xs" />
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-[#032733] whitespace-nowrap">
                    <div className="space-y-1">
                      <div>{Number(place.priceValue || 0).toLocaleString()} {place.currency || 'EGP'}</div>
                      <PriceValueBadge evaluation={estimatePlacePrice(place)} lang={lang} compact />
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {place.rating}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(place)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        place.featured
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {place.featured ? (lang === 'ar' ? '★ مميز' : '★ Yes') : (lang === 'ar' ? 'عادي' : 'No')}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={`/place/${place.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                        title={lang === 'ar' ? 'معاينة' : 'Preview'}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEdit(place)}
                        className="p-2 rounded-lg bg-[#ddf4f1] hover:bg-[#29b8b2] text-[#07384a] hover:text-white transition-colors cursor-pointer"
                        title={lang === 'ar' ? 'تعديل' : 'Edit'}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(place)}
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                        title={lang === 'ar' ? 'حذف' : 'Delete'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        size="xl"
        title={isNew ? (lang === 'ar' ? 'إضافة مكان جديد' : 'Add New Place') : (lang === 'ar' ? 'تعديل بيانات المكان' : 'Edit Place')}
        subtitle={isNew ? '' : `ID: ${form.id}`}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="place-editor-form"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {saving ? (lang === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (lang === 'ar' ? 'حفظ المكان' : 'Save Place')}
            </button>
          </>
        }
      >
        <form id="place-editor-form" onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label="Name (English)" required value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <FieldInput label="الاسم (عربي)" required dir="rtl" value={form.nameAr} onChange={(v) => setForm({ ...form, nameAr: v })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#032733] block">
                {lang === 'ar' ? 'التصنيف' : 'Category'}
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{lang === 'ar' ? c.nameAr : c.nameEn} ({c.slug})</option>
                ))}
              </select>
            </div>
            <FieldInput label={lang === 'ar' ? 'التصنيف الفرعي' : 'Sub-Category'} value={form.subCategory} onChange={(v) => setForm({ ...form, subCategory: v })} />
            {isNew && (
              <FieldInput
                label={lang === 'ar' ? 'المعرف (اختياري - slug)' : 'Slug ID (optional)'}
                value={form.id}
                onChange={(v) => setForm({ ...form, id: v })}
                placeholder="auto-generated"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label="Tag (English)" value={form.tagEn} onChange={(v) => setForm({ ...form, tagEn: v })} />
            <FieldInput label="الوسم المختصر (عربي)" dir="rtl" value={form.tagAr} onChange={(v) => setForm({ ...form, tagAr: v })} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <FieldInput label={lang === 'ar' ? 'السعر الرقمي' : 'Numeric Price'} type="number" value={form.priceValue} onChange={(v) => setForm({ ...form, priceValue: Number(v) })} />
            <FieldInput label={lang === 'ar' ? 'العملة' : 'Currency'} value={form.currency} onChange={(v) => setForm({ ...form, currency: v })} />
            <FieldInput label={lang === 'ar' ? 'التقييم (0-5)' : 'Rating (0-5)'} type="number" value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
            <FieldInput label={lang === 'ar' ? 'عدد التقييمات' : 'Reviews Count'} value={form.reviewsCount} onChange={(v) => setForm({ ...form, reviewsCount: v })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FieldInput label="Price Text (EN)" value={form.priceEn} onChange={(v) => setForm({ ...form, priceEn: v })} placeholder="1,500 EGP ($30 USD)" />
            <FieldInput label="نص السعر (AR)" dir="rtl" value={form.priceAr} onChange={(v) => setForm({ ...form, priceAr: v })} placeholder="1,500 ج.م (30 دولار)" />
            <FieldInput label="USD Text" value={form.priceUsd} onChange={(v) => setForm({ ...form, priceUsd: v })} placeholder="$30 USD" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label="Location (EN)" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
            <FieldInput label="الموقع (AR)" dir="rtl" value={form.locationAr} onChange={(v) => setForm({ ...form, locationAr: v })} />
            <FieldInput label="Area (EN)" value={form.area} onChange={(v) => setForm({ ...form, area: v })} />
            <FieldInput label="المنطقة (AR)" dir="rtl" value={form.areaAr} onChange={(v) => setForm({ ...form, areaAr: v })} />
            <FieldInput label="Address (EN)" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
            <FieldInput label="العنوان التفصيلي (AR)" dir="rtl" value={form.addressAr} onChange={(v) => setForm({ ...form, addressAr: v })} />
            <FieldInput label="Opening Hours (EN)" value={form.openingHours} onChange={(v) => setForm({ ...form, openingHours: v })} />
            <FieldInput label="ساعات العمل (AR)" dir="rtl" value={form.openingHoursAr} onChange={(v) => setForm({ ...form, openingHoursAr: v })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label={lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'} value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <FieldInput
              label={lang === 'ar' ? 'الوسوم (مفصولة بفاصلة)' : 'Tags (comma separated)'}
              value={tagsInput}
              onChange={setTagsInput}
              placeholder="Beach, Luxury, Family"
            />
          </div>

          {/* Official 10-Vibe Selector + Live ML Fair Price Estimator */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-[#032733] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#f0644b]" />
                <span>
                  {lang === 'ar'
                    ? `أجواء المكان الرسمية (${(form.vibes || []).length}/5)`
                    : `Official Venue Vibes (${(form.vibes || []).length}/5)`}
                </span>
              </label>
              {livePriceEval && (
                <PriceValueBadge evaluation={livePriceEval} lang={lang} showExpected />
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {OFFICIAL_VIBES.map((v) => {
                const selected = (form.vibes || []).includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => toggleFormVibe(v.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      selected
                        ? v.activeBgClass + ' shadow-2xs'
                        : `${v.bgClass} ${v.textClass} ${v.borderClass} opacity-80 hover:opacity-100`
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: selected ? '#ffffff' : v.hex }}
                    />
                    <span>{lang === 'ar' ? v.labelAr : v.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldTextarea label="Description (English)" rows={4} value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
            <FieldTextarea label="الوصف (عربي)" rows={4} dir="rtl" value={form.descriptionAr} onChange={(v) => setForm({ ...form, descriptionAr: v })} />
          </div>

          <ImageUploadField
            label={lang === 'ar' ? 'الصورة الرئيسية' : 'Main Cover Image'}
            folder="places"
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
          />

          {/* Gallery Images */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#032733] block">
              {lang === 'ar' ? 'معرض الصور الإضافية' : 'Gallery Images'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={galleryUrlInput}
                onChange={(e) => setGalleryUrlInput(e.target.value)}
                placeholder="https://... (add photo URL)"
                className="flex-1 bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={addGalleryUrl}
                className="px-4 py-2 rounded-xl bg-[#032733] text-white text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إضافة' : 'Add'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {form.images.map((url) => (
                <div key={url} className="relative w-20 h-16 rounded-xl overflow-hidden border border-slate-200">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeGalleryUrl(url)}
                    className="absolute top-1 end-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <ToggleSwitch
            checked={form.featured}
            onChange={(v) => setForm({ ...form, featured: v })}
            label={lang === 'ar' ? 'عرض في قسم الأماكن المميزة بالرئيسية' : 'Feature on Homepage'}
            description={lang === 'ar' ? 'سيظهر هذا المكان ضمن أبرز الأماكن في الصفحة الرئيسية.' : 'Highlights this place in the homepage featured grid.'}
          />
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'حذف المكان نهائياً؟' : 'Delete place permanently?'}
        message={
          deleteTarget
            ? (lang === 'ar'
                ? `هل أنت متأكد من حذف "${deleteTarget.nameAr || deleteTarget.name}"؟`
                : `Are you sure you want to remove "${deleteTarget.name}"?`)
            : ''
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
