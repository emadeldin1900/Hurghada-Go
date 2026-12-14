import { Outlet, useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { Wrench, ArrowRight, Shield } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import BottomNav from '../components/common/BottomNav';
import FloatingAiChat from '../components/chat/FloatingAiChat';
import { useSiteData } from '../context/SiteDataContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function MainLayout() {
  const { pathname } = useLocation();
  const { settings } = useSiteData();
  const { lang } = useLanguage();
  const { isAdmin } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isDedicatedChatPage = pathname === '/chat' || pathname === '/ai-chat' || pathname === '/ai-planner';
  const announcement = settings?.announcement;
  const maintenance = settings?.maintenance;
  const showAnnouncement = Boolean(
    announcement?.enabled && (lang === 'ar' ? announcement.textAr : announcement.textEn)
  );

  // Maintenance gate for non-admin visitors
  if (maintenance?.enabled && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#032733] text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white/5 border border-white/15 rounded-3xl p-8 sm:p-10 text-center space-y-5 backdrop-blur-md">
          <div className="w-16 h-16 rounded-2xl bg-[#f0644b]/20 text-[#f0644b] border border-[#f0644b]/40 flex items-center justify-center mx-auto">
            <Wrench className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {lang === 'ar' ? maintenance.titleAr : maintenance.titleEn}
          </h1>
          <p className="text-white/75 text-sm sm:text-base leading-relaxed">
            {lang === 'ar' ? maintenance.messageAr : maintenance.messageEn}
          </p>
          <div className="pt-2">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white/90 border border-white/20 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'دخول الإدارة' : 'Admin Access'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#FAF8F5] text-slate-800 antialiased selection:bg-[#f0644b] selection:text-white">
      {maintenance?.enabled && isAdmin && (
        <div className="bg-amber-500 text-[#032733] text-xs font-extrabold px-4 py-1.5 text-center z-50 flex items-center justify-center gap-3 flex-wrap">
          <span>
            {lang === 'ar'
              ? '⚠️ وضع الصيانة مفعّل حالياً (ظاهر للمشرفين فقط)'
              : '⚠️ Maintenance mode is ON (visible only to admins)'}
          </span>
          <Link to="/admin/settings" className="underline hover:opacity-80">
            {lang === 'ar' ? 'إعدادات الموقع' : 'Site Settings'}
          </Link>
        </div>
      )}

      {showAnnouncement && (
        <div
          className="text-white text-xs sm:text-sm font-bold px-4 py-2 text-center z-50 flex items-center justify-center gap-2.5 flex-wrap"
          style={{ backgroundColor: announcement.bgColor || '#f0644b' }}
        >
          <span>{lang === 'ar' ? announcement.textAr : announcement.textEn}</span>
          {announcement.linkUrl && (
            <Link
              to={announcement.linkUrl}
              className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-85"
            >
              <span>{lang === 'ar' ? announcement.linkLabelAr : announcement.linkLabelEn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      <div className="relative flex-1 flex flex-col w-full max-w-full overflow-x-hidden">
        <Navbar transparent={pathname === '/'} />
        <main className="flex-1 w-full max-w-full overflow-x-hidden pb-24 lg:pb-0">
          <Outlet />
        </main>
      </div>
      {!isDedicatedChatPage && <FloatingAiChat />}
      <Footer />
      <BottomNav />
    </div>
  );
}
