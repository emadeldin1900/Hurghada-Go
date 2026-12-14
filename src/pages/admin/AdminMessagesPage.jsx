import { useEffect, useState, useCallback } from 'react';
import { Mail, Send, Trash2, Download, Loader2, Store } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { INQUIRY_STATUSES } from '../../config/adminConfig';
import { ConfirmModal } from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

export default function AdminMessagesPage() {
  const { lang } = useLanguage();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [tab, setTab] = useState('inquiries');
  const [inquiries, setInquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'inquiry'|'subscriber', item }
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [inq, subs] = await Promise.all([
        contentService.getInquiries(),
        contentService.getNewsletterSubscribers(),
      ]);
      setInquiries(inq);
      setSubscribers(subs);
    } catch (err) {
      showToast(err?.message || 'Failed to load messages', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInquiryStatus = async (id, status) => {
    try {
      await contentService.updateInquiryStatus(id, status, adminProfile);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      showToast(lang === 'ar' ? 'تم تحديث حالة الرسالة.' : 'Inquiry status updated.');
    } catch (err) {
      showToast(err?.message || 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'inquiry') {
        await contentService.deleteInquiry(deleteTarget.item.id, adminProfile);
        setInquiries((prev) => prev.filter((i) => i.id !== deleteTarget.item.id));
      } else {
        await contentService.deleteNewsletterSubscriber(deleteTarget.item.id, adminProfile, deleteTarget.item.email);
        setSubscribers((prev) => prev.filter((s) => s.id !== deleteTarget.item.id));
      }
      showToast(lang === 'ar' ? 'تم الحذف بنجاح.' : 'Deleted successfully.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const exportSubscribersCsv = () => {
    const csv = ['Email,Language,Subscribed At', ...subscribers.map((s) => `"${s.email}","${s.lang || 'en'}","${s.createdAt || ''}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `go-hurghada-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733]">
            {lang === 'ar' ? 'الرسائل والنشرة البريدية' : 'Messages & Subscribers'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'إدارة رسائل الدعم وطلبات الشراكة ومشتركي النشرة البريدية.'
              : 'Manage support messages, partner applications, and newsletter subscribers.'}
          </p>
        </div>
        {tab === 'subscribers' && (
          <button
            type="button"
            onClick={exportSubscribersCsv}
            className="px-4 py-2.5 rounded-xl bg-[#032733] hover:bg-[#f0644b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تصدير المشتركين CSV' : 'Export CSV'}</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 w-fit">
        <button
          type="button"
          onClick={() => setTab('inquiries')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === 'inquiries' ? 'bg-[#032733] text-white' : 'text-[#5d737a] hover:bg-slate-100'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>{lang === 'ar' ? `الرسائل والطلبات (${inquiries.length})` : `Inquiries (${inquiries.length})`}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('subscribers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === 'subscribers' ? 'bg-[#032733] text-white' : 'text-[#5d737a] hover:bg-slate-100'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>{lang === 'ar' ? `النشرة البريدية (${subscribers.length})` : `Subscribers (${subscribers.length})`}</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl p-16 flex items-center justify-center border border-slate-200/80 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : tab === 'inquiries' ? (
        inquiries.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center text-sm text-[#5d737a] border border-slate-200/80">
            {lang === 'ar' ? 'لا توجد رسائل أو طلبات شراكة حالياً.' : 'No inquiries received yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {inquiries.map((inq) => (
              <div key={inq.id} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ddf4f1] text-[#07384a] text-[10px] font-bold uppercase">
                        {inq.type === 'partner' && <Store className="w-3 h-3" />}
                        {inq.type}
                      </span>
                      <h3 className="font-extrabold text-[#032733] text-sm sm:text-base">
                        {inq.businessName ? `${inq.businessName} — ` : ''}{inq.name || inq.email}
                      </h3>
                    </div>
                    <p className="text-xs text-[#5d737a]">
                      <a href={`mailto:${inq.email}`} className="underline hover:text-[#f0644b]">{inq.email}</a>
                      {inq.phone ? ` · ${inq.phone}` : ''}
                      {inq.createdAt ? ` · ${new Date(inq.createdAt).toLocaleString()}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={inq.status || 'new'}
                      onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-slate-200 text-xs font-bold focus:outline-none"
                    >
                      {INQUIRY_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>{lang === 'ar' ? s.labelAr : s.labelEn}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: 'inquiry', item: inq })}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 bg-[#FAF8F5] p-3.5 rounded-2xl whitespace-pre-wrap leading-relaxed">
                  {inq.message}
                </p>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {subscribers.length === 0 ? (
            <p className="py-16 text-center text-sm text-[#5d737a]">
              {lang === 'ar' ? 'لا يوجد مشتركون حتى الآن.' : 'No newsletter subscribers yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-[#5d737a] text-[11px] uppercase">
                  <tr>
                    <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</th>
                    <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'اللغة' : 'Language'}</th>
                    <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'تاريخ الاشتراك' : 'Subscribed At'}</th>
                    <th className="px-4 py-3 text-end font-extrabold">{lang === 'ar' ? 'حذف' : 'Delete'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subscribers.map((s) => (
                    <tr key={s.id} className="hover:bg-[#FAF8F5]/80">
                      <td className="px-4 py-3 font-bold text-[#032733]">{s.email}</td>
                      <td className="px-4 py-3 uppercase text-xs font-bold text-[#5d737a]">{s.lang || 'en'}</td>
                      <td className="px-4 py-3 text-xs text-[#5d737a]">
                        {s.createdAt ? new Date(s.createdAt).toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'subscriber', item: s })}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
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
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        title={lang === 'ar' ? 'تأكيد الحذف؟' : 'Confirm deletion?'}
        message={deleteTarget ? `${deleteTarget.item.email || deleteTarget.item.id}` : ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
