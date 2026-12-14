import { useEffect, useState, useMemo, useCallback } from 'react';
import { Search, Heart, Trash2, Loader2, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { ConfirmModal } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

export default function AdminUsersPage() {
  const { lang } = useLanguage();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await contentService.getUsers();
      setUsers(list);
    } catch (err) {
      showToast(err?.message || 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        String(u.displayName || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.phoneNumber || '').includes(q) ||
        String(u.id || '').toLowerCase().includes(q)
    );
  }, [users, query]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await contentService.deleteUserProfile(deleteTarget.id, adminProfile, deleteTarget.email || deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      showToast(lang === 'ar' ? 'تم حذف بيانات المستخدم من قاعدة البيانات.' : 'User profile removed.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733]">
          {lang === 'ar' ? 'المستخدمون المسجلون' : 'Registered Users'}
        </h1>
        <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
          {lang === 'ar'
            ? `${users.length} ملف مستخدم محفوظ في Firestore`
            : `${users.length} traveler profiles synced in Firestore`}
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'بحث بالاسم أو الإيميل أو UID...' : 'Search by name, email, phone, or UID...'}
            className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-2.5 ps-10 pe-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#5d737a]">
            {lang === 'ar' ? 'لا توجد حسابات مستخدمين مسجلة بعد.' : 'No user profiles found.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[#5d737a] text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'المستخدم' : 'User'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الاتصال' : 'Contact'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'المفضلة' : 'Saved'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'آخر نشاط' : 'Last Active'}</th>
                  <th className="px-4 py-3 text-end font-extrabold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF8F5]/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.photoURL ? (
                          <img src={u.photoURL} alt={u.displayName} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#ddf4f1] text-[#07384a] flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-[#032733] truncate">{u.displayName || 'Traveler'}</p>
                          <p className="text-[10px] font-mono text-slate-400 truncate max-w-[160px]">{u.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5d737a]">
                      <p>{u.email || '—'}</p>
                      {u.phoneNumber && <p className="text-[11px]">{u.phoneNumber}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">
                        <Heart className="w-3 h-3" />
                        {Array.isArray(u.favorites) ? u.favorites.length : 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5d737a] whitespace-nowrap">
                      {u.lastLoginAt || u.updatedAt ? new Date(u.lastLoginAt || u.updatedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-end">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(u)}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                        title={lang === 'ar' ? 'حذف السجل' : 'Delete Profile'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'حذف بيانات المستخدم؟' : 'Delete user profile?'}
        message={
          lang === 'ar'
            ? `سيتم حذف سجل "${deleteTarget?.email || deleteTarget?.id}" من Firestore (حساب المصادقة نفسه في Firebase Auth لا يتأثر).`
            : `Removes "${deleteTarget?.email || deleteTarget?.id}" profile data from Firestore (Firebase Auth account remains intact).`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
