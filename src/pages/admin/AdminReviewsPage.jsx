import { useState } from 'react';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { AdminModal, ConfirmModal, FieldInput, FieldTextarea, ImageUploadField } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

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

export default function AdminReviewsPage() {
  const { lang } = useLanguage();
  const { reviews, setReviews } = useSiteData();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_REV);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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
      await contentService.deleteReview(deleteTarget.id, adminProfile, deleteTarget.author);
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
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
            {lang === 'ar' ? 'آراء وتقييمات المسافرين' : 'Traveler Reviews'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar' ? 'تحكم في قسم شهادات وقصص المسافرين في الصفحة الرئيسية.' : 'Manage homepage testimonials and traveler stories.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة رأي' : 'Add Review'}</span>
        </button>
      </div>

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
                <button type="button" onClick={() => setDeleteTarget(rev)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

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
