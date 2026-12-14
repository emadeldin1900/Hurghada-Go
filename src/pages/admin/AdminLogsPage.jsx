import { useEffect, useState, useCallback } from 'react';
import { ClipboardList, Loader2, RefreshCw, Crown, Shield } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { contentService } from '../../services/firebase/contentService';
import { ADMIN_ROLES } from '../../config/adminConfig';
import { useAdminToast } from '../../components/admin/AdminToast';

export default function AdminLogsPage() {
  const { lang } = useLanguage();
  const { showToast } = useAdminToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const list = await contentService.getAuditLogs(150);
      setLogs(list);
    } catch (err) {
      showToast(err?.message || 'Failed to load audit logs', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733] flex items-center gap-2.5">
            <ClipboardList className="w-7 h-7 text-[#29b8b2]" />
            <span>{lang === 'ar' ? 'سجل نشاط المشرفين' : 'Admin Activity Log'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'سجل غير قابل للتعديل أو الحذف لكل العمليات التي تمت داخل لوحة التحكم (متاح للأدمن الأساسي فقط).'
              : 'Append-only audit trail of admin actions (visible to Super Admin only).'}
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#032733] hover:bg-[#ddf4f1] flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#5d737a]">
            {lang === 'ar' ? 'لا يوجد نشاط مسجل بعد.' : 'No activity recorded yet.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[#5d737a] text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'المنفّذ' : 'Actor'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الإجراء' : 'Action'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'القسم' : 'Target'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'التفاصيل' : 'Summary'}</th>
                  <th className="px-4 py-3 text-start font-extrabold">{lang === 'ar' ? 'الوقت' : 'Time'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF8F5]/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {log.actorRole === ADMIN_ROLES.SUPER_ADMIN ? (
                          <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        ) : (
                          <Shield className="w-3.5 h-3.5 text-[#29b8b2] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-[#032733] text-xs truncate">{log.actorName}</p>
                          <p className="text-[10px] text-[#5d737a] truncate">{log.actorEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full bg-[#ddf4f1] text-[#07384a] text-[10px] font-bold font-mono">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#5d737a] whitespace-nowrap">{log.targetCollection}</td>
                    <td className="px-4 py-3 text-xs text-[#032733] max-w-[300px]">{log.summary}</td>
                    <td className="px-4 py-3 text-[11px] text-[#5d737a] whitespace-nowrap">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
