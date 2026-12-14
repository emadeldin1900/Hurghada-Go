import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService, slugifyId } from '../../services/firebase/contentService';
import { AdminModal, ConfirmModal, FieldInput, ImageUploadField } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

const EMPTY_CAT = { id: '', slug: '', nameEn: '', nameAr: '', countEn: '', countAr: '', image: '', order: 0 };

export default function AdminCategoriesPage() {
  const { lang } = useLanguage();
  const { categories, setCategories } = useSiteData();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_CAT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setIsNew(true);
    setForm({ ...EMPTY_CAT, order: categories.length });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setIsNew(false);
    setForm({ ...EMPTY_CAT, ...cat });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = slugifyId(form.slug || form.nameEn, 'cat');
      const id = isNew ? slug : form.id;
      const saved = await contentService.saveCategory({ ...form, id, slug }, { isNew, actor: adminProfile });
      setCategories((prev) => {
        const next = isNew ? [...prev.filter((c) => c.id !== saved.id), saved] : prev.map((c) => (c.id === saved.id ? saved : c));
        return next.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      });
      showToast(lang === 'ar' ? 'تم حفظ التصنيف بنجاح.' : 'Category saved.');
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
      await contentService.deleteCategory(deleteTarget.id, adminProfile, deleteTarget.nameEn);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showToast(lang === 'ar' ? 'تم حذف التصنيف.' : 'Category deleted.');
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
            {lang === 'ar' ? 'إدارة التصنيفات' : 'Categories'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'التحكم في بطاقات التصنيفات في الرئيسية وفلاتر صفحة الاستكشاف.'
              : 'Manage homepage category cards and explore page filters.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة تصنيف' : 'Add Category'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs flex flex-col">
            <div className="relative h-40 bg-slate-200">
              <img src={cat.image} alt={cat.nameEn} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#032733]/85 via-transparent to-transparent" />
              <span className="absolute top-3 start-3 bg-white/90 text-[#032733] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                #{cat.order ?? 0} · {cat.slug}
              </span>
              <div className="absolute bottom-3 start-3 end-3 text-white">
                <h3 className="font-extrabold text-base leading-tight">{lang === 'ar' ? cat.nameAr : cat.nameEn}</h3>
                <p className="text-[11px] text-white/80">{lang === 'ar' ? cat.countAr : cat.countEn}</p>
              </div>
            </div>
            <div className="p-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="px-3 py-1.5 rounded-xl bg-[#ddf4f1] hover:bg-[#29b8b2] text-[#07384a] hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={modalOpen}
        title={isNew ? (lang === 'ar' ? 'إضافة تصنيف جديد' : 'Add Category') : (lang === 'ar' ? 'تعديل التصنيف' : 'Edit Category')}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" form="cat-form" disabled={saving} className="px-5 py-2 rounded-xl bg-[#f0644b] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
              {saving ? '...' : (lang === 'ar' ? 'حفظ' : 'Save')}
            </button>
          </>
        }
      >
        <form id="cat-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput label="Name (English)" required value={form.nameEn} onChange={(v) => setForm({ ...form, nameEn: v })} />
            <FieldInput label="الاسم (عربي)" required dir="rtl" value={form.nameAr} onChange={(v) => setForm({ ...form, nameAr: v })} />
            <FieldInput label="Count Label (EN)" value={form.countEn} onChange={(v) => setForm({ ...form, countEn: v })} placeholder="12 stays" />
            <FieldInput label="عدد العناصر (AR)" dir="rtl" value={form.countAr} onChange={(v) => setForm({ ...form, countAr: v })} placeholder="12 فندق" />
            <FieldInput label="Slug" value={form.slug} onChange={(v) => setForm({ ...form, slug: v })} placeholder="hotels" help={lang === 'ar' ? 'يُستخدم في رابط التصفية' : 'Used in URL ?cat=slug'} />
            <FieldInput label={lang === 'ar' ? 'الترتيب' : 'Order'} type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) })} />
          </div>
          <ImageUploadField label={lang === 'ar' ? 'صورة التصنيف' : 'Category Image'} folder="categories" value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'حذف التصنيف؟' : 'Delete category?'}
        message={deleteTarget ? `"${lang === 'ar' ? deleteTarget.nameAr : deleteTarget.nameEn}"` : ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
