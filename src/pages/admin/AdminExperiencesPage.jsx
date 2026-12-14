import { useState } from 'react';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService, slugifyId } from '../../services/firebase/contentService';
import { AdminModal, ConfirmModal, FieldInput, FieldTextarea, ImageUploadField } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

const EMPTY_EXP = {
  id: '',
  titleEn: '',
  titleAr: '',
  badgeEn: '',
  badgeAr: '',
  descEn: '',
  descAr: '',
  durationEn: '',
  durationAr: '',
  image: '',
  linkUrl: '',
  order: 0,
};

export default function AdminExperiencesPage() {
  const { lang } = useLanguage();
  const { experiences, setExperiences } = useSiteData();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_EXP);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setIsNew(true);
    setForm({ ...EMPTY_EXP, order: experiences.length });
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setIsNew(false);
    setForm({ ...EMPTY_EXP, ...exp });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = isNew ? slugifyId(form.id || form.titleEn, 'exp') : form.id;
      const saved = await contentService.saveExperience({ ...form, id }, { isNew, actor: adminProfile });
      setExperiences((prev) => {
        const next = isNew ? [...prev.filter((i) => i.id !== saved.id), saved] : prev.map((i) => (i.id === saved.id ? saved : i));
        return next.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      });
      showToast(lang === 'ar' ? 'تم حفظ التجربة المميزة.' : 'Experience saved.');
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
      await contentService.deleteExperience(deleteTarget.id, adminProfile, deleteTarget.titleEn);
      setExperiences((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      showToast(lang === 'ar' ? 'تم حذف التجربة.' : 'Experience deleted.');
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
            {lang === 'ar' ? 'التجارب المميزة' : 'Signature Experiences'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'إدارة بطاقات قسم تجارب البحر الأحمر المميزة بالصفحة الرئيسية.'
              : 'Manage the signature experiences showcase on the homepage.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة تجربة' : 'Add Experience'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {experiences.map((exp) => (
          <div key={exp.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="relative h-44 bg-slate-200">
                <img src={exp.image} alt={exp.titleEn} className="w-full h-full object-cover" />
                <span className="absolute top-3 start-3 bg-[#032733]/85 text-cyan-300 text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {lang === 'ar' ? exp.badgeAr : exp.badgeEn}
                </span>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-extrabold text-[#032733] text-base">{lang === 'ar' ? exp.titleAr : exp.titleEn}</h3>
                <p className="text-xs text-[#5d737a] line-clamp-2">{lang === 'ar' ? exp.descAr : exp.descEn}</p>
              </div>
            </div>
            <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#07384a] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#29b8b2]" />
                {lang === 'ar' ? exp.durationAr : exp.durationEn}
              </span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => openEdit(exp)} className="p-2 rounded-xl bg-[#ddf4f1] text-[#07384a] hover:bg-[#29b8b2] hover:text-white cursor-pointer">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => setDeleteTarget(exp)} className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={modalOpen}
        size="lg"
        title={isNew ? (lang === 'ar' ? 'إضافة تجربة مميزة' : 'Add Experience') : (lang === 'ar' ? 'تعديل التجربة' : 'Edit Experience')}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" form="exp-form" disabled={saving} className="px-5 py-2 rounded-xl bg-[#f0644b] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
              {saving ? '...' : (lang === 'ar' ? 'حفظ' : 'Save')}
            </button>
          </>
        }
      >
        <form id="exp-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label="Title (English)" required value={form.titleEn} onChange={(v) => setForm({ ...form, titleEn: v })} />
            <FieldInput label="العنوان (عربي)" required dir="rtl" value={form.titleAr} onChange={(v) => setForm({ ...form, titleAr: v })} />
            <FieldInput label="Badge (EN)" value={form.badgeEn} onChange={(v) => setForm({ ...form, badgeEn: v })} />
            <FieldInput label="الشارة (AR)" dir="rtl" value={form.badgeAr} onChange={(v) => setForm({ ...form, badgeAr: v })} />
            <FieldInput label="Duration (EN)" value={form.durationEn} onChange={(v) => setForm({ ...form, durationEn: v })} />
            <FieldInput label="المدة (AR)" dir="rtl" value={form.durationAr} onChange={(v) => setForm({ ...form, durationAr: v })} />
            <FieldTextarea label="Description (EN)" value={form.descEn} onChange={(v) => setForm({ ...form, descEn: v })} />
            <FieldTextarea label="الوصف (AR)" dir="rtl" value={form.descAr} onChange={(v) => setForm({ ...form, descAr: v })} />
            <FieldInput label={lang === 'ar' ? 'رابط مخصص (اختياري)' : 'Custom Link URL (optional)'} value={form.linkUrl} onChange={(v) => setForm({ ...form, linkUrl: v })} placeholder="/place/orange-bay-island-trip" />
            <FieldInput label={lang === 'ar' ? 'الترتيب' : 'Order'} type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) })} />
          </div>
          <ImageUploadField label={lang === 'ar' ? 'الصورة' : 'Image'} folder="experiences" value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'حذف التجربة؟' : 'Delete experience?'}
        message={deleteTarget ? `"${lang === 'ar' ? deleteTarget.titleAr : deleteTarget.titleEn}"` : ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
