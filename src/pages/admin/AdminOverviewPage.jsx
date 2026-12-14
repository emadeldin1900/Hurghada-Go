import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Layers,
  CalendarCheck,
  Wallet,
  Users,
  Mail,
  MessageSquareQuote,
  UserCog,
  Plus,
  Settings,
  Database,
  ArrowRight,
  Compass,
  Loader2,
  Star,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { adminService } from '../../services/firebase/adminService';
import { BOOKING_STATUSES } from '../../config/adminConfig';
import { StatCard, ConfirmModal } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

export default function AdminOverviewPage() {
  const { lang } = useLanguage();
  const { places, categories, experiences, reviews, refreshSiteData } = useSiteData();
  const { isSuperAdmin, adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [adminsCount, setAdminsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const [bk, us, sb, inq] = await Promise.all([
        contentService.getAllBookings().catch(() => []),
        contentService.getUsers().catch(() => []),
        contentService.getNewsletterSubscribers().catch(() => []),
        contentService.getInquiries().catch(() => []),
      ]);
      setBookings(bk);
      setUsers(us);
      setSubscribers(sb);
      setInquiries(inq);

      if (isSuperAdmin) {
        const list = await adminService.listAdmins().catch(() => []);
        setAdminsCount(list.length);
      }
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleSeedDataset = async () => {
    setSyncing(true);
    try {
      const result = await contentService.seedDefaultDataset(adminProfile);
      await refreshSiteData();
      showToast(
        lang === 'ar'
          ? `تمت مزامنة ${result.places} مكان و${result.categories} تصنيف بنجاح!`
          : `Synced ${result.places} places, ${result.categories} categories & defaults!`
      );
      setSyncModalOpen(false);
    } catch (err) {
      showToast(err?.message || 'Sync failed', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const featuredCount = places.filter((p) => p.featured).length;
  const activeRevenue = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;

  const statusCounts = BOOKING_STATUSES.map((st) => ({
    ...st,
    count: bookings.filter((b) => (b.status || 'confirmed') === st.id).length,
  }));
  const maxBookingBar = Math.max(1, ...statusCounts.map((s) => s.count));

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733] tracking-tight">
            {lang === 'ar' ? 'نظرة عامة على الموقع' : 'Dashboard Overview'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'ملخص حي لكل الأماكن، الحجوزات، المحتوى والعملاء في جو غردقة.'
              : 'Live summary of destinations, bookings, content, and travelers on Go Hurghada.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSyncModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#ddf4f1] border border-slate-200 text-[#07384a] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Database className="w-4 h-4 text-[#29b8b2]" />
            <span>{lang === 'ar' ? 'مزامنة البيانات الافتراضية' : 'Sync Default Data'}</span>
          </button>
          <Link
            to="/admin/places"
            className="px-4 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إضافة مكان جديد' : 'Add Place'}</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard
          icon={MapPin}
          accent="navy"
          label={lang === 'ar' ? 'إجمالي الأماكن' : 'Total Places'}
          value={places.length}
          sublabel={lang === 'ar' ? `${featuredCount} مميز بالرئيسية` : `${featuredCount} featured`}
        />
        <StatCard
          icon={CalendarCheck}
          accent="coral"
          label={lang === 'ar' ? 'الحجوزات' : 'Bookings'}
          value={loading ? '…' : bookings.length}
          sublabel={lang === 'ar' ? `${statusCounts.find((s) => s.id === 'confirmed')?.count || 0} مؤكد` : `${statusCounts.find((s) => s.id === 'confirmed')?.count || 0} confirmed`}
        />
        <StatCard
          icon={Wallet}
          accent="emerald"
          label={lang === 'ar' ? 'إجمالي الإيرادات (EGP)' : 'Revenue (EGP)'}
          value={loading ? '…' : activeRevenue.toLocaleString()}
          sublabel={lang === 'ar' ? 'المؤكدة والمكتملة' : 'Confirmed & completed'}
        />
        <StatCard
          icon={Users}
          accent="teal"
          label={lang === 'ar' ? 'المستخدمون المسجلون' : 'Registered Users'}
          value={loading ? '…' : users.length}
          sublabel={lang === 'ar' ? `${subscribers.length} مشترك بالنشرة` : `${subscribers.length} newsletter subs`}
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard icon={Layers} accent="teal" label={lang === 'ar' ? 'التصنيفات' : 'Categories'} value={categories.length} />
        <StatCard icon={Compass} accent="amber" label={lang === 'ar' ? 'التجارب المميزة' : 'Experiences'} value={experiences.length} />
        <StatCard icon={MessageSquareQuote} accent="emerald" label={lang === 'ar' ? 'آراء المسافرين' : 'Reviews'} value={reviews.length} />
        {isSuperAdmin ? (
          <StatCard
            icon={UserCog}
            accent="rose"
            label={lang === 'ar' ? 'حسابات المشرفين' : 'Admin Accounts'}
            value={loading ? '…' : adminsCount}
            sublabel={lang === 'ar' ? 'الأدمن الأساسي + الفرعيين' : 'Super & sub-admins'}
          />
        ) : (
          <StatCard
            icon={Mail}
            accent="rose"
            label={lang === 'ar' ? 'رسائل جديدة' : 'New Inquiries'}
            value={loading ? '…' : newInquiries}
            sublabel={lang === 'ar' ? `من إجمالي ${inquiries.length}` : `of ${inquiries.length} total`}
          />
        )}
      </div>

      {/* Main Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Booking Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-[#032733] text-base">
              {lang === 'ar' ? 'توزيع الحجوزات حسب الحالة' : 'Bookings by Status'}
            </h2>
            <Link to="/admin/bookings" className="text-xs font-bold text-[#f0644b] hover:underline flex items-center gap-1">
              <span>{lang === 'ar' ? 'إدارة' : 'Manage'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {statusCounts.map((st) => {
              const barColor =
                st.color === 'amber'
                  ? 'bg-amber-400'
                  : st.color === 'rose'
                    ? 'bg-rose-500'
                    : st.color === 'cyan'
                      ? 'bg-[#29b8b2]'
                      : 'bg-emerald-500';
              const widthPct = Math.round((st.count / maxBookingBar) * 100);
              return (
                <div key={st.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#032733]">{lang === 'ar' ? st.labelAr : st.labelEn}</span>
                    <span className="text-[#5d737a]">{st.count}</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barColor} transition-all duration-500`} style={{ width: `${st.count ? Math.max(6, widthPct) : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Links */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
            <Link
              to="/admin/settings"
              className="p-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#ddf4f1] border border-slate-200/70 text-xs font-bold text-[#032733] flex items-center gap-2 transition-colors"
            >
              <Settings className="w-4 h-4 text-[#29b8b2]" />
              <span>{lang === 'ar' ? 'إعدادات الموقع' : 'Site Settings'}</span>
            </Link>
            {isSuperAdmin ? (
              <Link
                to="/admin/admins"
                className="p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-900 flex items-center gap-2 transition-colors"
              >
                <UserCog className="w-4 h-4 text-amber-600" />
                <span>{lang === 'ar' ? 'إضافة مشرف' : 'Manage Admins'}</span>
              </Link>
            ) : (
              <Link
                to="/admin/messages"
                className="p-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#ddf4f1] border border-slate-200/70 text-xs font-bold text-[#032733] flex items-center gap-2 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#f0644b]" />
                <span>{lang === 'ar' ? 'الرسائل والنشرة' : 'Messages'}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-[#032733] text-base">
              {lang === 'ar' ? 'أحدث الحجوزات' : 'Recent Bookings'}
            </h2>
            <Link to="/admin/bookings" className="text-xs font-bold text-[#f0644b] hover:underline flex items-center gap-1">
              <span>{lang === 'ar' ? 'عرض الكل' : 'View all'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-10 flex items-center justify-center text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#5d737a]">
              {lang === 'ar' ? 'لا توجد حجوزات حتى الآن.' : 'No bookings recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {bookings.slice(0, 6).map((bk) => (
                <div key={bk.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="min-w-0">
                    <p className="font-bold text-[#032733] truncate">
                      {lang === 'ar' && bk.placeNameAr ? bk.placeNameAr : bk.placeName}
                    </p>
                    <p className="text-[11px] text-[#5d737a]">
                      {bk.date} · {bk.guests} {lang === 'ar' ? 'أفراد' : 'guests'} · {bk.customerEmail || bk.userId}
                    </p>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="font-extrabold text-[#032733]">
                      {Number(bk.totalPrice || 0).toLocaleString()} {bk.currency || 'EGP'}
                    </p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ddf4f1] text-[#07384a]">
                      {bk.status || 'confirmed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Featured Places Preview */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-[#032733] text-base">
            {lang === 'ar' ? 'الأماكن المميزة في الصفحة الرئيسية' : 'Homepage Featured Places'}
          </h2>
          <Link to="/admin/places" className="text-xs font-bold text-[#f0644b] hover:underline flex items-center gap-1">
            <span>{lang === 'ar' ? 'إدارة الأماكن' : 'Manage places'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {places.filter((p) => p.featured).slice(0, 6).map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F5] border border-slate-200/70">
              <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-200" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#032733] truncate">{lang === 'ar' ? p.nameAr : p.name}</p>
                <p className="text-[11px] text-[#5d737a] truncate">{lang === 'ar' ? p.areaAr : p.area}</p>
                <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600 mt-0.5">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{p.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={syncModalOpen}
        danger={false}
        loading={syncing}
        title={lang === 'ar' ? 'مزامنة البيانات الافتراضية على Firestore' : 'Sync Default Dataset to Firestore'}
        message={
          lang === 'ar'
            ? 'سيتم رفع أو تحديث الأماكن والتصنيفات والتجارب المميزة وآراء المسافرين والإعدادات الافتراضية داخل قاعدة بيانات Firestore دون حذف أي عناصر إضافية قمت بإنشائها.'
            : 'This writes/merges the default places, categories, experiences, reviews, and site settings into Firestore without deleting your custom entries.'
        }
        confirmLabel={lang === 'ar' ? 'مزامنة الآن' : 'Sync Now'}
        onConfirm={handleSeedDataset}
        onCancel={() => setSyncModalOpen(false)}
      />
    </div>
  );
}
