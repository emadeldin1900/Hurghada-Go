import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert, MailCheck, LogOut, ArrowLeft, RefreshCw, Crown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

function LoadingScreen({ label }) {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center gap-4 p-6">
      <div className="w-10 h-10 border-4 border-[#032733]/20 border-t-[#f0644b] rounded-full animate-spin" />
      <p className="text-xs font-bold text-[#5d737a]">{label}</p>
    </div>
  );
}

export function AdminRoute({ children }) {
  const {
    user,
    loading,
    adminLoading,
    isAdmin,
    isAdminDisabled,
    needsAdminVerification,
    logout,
    sendVerificationEmail,
    reloadUser,
  } = useAuth();
  const { lang } = useLanguage();

  if (loading || adminLoading) {
    return <LoadingScreen label={lang === 'ar' ? 'جاري التحقق من صلاحيات المشرف...' : 'Verifying admin access...'} />;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (needsAdminVerification) {
    return (
      <div className="min-h-screen bg-[#032733] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <MailCheck className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#032733]">
            {lang === 'ar' ? 'يرجى تأكيد بريد الأدمن الأساسي' : 'Verify Primary Admin Email'}
          </h1>
          <p className="text-sm text-[#5d737a] leading-relaxed">
            {lang === 'ar'
              ? `لحماية الموقع، يجب تأكيد البريد الإلكتروني (${user.email}) قبل تفعيل صلاحيات الأدمن الأساسي.`
              : `For security, please verify your email (${user.email}) before activating Super Admin access.`}
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => sendVerificationEmail()}
              className="w-full py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-sm font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'إرسال رابط التأكيد' : 'Send Verification Link'}
            </button>
            <button
              type="button"
              onClick={() => reloadUser()}
              className="w-full py-2.5 rounded-xl bg-[#ddf4f1] hover:bg-[#29b8b2] text-[#07384a] hover:text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{lang === 'ar' ? 'لقد أكدت البريد، تحقق الآن' : 'I verified — Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="w-full py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#032733] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#032733]">
            {isAdminDisabled
              ? (lang === 'ar' ? 'تم تعطيل حساب المشرف' : 'Admin Account Disabled')
              : (lang === 'ar' ? 'ليس لديك صلاحية دخول الإدارة' : 'Access Denied')}
          </h1>
          <p className="text-sm text-[#5d737a] leading-relaxed">
            {isAdminDisabled
              ? (lang === 'ar'
                  ? 'تم إيقاف صلاحيات هذا الحساب مؤقتاً من قِبل الأدمن الأساسي.'
                  : 'This admin account has been deactivated by the primary Super Admin.')
              : (lang === 'ar'
                  ? `الحساب (${user.email || user.phoneNumber}) ليس مسجلاً كأدمن. يرجى الدخول بحساب مشرف معتمد.`
                  : `Account (${user.email || user.phoneNumber}) does not have admin privileges. Please sign in with an authorized admin account.`)}
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تسجيل الخروج والتبديل لحساب آخر' : 'Sign Out & Switch Account'}</span>
            </button>
            <Link
              to="/"
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#032733] text-xs font-bold flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'العودة للموقع الرئيسي' : 'Back to Website'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export function SuperAdminRoute({ children }) {
  const { isSuperAdmin, adminLoading, loading } = useAuth();
  const { lang } = useLanguage();

  if (loading || adminLoading) {
    return <LoadingScreen label={lang === 'ar' ? 'جاري التحقق من صلاحية الأدمن الأساسي...' : 'Checking Super Admin privileges...'} />;
  }

  if (!isSuperAdmin) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-8 sm:p-12 text-center max-w-xl mx-auto my-8 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <Crown className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-[#032733]">
          {lang === 'ar' ? 'صلاحية الأدمن الأساسي فقط' : 'Primary Super Admin Only'}
        </h2>
        <p className="text-sm text-[#5d737a] leading-relaxed">
          {lang === 'ar'
            ? 'يمكنك التحكم الكامل في جميع محتويات الموقع والبيانات والحجوزات، لكن إدارة حسابات المشرفين وسجل النشاط متاحة فقط لحساب الأدمن الأساسي.'
            : 'You have full access to manage website content and bookings, but admin account management and audit logs are restricted to the primary Super Admin.'}
        </p>
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#032733] hover:bg-[#f0644b] text-white text-xs font-bold transition-colors"
        >
          <span>{lang === 'ar' ? 'العودة للوحة التحكم' : 'Back to Overview'}</span>
        </Link>
      </div>
    );
  }

  return children;
}
