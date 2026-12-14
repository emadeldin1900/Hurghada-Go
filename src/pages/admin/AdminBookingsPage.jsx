import { useEffect, useState, useMemo, useCallback } from 'react';
import { Search, Download, Trash2, Eye, Loader2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { BOOKING_STATUSES } from '../../config/adminConfig';
import { AdminModal, ConfirmModal } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

export default function AdminBookingsPage() {
  const { lang } = useLanguage();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailBooking, setDetailBooking] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const list = await contentService.getAllBookings();
      setBookings(list);
    } catch (err) {
      showToast(err?.message || 'Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && (b.status || 'confirmed') !== statusFilter) return false;
      if (!q) return true;
      return (
        String(b.id || '').toLowerCase().includes(q) ||
        String(b.placeName || '').toLowerCase().includes(q) ||
        String(b.placeNameAr || '').includes(query.trim()) ||
        String(b.customerEmail || '').toLowerCase().includes(q) ||
        String(b.customerName || '').toLowerCase().includes(q) ||
        String(b.userId || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, query, statusFilter]);

  const handleStatusChange = async (bookingId, status) => {
    try {
      await contentService.updateBookingStatus(bookingId, status, adminProfile);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
      showToast(lang === 'ar' ? 'تم تحديث حالة الحجز.' : 'Booking status updated.');
    } catch (err) {
      showToast(err?.message || 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await contentService.deleteBooking(deleteTarget.id, adminProfile);
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      showToast(lang === 'ar' ? 'تم حذف الحجز.' : 'Booking deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    const headers = ['ID', 'Place', 'Date', 'Guests', 'Total', 'Currency', 'Status', 'Customer Name', 'Customer Email', 'User ID', 'Created At'];
    const rows = filtered.map((b) => [
      b.id,
      b.placeName,
      b.date,
      b.guests,
      b.totalPrice,
      b.currency || 'EGP',
      b.status || 'confirmed',
      b.customerName || '',
      b.customerEmail || '',
      b.userId || 'guest',
      b.createdAt || '',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `go-hurghada-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusBadge = (status) => {
    const st = BOOKING_STATUSES.find((s) => s.id === status) || BOOKING_STATUSES[1];
    if (st.color === 'amber') return 'bg-amber-100 text-amber-800';
    if (st.color === 'rose') return 'bg-rose-100 text-rose-700';
    if (st.color === 'cyan') return 'bg-cyan-100 text-cyan-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  const totalRevenue = filtered
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733]">
            {lang === 'ar' ? 'إدارة الحجوزات' : 'Bookings & Reservations'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? `${filtered.length} حجز · الإيرادات النشطة: ${totalRevenue.toLocaleString()} ج.م`
              : `${filtered.length} bookings · Active revenue: ${totalRevenue.toLocaleString()} EGP`}
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="px-4 py-2.5 rounded-xl bg-[#032733] hover:bg-[#f0644b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'بحث برقم الحجز، المكان، أو الإيميل...' : 'Search by ID, place, or email...'}
            className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-2.5 ps-10 pe-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none"
        >
          <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>{lang === 'ar' ? s.labelAr : s.labelEn}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#5d737a]">
            {lang === 'ar' ? 'لا توجد حجوزات مطابقة.' : 'No bookings found.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[#5d737a] text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'المكان' : 'Place'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الأفراد' : 'Guests'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="px-4 py-3 text-end font-extrabold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((bk) => (
                  <tr key={bk.id} className="hover:bg-[#FAF8F5]/80">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#032733]">{lang === 'ar' && bk.placeNameAr ? bk.placeNameAr : bk.placeName}</p>
                      <p className="text-[10px] font-mono text-slate-400">{bk.id}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-[#032733]">{bk.customerName || (bk.userId === 'guest' ? (lang === 'ar' ? 'زائر' : 'Guest') : '—')}</p>
                      <p className="text-[11px] text-[#5d737a]">{bk.customerEmail || bk.userId}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium">{bk.date}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{bk.guests}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-extrabold text-[#032733]">
                      {Number(bk.totalPrice || 0).toLocaleString()} {bk.currency || 'EGP'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={bk.status || 'confirmed'}
                        onChange={(e) => handleStatusChange(bk.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border-0 cursor-pointer focus:outline-none ${statusBadge(bk.status)}`}
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s.id} value={s.id}>{lang === 'ar' ? s.labelAr : s.labelEn}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailBooking(bk)}
                          className="p-2 rounded-lg bg-[#ddf4f1] text-[#07384a] hover:bg-[#29b8b2] hover:text-white cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(bk)}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={Boolean(detailBooking)}
        title={lang === 'ar' ? 'تفاصيل الحجز' : 'Booking Details'}
        subtitle={detailBooking?.id}
        onClose={() => setDetailBooking(null)}
      >
        {detailBooking && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            {[
              [lang === 'ar' ? 'المكان' : 'Place', detailBooking.placeNameAr ? `${detailBooking.placeNameAr} (${detailBooking.placeName})` : detailBooking.placeName],
              [lang === 'ar' ? 'التاريخ' : 'Date', detailBooking.date],
              [lang === 'ar' ? 'عدد الأفراد' : 'Guests', detailBooking.guests],
              [lang === 'ar' ? 'الإجمالي' : 'Total', `${Number(detailBooking.totalPrice || 0).toLocaleString()} ${detailBooking.currency || 'EGP'}`],
              [lang === 'ar' ? 'الحالة' : 'Status', detailBooking.status || 'confirmed'],
              [lang === 'ar' ? 'الاسم' : 'Customer Name', detailBooking.customerName || '—'],
              [lang === 'ar' ? 'البريد الإلكتروني' : 'Email', detailBooking.customerEmail || '—'],
              [lang === 'ar' ? 'الهاتف' : 'Phone', detailBooking.customerPhone || '—'],
              ['User ID', detailBooking.userId || 'guest'],
              [lang === 'ar' ? 'تاريخ الإنشاء' : 'Created At', detailBooking.createdAt ? new Date(detailBooking.createdAt).toLocaleString() : '—'],
            ].map(([label, val]) => (
              <div key={label} className="p-3 rounded-xl bg-[#FAF8F5] border border-slate-200/70">
                <span className="text-[11px] font-bold text-[#5d737a] block">{label}</span>
                <span className="font-bold text-[#032733] break-all">{val}</span>
              </div>
            ))}
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'حذف الحجز؟' : 'Delete booking?'}
        message={deleteTarget ? `${deleteTarget.id} — ${deleteTarget.placeName}` : ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
