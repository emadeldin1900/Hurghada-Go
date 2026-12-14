import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Waves,
  RefreshCw,
  Crown,
  AlertCircle,
  CheckCircle2,
  LogOut,
  MailCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { GoogleIcon } from '../../components/SocialIcons';
import { isValidEmail } from '../../utils/security';

export default function AdminLoginPage() {
  const {
    user,
    isAdmin,
    isAdminDisabled,
    needsAdminVerification,
    adminLoading,
    signIn,
    signInGoogle,
    resetPassword,
    sendVerificationEmail,
    reloadUser,
    logout,
  } = useAuth();
  const { lang, toggleLang } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (!adminLoading && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [user, isAdmin, adminLoading, navigate]);

  const handleError = (err) => {
    const code = err?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return lang === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Invalid email or password.';
    }
    if (code === 'auth/too-many-requests') {
      return lang === 'ar' ? 'محاولات كثيرة جداً، انتظر قليلاً ثم أعد المحاولة.' : 'Too many attempts. Please try again later.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return lang === 'ar' ? 'تم إغلاق نافذة تسجيل الدخول بجوجل.' : 'Google sign-in popup was closed.';
    }
    return err?.message || (lang === 'ar' ? 'حدث خطأ أثناء تسجيل الدخول.' : 'Sign-in failed.');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!isValidEmail(email)) {
      setError(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(handleError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await signInGoogle();
    } catch (err) {
      setError(handleError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!isValidEmail(email)) {
      setError(lang === 'ar' ? 'أدخل البريد الإلكتروني لإرسال رابط استعادة كلمة المرور.' : 'Enter your email address.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email);
      setInfo(lang === 'ar' ? 'تم إرسال رابط إعادة تعيين كلمة المرور لبريدك الإلكتروني.' : 'Password reset email sent!');
    } catch (err) {
      setError(handleError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendVerification = async () => {
    setError('');
    setInfo('');
    try {
      await sendVerificationEmail();
      setInfo(lang === 'ar' ? 'تم إرسال رابط التأكيد إلى بريدك الإلكتروني.' : 'Verification link sent to your inbox.');
    } catch (err) {
      setError(err?.message || 'Could not send verification email.');
    }
  };

  const handleCheckVerification = async () => {
    setError('');
    setSubmitting(true);
    try {
      await reloadUser();
    } catch (err) {
      setError(err?.message || 'Refresh failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-[#032733] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Decorative glows */}
      <div className="absolute -top-32 -start-32 w-96 h-96 rounded-full bg-[#29b8b2]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -end-32 w-96 h-96 rounded-full bg-[#f0644b]/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between text-white/80 text-xs font-bold">
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>{lang === 'ar' ? 'العودة للموقع' : 'Back to Website'}</span>
          </Link>
          <button
            type="button"
            onClick={toggleLang}
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer"
          >
            {lang === 'ar' ? 'EN' : 'العربية'}
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Card Header */}
          <div className="bg-gradient-to-br from-[#032733] to-[#07384a] text-white p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#f0644b] flex items-center justify-center shadow-md">
                <Waves className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-extrabold text-lg leading-tight">
                  {lang === 'ar' ? 'لوحة تحكم جو غردقة' : 'Go Hurghada Admin'}
                </h1>
                <p className="text-[11px] text-[#ddf4f1] font-semibold uppercase tracking-wider">
                  {lang === 'ar' ? 'بوابة المشرفين الآمنة' : 'Authorized Staff Portal'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-white/80 bg-white/10 rounded-xl px-3 py-2 border border-white/10">
              <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'دخول الأدمن الأساسي والمشرفين الفرعيين فقط'
                  : 'Super Admin & authorized Sub-Admins only'}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{info}</span>
              </div>
            )}

            {/* Case: Primary admin email needs verification */}
            {user && needsAdminVerification ? (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                  <MailCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-extrabold text-[#032733]">
                    {lang === 'ar' ? 'تأكيد البريد الإلكتروني مطلوب' : 'Email Verification Required'}
                  </h2>
                  <p className="text-xs text-[#5d737a]">
                    {lang === 'ar'
                      ? `أكّد بريدك (${user.email}) ثم اضغط تحقق.`
                      : `Verify ${user.email}, then click Refresh.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSendVerification}
                  className="w-full py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-sm font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'إرسال رابط التأكيد' : 'Send Verification Link'}
                </button>
                <button
                  type="button"
                  onClick={handleCheckVerification}
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-[#ddf4f1] text-[#07384a] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${submitting ? 'animate-spin' : ''}`} />
                  <span>{lang === 'ar' ? 'تحقق الآن' : 'Refresh Status'}</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full py-2 text-xs font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
                </button>
              </div>
            ) : user && !isAdmin && !adminLoading ? (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="font-extrabold text-[#032733]">
                  {isAdminDisabled
                    ? (lang === 'ar' ? 'هذا الحساب معطّل' : 'Admin Account Disabled')
                    : (lang === 'ar' ? 'حساب غير مصرح له' : 'Not Authorized')}
                </h2>
                <p className="text-xs text-[#5d737a]">
                  {lang === 'ar'
                    ? `أنت مسجل الدخول حالياً بـ (${user.email || user.phoneNumber}) ولا يملك صلاحية إدارة.`
                    : `Signed in as ${user.email || user.phoneNumber} without active admin access.`}
                </p>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full py-2.5 rounded-xl bg-[#032733] hover:bg-[#f0644b] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تسجيل الخروج والدخول بحساب أدمن' : 'Sign Out & Switch Account'}</span>
                </button>
              </div>
            ) : mode === 'forgot' ? (
              <form onSubmit={handleForgot} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#032733] block">
                    {lang === 'ar' ? 'البريد الإلكتروني للأدمن' : 'Admin Email'}
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-slate-400 absolute start-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@domain.com"
                      className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-3 ps-10 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#032733] hover:bg-[#f0644b] text-white font-bold text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {lang === 'ar' ? 'إرسال رابط إعادة التعيين' : 'Send Reset Link'}
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); setInfo(''); }}
                  className="w-full text-xs font-bold text-[#07384a] hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}
                </button>
              </form>
            ) : (
              <>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#032733] block">
                      {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="w-4 h-4 text-slate-400 absolute start-3.5" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-3 ps-10 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#032733]">
                        {lang === 'ar' ? 'كلمة المرور' : 'Password'}
                      </label>
                      <button
                        type="button"
                        onClick={() => { setMode('forgot'); setError(''); setInfo(''); }}
                        className="text-[11px] font-bold text-[#f0644b] hover:underline cursor-pointer"
                      >
                        {lang === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <Lock className="w-4 h-4 text-slate-400 absolute start-3.5" />
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-3 ps-10 pe-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute end-3 text-slate-400 hover:text-[#032733] cursor-pointer"
                        aria-label="Toggle password"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white font-extrabold text-sm shadow-md transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? (lang === 'ar' ? 'جاري التحقق...' : 'Signing in...')
                      : (lang === 'ar' ? 'دخول لوحة التحكم' : 'Sign In to Dashboard')}
                  </button>
                </form>

                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-slate-200" />
                  <span className="bg-white px-3 text-[11px] font-bold text-slate-400 shrink-0">
                    {lang === 'ar' ? 'أو' : 'OR'}
                  </span>
                  <div className="w-full border-t border-slate-200" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#032733] font-bold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <GoogleIcon className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'الدخول بحساب Google' : 'Continue with Google'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
