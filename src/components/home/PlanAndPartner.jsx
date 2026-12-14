import { useState } from 'react';
import { Store, Send, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { contentService } from '../../services/firebase/contentService';

export default function PlanAndPartner() {
  const { lang, t } = useLanguage();
  const { settings } = useSiteData();

  const partner = settings?.sections?.partner || {};
  const newsletter = settings?.sections?.newsletter || {};
  const contact = settings?.contact || {};

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState('');

  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerForm, setPartnerForm] = useState({ name: '', businessName: '', email: '', phone: '', message: '' });
  const [partnerSending, setPartnerSending] = useState(false);
  const [partnerSent, setPartnerSent] = useState(false);
  const [partnerError, setPartnerError] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubError('');
    setSubmitting(true);
    try {
      await contentService.subscribeNewsletter(email, lang);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      setSubError(err.message || (lang === 'ar' ? 'تعذر الاشتراك حالياً.' : 'Unable to subscribe right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    setPartnerError('');
    setPartnerSending(true);
    try {
      await contentService.submitInquiry({ ...partnerForm, type: 'partner' });
      setPartnerSent(true);
      setPartnerForm({ name: '', businessName: '', email: '', phone: '', message: '' });
    } catch (err) {
      setPartnerError(err.message || (lang === 'ar' ? 'تعذر إرسال الطلب.' : 'Could not submit request.'));
    } finally {
      setPartnerSending(false);
    }
  };

  return (
    <>
      <section className="bg-white py-10 sm:py-16 lg:py-20 px-3.5 sm:px-8 lg:px-16 overflow-hidden w-full max-w-full">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-stretch">
          <div className="lg:col-span-7 bg-[#032733] rounded-2xl sm:rounded-[32px] p-6 sm:p-12 text-white flex flex-col justify-between space-y-6 sm:space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#f0644b]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-3 sm:space-y-4 max-w-lg relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-[#ddf4f1] text-[11px] sm:text-xs font-bold border border-white/15">
                <Store className="w-3.5 h-3.5 text-[#f0644b]" />
                <span>{lang === 'ar' ? (partner.eyebrowAr || t('partnerEyebrow')) : (partner.eyebrowEn || t('partnerEyebrow'))}</span>
              </div>

              <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {lang === 'ar' ? (partner.titleAr || t('partnerTitle')) : (partner.titleEn || t('partnerTitle'))}
              </h3>

              <p className="text-white/80 text-xs sm:text-base leading-relaxed">
                {lang === 'ar' ? (partner.subtitleAr || t('partnerSubtitle')) : (partner.subtitleEn || t('partnerSubtitle'))}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => { setPartnerSent(false); setPartnerModalOpen(true); }}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-[#f0644b] hover:bg-[#d94a35] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              >
                <span>{lang === 'ar' ? (partner.btnAr || t('partnerBtn')) : (partner.btnEn || t('partnerBtn'))}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`mailto:${contact.supportEmail || 'support@hurghadago.com'}`}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all"
              >
                <span>{lang === 'ar' ? `فريق الدعم: ${contact.supportEmail || 'support@hurghadago.com'}` : 'Support Desk'}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FAF8F5] border border-slate-200/80 rounded-2xl sm:rounded-[32px] p-6 sm:p-10 flex flex-col justify-between space-y-5 sm:space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#ddf4f1] text-[#07384a] flex items-center justify-center shadow-2xs">
                <Send className="w-5 h-5 text-[#29b8b2]" />
              </div>

              <h4 className="text-[#032733] text-2xl font-extrabold leading-tight">
                {lang === 'ar' ? newsletter.titleAr : newsletter.titleEn}
              </h4>

              <p className="text-[#5d737a] text-sm leading-relaxed">
                {lang === 'ar' ? newsletter.subtitleAr : newsletter.subtitleEn}
              </p>
            </div>

            {subscribed ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{lang === 'ar' ? 'شكراً لاشتراكك! تم حفظ بريدك بنجاح.' : 'Thank you for subscribing!'}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                {subError && (
                  <p className="text-xs font-semibold text-rose-600">{subError}</p>
                )}
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lang === 'ar' ? newsletter.placeholderAr : newsletter.placeholderEn}
                    className="w-full bg-white border border-slate-200 text-[#032733] text-sm rounded-full py-3.5 ps-5 pe-14 focus:outline-none focus:ring-2 focus:ring-[#f0644b]/30"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="absolute end-1.5 w-10 h-10 rounded-full bg-[#032733] text-white flex items-center justify-center hover:bg-[#f0644b] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  {lang === 'ar' ? newsletter.disclaimerAr : newsletter.disclaimerEn}
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {partnerModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#032733]/70 backdrop-blur-sm"
          onClick={() => setPartnerModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#032733] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Store className="w-5 h-5 text-[#f0644b]" />
                <h4 className="font-extrabold text-base">
                  {lang === 'ar' ? 'طلب شراكة وإدراج نشاط سياحي' : 'Partner Application'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {partnerSent ? (
                <div className="text-center space-y-3 py-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h5 className="font-extrabold text-[#032733] text-lg">
                    {lang === 'ar' ? 'تم إرسال طلب الشراكة بنجاح!' : 'Application submitted!'}
                  </h5>
                  <p className="text-sm text-[#5d737a]">
                    {lang === 'ar'
                      ? 'سيقوم فريق الشراكات بمراجعة طلبك والتواصل معك قريباً.'
                      : 'Our partner relations team will review your request and reach out shortly.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPartnerModalOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#032733] text-white text-xs font-bold cursor-pointer"
                  >
                    {lang === 'ar' ? 'إغلاق' : 'Close'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePartnerSubmit} className="space-y-3.5">
                  {partnerError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      {partnerError}
                    </div>
                  )}
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'اسم النشاط / الفندق / المطعم' : 'Business / Venue name'}
                    value={partnerForm.businessName}
                    onChange={(e) => setPartnerForm({ ...partnerForm, businessName: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder={lang === 'ar' ? 'اسمك الكامل' : 'Your name'}
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                      className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                    />
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'}
                      value={partnerForm.phone}
                      onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                      className="bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder={lang === 'ar' ? 'البريد الإلكتروني للتواصل' : 'Contact email'}
                    value={partnerForm.email}
                    onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder={lang === 'ar' ? 'نبذة عن نشاطك السياحي والموقع والأسعار...' : 'Tell us about your venue, location, and services...'}
                    value={partnerForm.message}
                    onChange={(e) => setPartnerForm({ ...partnerForm, message: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
                  />
                  <button
                    type="submit"
                    disabled={partnerSending}
                    className="w-full py-3 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {partnerSending
                      ? (lang === 'ar' ? 'جاري الإرسال...' : 'Submitting...')
                      : (lang === 'ar' ? 'إرسال طلب الشراكة' : 'Submit Partner Request')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
