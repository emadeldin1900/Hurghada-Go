import { useState } from 'react';
import {
  X,
  Mail,
  PhoneCall,
  CalendarCheck,
  ShieldAlert,
  Store,
  Copy,
  Check,
  ExternalLink,
  LifeBuoy,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { contentService } from '../../services/firebase/contentService';

const ICON_MAP = {
  CalendarCheck,
  LifeBuoy,
  Store,
  ShieldAlert,
  Mail,
  PhoneCall,
};

const COLOR_MAP = {
  emerald: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  cyan: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
  amber: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  rose: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
};

export default function SupportModal({ isOpen, onClose }) {
  const { lang } = useLanguage();
  const { settings } = useSiteData();
  const [copiedEmail, setCopiedEmail] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', type: 'support', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const supportChannels = settings?.supportChannels || [];
  const contact = settings?.contact || {};

  const handleCopy = (email) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(''), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSending(true);
    try {
      await contentService.submitInquiry(form);
      setSent(true);
      setForm({ name: '', email: '', phone: '', type: 'support', message: '' });
    } catch (err) {
      setFormError(err.message || (lang === 'ar' ? 'تعذر إرسال الرسالة.' : 'Could not send message.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-[#032733]/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#032733] text-white p-5 sm:p-6 flex items-start justify-between relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#f0644b]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-1.5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#ddf4f1] text-[11px] font-bold border border-white/15">
              <Mail className="w-3.5 h-3.5 text-[#29b8b2]" />
              <span>{lang === 'ar' ? 'فريق الدعم الرسمي' : 'Official Support Desk'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {lang === 'ar' ? 'مركز المساعدة وخدمة العملاء' : 'Help & Customer Support Desk'}
            </h3>
            <p className="text-xs sm:text-sm text-white/75 max-w-md">
              {lang === 'ar'
                ? 'يسعدنا تواصلك دائماً! اختر القسم المناسب أو أرسل رسالة مباشرة لفريقنا.'
                : 'We are here to help! Reach out directly to our desks or send a message.'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer relative z-10 shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Switcher Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-3 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => { setShowForm(false); setSent(false); }}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-colors cursor-pointer ${
              !showForm ? 'bg-white text-[#032733] border border-b-0 border-slate-200' : 'text-slate-500 hover:text-[#032733]'
            }`}
          >
            {lang === 'ar' ? 'قنوات الدعم' : 'Support Channels'}
          </button>
          <button
            type="button"
            onClick={() => { setShowForm(true); setSent(false); }}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
              showForm ? 'bg-white text-[#032733] border border-b-0 border-slate-200' : 'text-slate-500 hover:text-[#032733]'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-[#f0644b]" />
            <span>{lang === 'ar' ? 'أرسل رسالة مباشرة' : 'Send Direct Message'}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {showForm ? (
            sent ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-extrabold text-[#032733]">
                  {lang === 'ar' ? 'تم استلام رسالتك بنجاح!' : 'Message received!'}
                </h4>
                <p className="text-xs text-emerald-800">
                  {lang === 'ar'
                    ? 'سيتواصل معك فريق الدعم في أقرب وقت ممكن عبر البريد الإلكتروني.'
                    : 'Our support team will review your message and reply shortly.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {formError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full name'}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                  <input
                    type="email"
                    required
                    placeholder={lang === 'ar' ? 'البريد الإلكتروني' : 'Email address'}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={lang === 'ar' ? 'رقم الهاتف (اختياري)' : 'Phone (optional)'}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  >
                    <option value="support">{lang === 'ar' ? 'دعم فني / عام' : 'General Support'}</option>
                    <option value="booking">{lang === 'ar' ? 'استفسار حجز' : 'Booking Inquiry'}</option>
                    <option value="partner">{lang === 'ar' ? 'شراكة عمل' : 'Business Partnership'}</option>
                  </select>
                </div>
                <textarea
                  rows={4}
                  required
                  placeholder={lang === 'ar' ? 'اكتب رسالتك هنا...' : 'How can we help you?'}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? (lang === 'ar' ? 'جاري الإرسال...' : 'Sending...') : (lang === 'ar' ? 'إرسال الرسالة' : 'Send Message')}</span>
                </button>
              </form>
            )
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3.5">
                {supportChannels.map((ch) => {
                  const Icon = ICON_MAP[ch.iconKey] || Mail;
                  const colorClass = COLOR_MAP[ch.colorKey] || COLOR_MAP.cyan;
                  const isCopied = copiedEmail === ch.email;
                  return (
                    <div
                      key={ch.id}
                      className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 hover:border-[#29b8b2]/50 transition-all hover:shadow-xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colorClass} shrink-0`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-sm sm:text-base text-[#032733]">
                              {lang === 'ar' ? ch.titleAr : ch.titleEn}
                            </h4>
                            <p className="text-xs text-[#5d737a] mt-0.5 line-clamp-2">
                              {lang === 'ar' ? ch.descAr : ch.descEn}
                            </p>
                          </div>
                        </div>
                        <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 shrink-0">
                          {lang === 'ar' ? ch.badgeAr : ch.badgeEn}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60 text-xs">
                        <div className="flex items-center gap-2 font-mono font-bold text-[#07384a]">
                          <Mail className="w-4 h-4 text-[#29b8b2]" />
                          <span>{ch.email}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(ch.email)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors font-medium text-[11px] cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700 font-bold">{lang === 'ar' ? 'تم النسخ' : 'Copied'}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                                <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                              </>
                            )}
                          </button>

                          <a
                            href={`mailto:${ch.email}`}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#032733] hover:bg-[#f0644b] text-white transition-colors font-bold text-[11px]"
                          >
                            <span>{lang === 'ar' ? 'مراسلة الآن' : 'Send Email'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Emergency Hotlines Box */}
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
                <div className="flex items-center gap-2 text-rose-800 font-extrabold text-xs uppercase tracking-wider">
                  <PhoneCall className="w-4 h-4 text-rose-600" />
                  <span>{lang === 'ar' ? 'أرقام الطوارئ السريعة بالبحر الأحمر' : 'Quick Emergency Hotlines'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-rose-100 flex flex-col">
                    <span className="text-slate-500 text-[10px]">{lang === 'ar' ? 'شرطة السياحة' : 'Tourist Police'}</span>
                    <a href={`tel:${contact.touristPolice || '126'}`} className="text-rose-700 font-extrabold text-sm hover:underline">
                      {contact.touristPolice || '126'}
                    </a>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-rose-100 flex flex-col">
                    <span className="text-slate-500 text-[10px]">{lang === 'ar' ? 'الإسعاف المصري' : 'Ambulance'}</span>
                    <a href={`tel:${contact.ambulance || '123'}`} className="text-rose-700 font-extrabold text-sm hover:underline">
                      {contact.ambulance || '123'}
                    </a>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-rose-100 flex flex-col">
                    <span className="text-slate-500 text-[10px]">{lang === 'ar' ? 'غرفة عمليات المحافظة' : 'Red Sea Hotline'}</span>
                    <a href={`tel:${String(contact.redSeaHotline || '+20653400000').replace(/\s/g, '')}`} className="text-rose-700 font-extrabold text-sm hover:underline">
                      {contact.redSeaHotline || '+20 65 340 0000'}
                    </a>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>{lang === 'ar' ? contact.addressAr : contact.addressEn}</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
