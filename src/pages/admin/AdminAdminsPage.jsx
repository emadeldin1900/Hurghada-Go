import { useEffect, useState, useCallback } from 'react';
import {
  UserPlus,
  Crown,
  Shield,
  Trash2,
  Pencil,
  KeyRound,
  Ban,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  RefreshCw,
  Info,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/firebase/adminService';
import { ADMIN_ROLES, getRoleLabel } from '../../config/adminConfig';
import { AdminModal, ConfirmModal, FieldInput, FieldTextarea } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

function generateStrongPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  return 'Hg' + Array.from(arr, (n) => chars[n % chars.length]).join('');
}

export default function AdminAdminsPage() {
  const { lang } = useLanguage();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [createTab, setCreateTab] = useState('new'); // 'new' | 'promote'
  const [createForm, setCreateForm] = useState({ displayName: '', email: '', password: '', notes: '' });
  const [promoteForm, setPromoteForm] = useState({ uid: '', displayName: '', email: '', notes: '' });
  const [showPw, setShowPw] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ displayName: '', notes: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminService.listAdmins();
      setAdmins(list);
    } catch (err) {
      showToast(err?.message || 'Failed to load admin accounts', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleCreateSubAdmin = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      if (createTab === 'new') {
        const created = await adminService.createSubAdmin({
          ...createForm,
          currentAdmin: adminProfile,
        });
        setAdmins((prev) => [...prev, { id: created.uid, ...created }]);
        showToast(
          lang === 'ar'
            ? `تم إنشاء حساب الأدمن الفرعي (${created.email}) بنجاح دون تسجيل خروجك!`
            : `Created sub-admin account: ${created.email}`
        );
        setCreateForm({ displayName: '', email: '', password: '', notes: '' });
      } else {
        const promoted = await adminService.promoteExistingUserToSubAdmin({
          ...promoteForm,
          currentAdmin: adminProfile,
        });
        setAdmins((prev) => [...prev.filter((a) => a.id !== promoted.uid), { id: promoted.uid, ...promoted }]);
        showToast(lang === 'ar' ? 'تم منح صلاحية أدمن فرعي للحساب!' : 'User promoted to sub-admin.');
        setPromoteForm({ uid: '', displayName: '', email: '', notes: '' });
      }
      setCreateOpen(false);
    } catch (err) {
      const msg =
        err?.code === 'auth/email-already-in-use'
          ? (lang === 'ar'
              ? 'هذا البريد مسجل بالفعل في Firebase Auth. استخدم تبويب "ترقية مستخدم حالي" وأدخل الـ UID الخاص به.'
              : 'This email is already registered in Firebase Auth. Use the "Promote Existing User" tab with their UID.')
          : err?.message || 'Could not create sub-admin account.';
      setCreateError(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (adm) => {
    try {
      const nextActive = !adm.active;
      await adminService.updateSubAdmin(adm.id, { active: nextActive }, adminProfile);
      setAdmins((prev) => prev.map((a) => (a.id === adm.id ? { ...a, active: nextActive } : a)));
      showToast(
        nextActive
          ? (lang === 'ar' ? 'تم تفعيل حساب المشرف.' : 'Admin account activated.')
          : (lang === 'ar' ? 'تم تعطيل حساب المشرف فوراً.' : 'Admin account deactivated.')
      );
    } catch (err) {
      showToast(err?.message || 'Update failed', 'error');
    }
  };

  const handleResetPassword = async (email) => {
    try {
      await adminService.sendAdminPasswordReset(email);
      showToast(lang === 'ar' ? `تم إرسال رابط تغيير كلمة المرور إلى ${email}` : `Password reset sent to ${email}`);
    } catch (err) {
      showToast(err?.message || 'Failed to send reset link', 'error');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      await adminService.updateSubAdmin(editTarget.id, editForm, adminProfile);
      setAdmins((prev) => prev.map((a) => (a.id === editTarget.id ? { ...a, ...editForm } : a)));
      showToast(lang === 'ar' ? 'تم تحديث بيانات المشرف.' : 'Admin updated.');
      setEditTarget(null);
    } catch (err) {
      showToast(err?.message || 'Update failed', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteSubAdmin(deleteTarget.id, adminProfile);
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      showToast(lang === 'ar' ? 'تم سحب صلاحيات الأدمن الفرعي فوراً.' : 'Sub-admin privileges revoked.');
      setDeleteTarget(null);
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733] flex items-center gap-2.5">
            <Crown className="w-7 h-7 text-amber-500" />
            <span>{lang === 'ar' ? 'إدارة حسابات المشرفين' : 'Admin Accounts'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'متاح للأدمن الأساسي فقط: أنشئ حسابات أدمن فرعية تتحكم بكل محتوى الموقع ولا تستطيع إنشاء أو إدارة حسابات أدمن.'
              : 'Super Admin only: Create sub-admin accounts with full website control but zero ability to manage admin accounts.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateError('');
            setCreateTab('new');
            setCreateForm({ displayName: '', email: '', password: generateStrongPassword(), notes: '' });
            setCreateOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء حساب أدمن فرعي' : 'Create Sub-Admin'}</span>
        </button>
      </div>

      {/* Security Info Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-extrabold">
            {lang === 'ar' ? 'حماية مزدوجة على الواجهة وقاعدة البيانات (Firestore Security Rules)' : 'Database-enforced RBAC Protection'}
          </p>
          <p className="text-xs text-amber-800 leading-relaxed">
            {lang === 'ar'
              ? 'الأدمن الفرعي يمكنه تعديل كل محتوى الموقع (الأماكن، التصنيفات، التجارب، التقييمات، الحجوزات، الإعدادات، الرسائل) لكنه لا يرى هذه الصفحة وممنوع برمجياً وعلى مستوى Firestore من إضافة أو تعديل أو حذف أو استعراض حسابات الأدمن أو سجل النشاط.'
              : 'Sub-admins can manage all website content & bookings, yet cannot access this page and are blocked at the Firestore rules layer from listing, creating, modifying, or deleting admin accounts or viewing audit logs.'}
          </p>
        </div>
      </div>

      {/* Admins List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[#5d737a] text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'المشرف' : 'Admin'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الدور' : 'Role'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'ملاحظات' : 'Notes'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'تاريخ الإنشاء' : 'Created'}</th>
                  <th className="px-4 py-3 text-end font-extrabold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((adm) => {
                  const isPrimary = adm.role === ADMIN_ROLES.SUPER_ADMIN;
                  const isSelf = adm.id === adminProfile?.uid;
                  return (
                    <tr key={adm.id} className="hover:bg-[#FAF8F5]/80">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              isPrimary ? 'bg-amber-100 text-amber-700' : 'bg-[#ddf4f1] text-[#07384a]'
                            }`}
                          >
                            {isPrimary ? <Crown className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-extrabold text-[#032733] truncate">
                              {adm.displayName} {isSelf && <span className="text-[10px] text-amber-700 font-bold">({lang === 'ar' ? 'أنت' : 'You'})</span>}
                            </p>
                            <p className="text-xs text-[#5d737a] truncate">{adm.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            isPrimary ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-[#ddf4f1] text-[#07384a]'
                          }`}
                        >
                          {getRoleLabel(adm.role, lang)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {adm.active ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full text-[11px] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {lang === 'ar' ? 'نشط' : 'Active'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full text-[11px] font-bold">
                            <Ban className="w-3.5 h-3.5" />
                            {lang === 'ar' ? 'معطّل' : 'Disabled'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5d737a] max-w-[180px] truncate">{adm.notes || '—'}</td>
                      <td className="px-4 py-3 text-xs text-[#5d737a] whitespace-nowrap">
                        {adm.createdAt ? new Date(adm.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditTarget(adm);
                              setEditForm({ displayName: adm.displayName || '', notes: adm.notes || '' });
                            }}
                            className="p-2 rounded-lg bg-[#ddf4f1] text-[#07384a] hover:bg-[#29b8b2] hover:text-white cursor-pointer"
                            title={lang === 'ar' ? 'تعديل' : 'Edit'}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResetPassword(adm.email)}
                            className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                            title={lang === 'ar' ? 'إرسال رابط تغيير كلمة المرور' : 'Send Password Reset'}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          {!isPrimary && !isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(adm)}
                                className={`p-2 rounded-lg cursor-pointer ${
                                  adm.active
                                    ? 'bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white'
                                }`}
                                title={adm.active ? (lang === 'ar' ? 'تعطيل الحساب' : 'Disable') : (lang === 'ar' ? 'تفعيل الحساب' : 'Enable')}
                              >
                                {adm.active ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(adm)}
                                className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                                title={lang === 'ar' ? 'سحب صلاحيات الأدمن' : 'Revoke Access'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Sub-Admin Modal */}
      <AdminModal
        open={createOpen}
        size="md"
        title={lang === 'ar' ? 'إضافة حساب أدمن فرعي' : 'Add Sub-Admin Account'}
        subtitle={
          lang === 'ar'
            ? 'لن يتم تسجيل خروجك كأدمن أساسي أثناء إنشاء الحساب.'
            : 'Your Super Admin session stays active while creating this account.'
        }
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" form="create-admin-form" disabled={creating} className="px-5 py-2 rounded-xl bg-[#f0644b] text-white text-xs font-bold cursor-pointer disabled:opacity-50 flex items-center gap-1.5">
              {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{lang === 'ar' ? 'إنشاء الحساب' : 'Create Sub-Admin'}</span>
            </button>
          </>
        }
      >
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => { setCreateTab('new'); setCreateError(''); }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              createTab === 'new' ? 'bg-white text-[#032733] shadow-xs' : 'text-slate-500'
            }`}
          >
            {lang === 'ar' ? 'إنشاء حساب جديد' : 'Create New Account'}
          </button>
          <button
            type="button"
            onClick={() => { setCreateTab('promote'); setCreateError(''); }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              createTab === 'promote' ? 'bg-white text-[#032733] shadow-xs' : 'text-slate-500'
            }`}
          >
            {lang === 'ar' ? 'ترقية مستخدم حالي (UID)' : 'Promote Existing (UID)'}
          </button>
        </div>

        {createError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {createError}
          </div>
        )}

        <form id="create-admin-form" onSubmit={handleCreateSubAdmin} className="space-y-4">
          {createTab === 'new' ? (
            <>
              <FieldInput
                label={lang === 'ar' ? 'اسم المشرف' : 'Display Name'}
                required
                value={createForm.displayName}
                onChange={(v) => setCreateForm({ ...createForm, displayName: v })}
                placeholder={lang === 'ar' ? 'مثال: سارة - مديرة المحتوى' : 'e.g. Sara - Content Manager'}
              />
              <FieldInput
                label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                type="email"
                required
                value={createForm.email}
                onChange={(v) => setCreateForm({ ...createForm, email: v })}
                placeholder="subadmin@hurghadago.com"
              />
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#032733]">
                    {lang === 'ar' ? 'كلمة المرور المؤقتة' : 'Initial Password'} <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setCreateForm({ ...createForm, password: generateStrongPassword() })}
                    className="text-[11px] font-bold text-[#29b8b2] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{lang === 'ar' ? 'توليد قوية' : 'Generate'}</span>
                  </button>
                </div>
                <div className="relative flex items-center">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-2.5 ps-3.5 pe-10 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute end-3 text-slate-400 hover:text-[#032733] cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  {lang === 'ar'
                    ? '8 أحرف على الأقل مع حروف وأرقام. احفظها وأرسلها للمشرف، أو يمكنه لاحقاً استخدام نسيت كلمة المرور.'
                    : 'Min 8 chars with letters and numbers. Share securely with the sub-admin.'}
                </p>
              </div>
              <FieldTextarea
                label={lang === 'ar' ? 'ملاحظات / القسم (اختياري)' : 'Notes / Department (optional)'}
                rows={2}
                value={createForm.notes}
                onChange={(v) => setCreateForm({ ...createForm, notes: v })}
              />
            </>
          ) : (
            <>
              <FieldInput
                label="Firebase User UID"
                required
                value={promoteForm.uid}
                onChange={(v) => setPromoteForm({ ...promoteForm, uid: v })}
                help={lang === 'ar' ? 'يمكنك نسخه من صفحة "المستخدمون" في هذه اللوحة.' : 'Copy this from the Users page in this dashboard.'}
              />
              <FieldInput
                label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                type="email"
                required
                value={promoteForm.email}
                onChange={(v) => setPromoteForm({ ...promoteForm, email: v })}
              />
              <FieldInput
                label={lang === 'ar' ? 'اسم المشرف' : 'Display Name'}
                required
                value={promoteForm.displayName}
                onChange={(v) => setPromoteForm({ ...promoteForm, displayName: v })}
              />
              <FieldTextarea
                label={lang === 'ar' ? 'ملاحظات' : 'Notes'}
                rows={2}
                value={promoteForm.notes}
                onChange={(v) => setPromoteForm({ ...promoteForm, notes: v })}
              />
            </>
          )}

          <div className="p-3 rounded-xl bg-[#ddf4f1]/60 border border-[#29b8b2]/30 text-[11px] text-[#07384a] font-semibold">
            {lang === 'ar'
              ? 'الدور الثابت: أدمن فرعي (Sub-Admin) — صلاحية كاملة لإدارة الموقع بدون إنشاء أو إدارة حسابات مشرفين.'
              : 'Assigned Role: Sub-Admin — Full website control without admin account creation/management.'}
          </div>
        </form>
      </AdminModal>

      {/* Edit Modal */}
      <AdminModal
        open={Boolean(editTarget)}
        size="md"
        title={lang === 'ar' ? 'تعديل بيانات المشرف' : 'Edit Admin Details'}
        subtitle={editTarget?.email}
        onClose={() => setEditTarget(null)}
        footer={
          <>
            <button type="button" onClick={() => setEditTarget(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" form="edit-admin-form" disabled={savingEdit} className="px-5 py-2 rounded-xl bg-[#032733] text-white text-xs font-bold cursor-pointer">
              {savingEdit ? '...' : (lang === 'ar' ? 'حفظ' : 'Save')}
            </button>
          </>
        }
      >
        <form id="edit-admin-form" onSubmit={handleSaveEdit} className="space-y-4">
          <FieldInput
            label={lang === 'ar' ? 'الاسم المعروض' : 'Display Name'}
            required
            value={editForm.displayName}
            onChange={(v) => setEditForm({ ...editForm, displayName: v })}
          />
          <FieldTextarea
            label={lang === 'ar' ? 'ملاحظات' : 'Notes'}
            rows={3}
            value={editForm.notes}
            onChange={(v) => setEditForm({ ...editForm, notes: v })}
          />
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'سحب صلاحيات الأدمن الفرعي؟' : 'Revoke Sub-Admin Access?'}
        message={
          lang === 'ar'
            ? `سيتم سحب جميع صلاحيات لوحة التحكم من (${deleteTarget?.email}) فوراً ومنعه من تعديل أي بيانات في الموقع.`
            : `All dashboard privileges and Firestore write permissions for (${deleteTarget?.email}) will be revoked immediately.`
        }
        confirmLabel={lang === 'ar' ? 'سحب الصلاحيات' : 'Revoke Access'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
