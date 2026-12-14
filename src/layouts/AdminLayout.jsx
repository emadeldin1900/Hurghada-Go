import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Layers,
  Compass,
  MessageSquareQuote,
  CalendarCheck,
  Users,
  Mail,
  Settings,
  UserCog,
  ClipboardList,
  Waves,
  Globe,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Crown,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { getRoleLabel } from '../config/adminConfig';
import { AdminToastProvider, useAdminToast } from '../components/admin/AdminToast';

function AdminShell() {
  const { user, adminProfile, isSuperAdmin, logout } = useAuth();
  const { lang, toggleLang, isRtl } = useLanguage();
  const { refreshSiteData } = useSiteData();
  const { showToast } = useAdminToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshSiteData();
      showToast(lang === 'ar' ? 'تم تحديث بيانات الموقع.' : 'Site data refreshed.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navGroups = [
    {
      title: lang === 'ar' ? 'الرئيسية' : 'Overview',
      items: [
        { to: '/admin', end: true, icon: LayoutDashboard, label: lang === 'ar' ? 'نظرة عامة' : 'Dashboard' },
      ],
    },
    {
      title: lang === 'ar' ? 'محتوى الموقع' : 'Website Content',
      items: [
        { to: '/admin/places', icon: MapPin, label: lang === 'ar' ? 'الأماكن والوجهات' : 'Places' },
        { to: '/admin/categories', icon: Layers, label: lang === 'ar' ? 'التصنيفات' : 'Categories' },
        { to: '/admin/experiences', icon: Compass, label: lang === 'ar' ? 'التجارب المميزة' : 'Experiences' },
        { to: '/admin/reviews', icon: MessageSquareQuote, label: lang === 'ar' ? 'آراء المسافرين' : 'Reviews' },
        { to: '/admin/settings', icon: Settings, label: lang === 'ar' ? 'إعدادات ومحتوى الموقع' : 'Site Settings' },
      ],
    },
    {
      title: lang === 'ar' ? 'التشغيل والعملاء' : 'Operations',
      items: [
        { to: '/admin/bookings', icon: CalendarCheck, label: lang === 'ar' ? 'الحجوزات' : 'Bookings' },
        { to: '/admin/users', icon: Users, label: lang === 'ar' ? 'المستخدمون' : 'Users' },
        { to: '/admin/messages', icon: Mail, label: lang === 'ar' ? 'الرسائل والنشرة' : 'Messages & Subs' },
      ],
    },
    // Super Admin ONLY section — hidden completely for Sub-Admins
    ...(isSuperAdmin
      ? [
          {
            title: lang === 'ar' ? 'إدارة الصلاحيات' : 'Super Admin',
            items: [
              { to: '/admin/admins', icon: UserCog, label: lang === 'ar' ? 'حسابات المشرفين' : 'Admin Accounts' },
              { to: '/admin/logs', icon: ClipboardList, label: lang === 'ar' ? 'سجل النشاط' : 'Activity Log' },
            ],
          },
        ]
      : []),
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#032733] text-white">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
        <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#f0644b] flex items-center justify-center shrink-0 shadow-md">
            <Waves className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-base block truncate leading-tight">
              {lang === 'ar' ? 'جو غردقة' : 'Go Hurghada'}
            </span>
            <span className="text-[10px] text-[#29b8b2] font-bold uppercase tracking-wider block">
              {lang === 'ar' ? 'لوحة الإدارة' : 'Admin Studio'}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Badge */}
      <div className="px-4 pt-4">
        <div
          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border text-xs ${
            isSuperAdmin
              ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
              : 'bg-[#29b8b2]/15 border-[#29b8b2]/30 text-cyan-200'
          }`}
        >
          {isSuperAdmin ? <Crown className="w-4 h-4 shrink-0 text-amber-300" /> : <Shield className="w-4 h-4 shrink-0 text-[#29b8b2]" />}
          <div className="min-w-0">
            <span className="font-extrabold block truncate">{getRoleLabel(adminProfile?.role, lang)}</span>
            <span className="text-[10px] opacity-80 block truncate">{adminProfile?.displayName || user?.email}</span>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-white/40 mb-2">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      isActive
                        ? 'bg-[#f0644b] text-white shadow-md shadow-[#f0644b]/25'
                        : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-white/10 space-y-1.5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#ddf4f1] hover:bg-white/10 transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-[#29b8b2]" />
          <span>{lang === 'ar' ? 'معاينة الموقع الحي' : 'View Live Website'}</span>
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-e border-slate-200">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="w-72 max-w-[85vw] h-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#032733] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-[#032733] truncate">
                {lang === 'ar' ? 'مرحباً، ' : 'Welcome, '}
                {adminProfile?.displayName || user?.displayName || user?.email}
              </p>
              <p className="text-[11px] text-[#5d737a] truncate hidden sm:block">
                {isSuperAdmin
                  ? (lang === 'ar' ? 'صلاحية كاملة على الموقع وحسابات المشرفين' : 'Full website & admin account control')
                  : (lang === 'ar' ? 'تحكم كامل بالموقع (بدون إنشاء حسابات مشرفين)' : 'Full website control (admin accounts restricted)')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              className="p-2 rounded-xl bg-[#FAF8F5] hover:bg-[#ddf4f1] border border-slate-200 text-[#07384a] transition-colors cursor-pointer"
              title={lang === 'ar' ? 'تحديث البيانات' : 'Refresh Data'}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-slate-200 border border-slate-200 text-[#032733] text-xs font-bold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
            </button>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#032733] hover:bg-[#f0644b] text-white text-xs font-bold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'الموقع' : 'Live Site'}</span>
            </Link>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdminToastProvider>
      <AdminShell />
    </AdminToastProvider>
  );
}
