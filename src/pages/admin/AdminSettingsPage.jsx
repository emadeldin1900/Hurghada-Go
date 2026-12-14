import { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  LayoutTemplate,
  Globe,
  Navigation,
  PhoneCall,
  Bot,
  Loader2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { contentService } from '../../services/firebase/contentService';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '../../config/siteDefaults';
import {
  FieldInput,
  FieldTextarea,
  ImageUploadField,
  ToggleSwitch,
  ConfirmModal,
} from '../../components/admin/AdminUI';
import { useAdminToast } from '../../components/admin/AdminToast';

export default function AdminSettingsPage() {
  const { lang } = useLanguage();
  const { settings, setSettings } = useSiteData();
  const { adminProfile } = useAuth();
  const { showToast } = useAdminToast();

  const [tab, setTab] = useState('brand');
  const [draft, setDraft] = useState(() => mergeSiteSettings(DEFAULT_SITE_SETTINGS, settings));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (!dirty) {
      setDraft(mergeSiteSettings(DEFAULT_SITE_SETTINGS, settings));
    }
  }, [settings, dirty]);

  const setPath = (section, field, value) => {
    setDirty(true);
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }));
  };

  const setSectionText = (sectionKey, field, value) => {
    setDirty(true);
    setDraft((prev) => ({
      ...prev,
      sections: {
        ...(prev.sections || {}),
        [sectionKey]: {
          ...(prev.sections?.[sectionKey] || {}),
          [field]: value,
        },
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await contentService.saveSiteSettings(draft, adminProfile, tab);
      setSettings(saved);
      setDirty(false);
      showToast(lang === 'ar' ? 'تم حفظ إعدادات الموقع ونشرها مباشرة!' : 'Site settings saved & published live!');
    } catch (err) {
      showToast(err?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setDirty(true);
    setDraft(DEFAULT_SITE_SETTINGS);
    setResetOpen(false);
    showToast(lang === 'ar' ? 'تمت استعادة القيم الافتراضية. اضغط حفظ لتطبيقها.' : 'Defaults restored. Click Save to publish.', 'info');
  };

  const tabs = [
    { id: 'brand', icon: Globe, label: lang === 'ar' ? 'الهوية والشريط العلوي' : 'Brand & Banner' },
    { id: 'hero', icon: LayoutTemplate, label: lang === 'ar' ? 'الواجهة الرئيسية (Hero)' : 'Hero Section' },
    { id: 'sections', icon: Sparkles, label: lang === 'ar' ? 'الأقسام والنصوص' : 'Sections & Copy' },
    { id: 'nav', icon: Navigation, label: lang === 'ar' ? 'القائمة والفوتر' : 'Nav & Footer' },
    { id: 'contact', icon: PhoneCall, label: lang === 'ar' ? 'التواصل والدعم' : 'Contact & Support' },
    { id: 'ai', icon: Bot, label: lang === 'ar' ? 'خطط هيرا الذكية' : 'Hara AI Presets' },
  ];

  // Helpers for list editors
  const updateNavLink = (idx, field, val) => {
    setDirty(true);
    setDraft((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  const updateTopArea = (idx, field, val) => {
    setDirty(true);
    setDraft((prev) => ({
      ...prev,
      topAreas: prev.topAreas.map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  const updateSupportChannel = (idx, field, val) => {
    setDirty(true);
    setDraft((prev) => ({
      ...prev,
      supportChannels: prev.supportChannels.map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  const updatePreset = (idx, field, val) => {
    setDirty(true);
    setDraft((prev) => ({
      ...prev,
      aiPresets: prev.aiPresets.map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#032733]">
            {lang === 'ar' ? 'إعدادات ومحتوى الموقع بالكامل' : 'Full Site Content & Settings'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5d737a] mt-1">
            {lang === 'ar'
              ? 'أي تعديل هنا يُنشر فوراً على الموقع الحي بجميع اللغات.'
              : 'Changes published here update the live bilingual website instantly.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#5d737a] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'ar' ? 'افتراضي' : 'Reset'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#f0644b] hover:bg-[#d94a35] text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{lang === 'ar' ? 'حفظ ونشر التغييرات' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
                active
                  ? 'bg-[#032733] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-[#5d737a] hover:bg-[#ddf4f1] hover:text-[#07384a]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-xs space-y-6">
        {tab === 'brand' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
                {lang === 'ar' ? 'هوية العلامة التجارية' : 'Brand Identity'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Brand Name (EN)" value={draft.brand.nameEn} onChange={(v) => setPath('brand', 'nameEn', v)} />
                <FieldInput label="اسم الموقع (AR)" dir="rtl" value={draft.brand.nameAr} onChange={(v) => setPath('brand', 'nameAr', v)} />
                <FieldInput label="Tagline (EN)" value={draft.brand.taglineEn} onChange={(v) => setPath('brand', 'taglineEn', v)} />
                <FieldInput label="الشعار المختصر (AR)" dir="rtl" value={draft.brand.taglineAr} onChange={(v) => setPath('brand', 'taglineAr', v)} />
                <FieldTextarea label="Footer Description (EN)" rows={2} value={draft.brand.footerDescEn} onChange={(v) => setPath('brand', 'footerDescEn', v)} />
                <FieldTextarea label="وصف الفوتر (AR)" rows={2} dir="rtl" value={draft.brand.footerDescAr} onChange={(v) => setPath('brand', 'footerDescAr', v)} />
                <FieldInput label="Copyright (EN)" value={draft.brand.copyrightEn} onChange={(v) => setPath('brand', 'copyrightEn', v)} />
                <FieldInput label="حقوق الملكية (AR)" dir="rtl" value={draft.brand.copyrightAr} onChange={(v) => setPath('brand', 'copyrightAr', v)} />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
                {lang === 'ar' ? 'شريط الإعلانات أعلى الموقع' : 'Top Announcement Banner'}
              </h2>
              <ToggleSwitch
                checked={draft.announcement.enabled}
                onChange={(v) => setPath('announcement', 'enabled', v)}
                label={lang === 'ar' ? 'تفعيل شريط الإعلانات' : 'Enable Announcement Banner'}
                description={lang === 'ar' ? 'يظهر أعلى جميع صفحات الموقع للعروض والتنبيهات.' : 'Shown above the navbar across all public pages.'}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Announcement Text (EN)" value={draft.announcement.textEn} onChange={(v) => setPath('announcement', 'textEn', v)} />
                <FieldInput label="نص الإعلان (AR)" dir="rtl" value={draft.announcement.textAr} onChange={(v) => setPath('announcement', 'textAr', v)} />
                <FieldInput label="Link Label (EN)" value={draft.announcement.linkLabelEn} onChange={(v) => setPath('announcement', 'linkLabelEn', v)} />
                <FieldInput label="نص الرابط (AR)" dir="rtl" value={draft.announcement.linkLabelAr} onChange={(v) => setPath('announcement', 'linkLabelAr', v)} />
                <FieldInput label={lang === 'ar' ? 'الرابط' : 'Link URL'} value={draft.announcement.linkUrl} onChange={(v) => setPath('announcement', 'linkUrl', v)} />
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#032733] block">{lang === 'ar' ? 'لون الخلفية' : 'Background Color'}</label>
                  <input
                    type="color"
                    value={draft.announcement.bgColor || '#f0644b'}
                    onChange={(e) => setPath('announcement', 'bgColor', e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
                {lang === 'ar' ? 'وضع الصيانة' : 'Maintenance Mode'}
              </h2>
              <ToggleSwitch
                checked={draft.maintenance.enabled}
                onChange={(v) => setPath('maintenance', 'enabled', v)}
                label={lang === 'ar' ? 'تفعيل وضع الصيانة للزوار' : 'Enable Maintenance Mode'}
                description={lang === 'ar' ? 'يظهر صفحة الصيانة للزوار فقط، ويبقى الموقع مفتوحاً للمشرفين.' : 'Shows maintenance screen to public visitors while admins bypass it.'}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Maintenance Title (EN)" value={draft.maintenance.titleEn} onChange={(v) => setPath('maintenance', 'titleEn', v)} />
                <FieldInput label="عنوان الصيانة (AR)" dir="rtl" value={draft.maintenance.titleAr} onChange={(v) => setPath('maintenance', 'titleAr', v)} />
                <FieldTextarea label="Message (EN)" rows={2} value={draft.maintenance.messageEn} onChange={(v) => setPath('maintenance', 'messageEn', v)} />
                <FieldTextarea label="رسالة الصيانة (AR)" rows={2} dir="rtl" value={draft.maintenance.messageAr} onChange={(v) => setPath('maintenance', 'messageAr', v)} />
              </div>
            </div>
          </div>
        )}

        {tab === 'hero' && (
          <div className="space-y-5">
            <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
              {lang === 'ar' ? 'نصوص وصورة الواجهة الرئيسية' : 'Homepage Hero Banner'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldInput label="Eyebrow (EN)" value={draft.hero.eyebrowEn} onChange={(v) => setPath('hero', 'eyebrowEn', v)} />
              <FieldInput label="العنوان الصغير (AR)" dir="rtl" value={draft.hero.eyebrowAr} onChange={(v) => setPath('hero', 'eyebrowAr', v)} />
              <FieldInput label="Main Title (EN)" value={draft.hero.titleEn} onChange={(v) => setPath('hero', 'titleEn', v)} />
              <FieldInput label="العنوان الرئيسي (AR)" dir="rtl" value={draft.hero.titleAr} onChange={(v) => setPath('hero', 'titleAr', v)} />
              <FieldTextarea label="Subtitle (EN)" rows={3} value={draft.hero.subtitleEn} onChange={(v) => setPath('hero', 'subtitleEn', v)} />
              <FieldTextarea label="الوصف الفرعي (AR)" rows={3} dir="rtl" value={draft.hero.subtitleAr} onChange={(v) => setPath('hero', 'subtitleAr', v)} />
              <FieldInput label="Search Placeholder (EN)" value={draft.hero.searchPlaceholderEn} onChange={(v) => setPath('hero', 'searchPlaceholderEn', v)} />
              <FieldInput label="نص البحث (AR)" dir="rtl" value={draft.hero.searchPlaceholderAr} onChange={(v) => setPath('hero', 'searchPlaceholderAr', v)} />
            </div>
            <ImageUploadField
              label={lang === 'ar' ? 'صورة خلفية الواجهة الرئيسية (اتركه فارغاً للصورة الافتراضية)' : 'Custom Hero Background Image (empty uses default)'}
              folder="hero"
              value={draft.hero.imageUrl}
              onChange={(url) => setPath('hero', 'imageUrl', url)}
            />
          </div>
        )}

        {tab === 'sections' && (
          <div className="space-y-7">
            <div className="space-y-3">
              <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
                {lang === 'ar' ? 'إظهار / إخفاء أقسام الصفحة الرئيسية' : 'Homepage Section Visibility'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ToggleSwitch checked={draft.visibility.showCategories} onChange={(v) => setPath('visibility', 'showCategories', v)} label={lang === 'ar' ? 'قسم التصنيفات' : 'Popular Categories'} />
                <ToggleSwitch checked={draft.visibility.showFeatured} onChange={(v) => setPath('visibility', 'showFeatured', v)} label={lang === 'ar' ? 'الأماكن المميزة' : 'Featured Places'} />
                <ToggleSwitch checked={draft.visibility.showSignatures} onChange={(v) => setPath('visibility', 'showSignatures', v)} label={lang === 'ar' ? 'التجارب المميزة' : 'Signature Experiences'} />
                <ToggleSwitch checked={draft.visibility.showAiAssistant} onChange={(v) => setPath('visibility', 'showAiAssistant', v)} label={lang === 'ar' ? 'قسم المساعد هيرا' : 'AI Travel Assistant'} />
                <ToggleSwitch checked={draft.visibility.showReviews} onChange={(v) => setPath('visibility', 'showReviews', v)} label={lang === 'ar' ? 'آراء المسافرين' : 'Traveler Reviews'} />
                <ToggleSwitch checked={draft.visibility.showPartnerAndNewsletter} onChange={(v) => setPath('visibility', 'showPartnerAndNewsletter', v)} label={lang === 'ar' ? 'الشراكات والنشرة البريدية' : 'Partner & Newsletter'} />
              </div>
            </div>

            {[
              { key: 'categories', heading: lang === 'ar' ? 'قسم التصنيفات' : 'Categories Section', fields: [['eyebrow', 'Eyebrow'], ['title', 'Title'], ['proof', 'Proof Badge']] },
              { key: 'featured', heading: lang === 'ar' ? 'قسم الأماكن المميزة' : 'Featured Places Section', fields: [['eyebrow', 'Eyebrow'], ['title', 'Title'], ['subtitle', 'Subtitle'], ['cta', 'CTA Link']], extraNumber: 'maxCount' },
              { key: 'signatures', heading: lang === 'ar' ? 'قسم التجارب المميزة' : 'Signature Experiences Section', fields: [['eyebrow', 'Eyebrow'], ['title', 'Title'], ['subtitle', 'Subtitle']] },
              { key: 'ai', heading: lang === 'ar' ? 'قسم المساعد الذكي هيرا' : 'AI Assistant Section', fields: [['eyebrow', 'Eyebrow'], ['title', 'Title'], ['subtitle', 'Subtitle'], ['badge', 'Badge'], ['online', 'Status Text'], ['inputPlaceholder', 'Input Placeholder']] },
              { key: 'reviews', heading: lang === 'ar' ? 'قسم آراء المسافرين' : 'Reviews Section', fields: [['eyebrow', 'Eyebrow'], ['title', 'Title']] },
              { key: 'partner', heading: lang === 'ar' ? 'قسم الشراكات' : 'Partner CTA', fields: [['eyebrow', 'Eyebrow'], ['title', 'Title'], ['subtitle', 'Subtitle'], ['btn', 'Button Text']] },
              { key: 'newsletter', heading: lang === 'ar' ? 'صندوق النشرة البريدية' : 'Newsletter Box', fields: [['title', 'Title'], ['subtitle', 'Subtitle'], ['placeholder', 'Placeholder'], ['disclaimer', 'Disclaimer']] },
            ].map((sec) => (
              <div key={sec.key} className="space-y-3 pt-2 border-t border-slate-100">
                <h3 className="font-extrabold text-sm text-[#07384a]">{sec.heading}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {sec.fields.map(([field, label]) => (
                    <div key={field} className="contents">
                      <FieldInput
                        label={`${label} (EN)`}
                        value={draft.sections?.[sec.key]?.[`${field}En`] || ''}
                        onChange={(v) => setSectionText(sec.key, `${field}En`, v)}
                      />
                      <FieldInput
                        label={`${label} (AR)`}
                        dir="rtl"
                        value={draft.sections?.[sec.key]?.[`${field}Ar`] || ''}
                        onChange={(v) => setSectionText(sec.key, `${field}Ar`, v)}
                      />
                    </div>
                  ))}
                  {sec.extraNumber && (
                    <FieldInput
                      label={lang === 'ar' ? 'الحد الأقصى للأماكن المميزة بالرئيسية' : 'Max Featured Places Shown'}
                      type="number"
                      value={draft.sections?.[sec.key]?.[sec.extraNumber] ?? 6}
                      onChange={(v) => setSectionText(sec.key, sec.extraNumber, Number(v) || 6)}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'nav' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="font-extrabold text-base text-[#032733]">
                  {lang === 'ar' ? 'روابط القائمة العلوية (Navbar)' : 'Navbar Links'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setDraft((prev) => ({
                      ...prev,
                      navLinks: [
                        ...(prev.navLinks || []),
                        { id: `nav-${Date.now()}`, labelEn: 'New Link', labelAr: 'رابط جديد', path: '/explore', highlight: false, visible: true },
                      ],
                    }));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#ddf4f1] text-[#07384a] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'إضافة رابط' : 'Add Link'}</span>
                </button>
              </div>
              <div className="space-y-3">
                {(draft.navLinks || []).map((link, idx) => (
                  <div key={link.id || idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-3"><FieldInput label="EN" value={link.labelEn} onChange={(v) => updateNavLink(idx, 'labelEn', v)} /></div>
                    <div className="md:col-span-3"><FieldInput label="AR" dir="rtl" value={link.labelAr} onChange={(v) => updateNavLink(idx, 'labelAr', v)} /></div>
                    <div className="md:col-span-3"><FieldInput label={lang === 'ar' ? 'المسار' : 'Path'} value={link.path} onChange={(v) => updateNavLink(idx, 'path', v)} /></div>
                    <div className="md:col-span-3 flex items-center justify-end gap-2 pb-1">
                      <button
                        type="button"
                        onClick={() => updateNavLink(idx, 'highlight', !link.highlight)}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${link.highlight ? 'bg-cyan-100 text-cyan-800' : 'bg-white border border-slate-200 text-slate-500'}`}
                      >
                        {lang === 'ar' ? 'مميز' : 'Glow'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateNavLink(idx, 'visible', link.visible === false)}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${link.visible !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}
                      >
                        {link.visible !== false ? (lang === 'ar' ? 'ظاهر' : 'Visible') : (lang === 'ar' ? 'مخفي' : 'Hidden')}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setDirty(true); setDraft((prev) => ({ ...prev, navLinks: prev.navLinks.filter((_, i) => i !== idx) })); }}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="font-extrabold text-base text-[#032733]">
                  {lang === 'ar' ? 'روابط أبرز المناطق في الفوتر' : 'Footer Top Areas'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setDraft((prev) => ({
                      ...prev,
                      topAreas: [
                        ...(prev.topAreas || []),
                        { id: `area-${Date.now()}`, nameEn: 'New Area', nameAr: 'منطقة جديدة', query: 'Hurghada' },
                      ],
                    }));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#ddf4f1] text-[#07384a] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'إضافة منطقة' : 'Add Area'}</span>
                </button>
              </div>
              <div className="space-y-3">
                {(draft.topAreas || []).map((area, idx) => (
                  <div key={area.id || idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-4"><FieldInput label="Name (EN)" value={area.nameEn} onChange={(v) => updateTopArea(idx, 'nameEn', v)} /></div>
                    <div className="md:col-span-4"><FieldInput label="الاسم (AR)" dir="rtl" value={area.nameAr} onChange={(v) => updateTopArea(idx, 'nameAr', v)} /></div>
                    <div className="md:col-span-3"><FieldInput label={lang === 'ar' ? 'كلمة البحث' : 'Query'} value={area.query} onChange={(v) => updateTopArea(idx, 'query', v)} /></div>
                    <div className="md:col-span-1 flex justify-end pb-1">
                      <button
                        type="button"
                        onClick={() => { setDirty(true); setDraft((prev) => ({ ...prev, topAreas: prev.topAreas.filter((_, i) => i !== idx) })); }}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'contact' && (
          <div className="space-y-7">
            <div className="space-y-4">
              <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
                {lang === 'ar' ? 'بيانات التواصل والطوارئ' : 'Contact & Emergency Info'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Support Email" value={draft.contact.supportEmail} onChange={(v) => setPath('contact', 'supportEmail', v)} />
                <FieldInput label="Bookings Email" value={draft.contact.bookingsEmail} onChange={(v) => setPath('contact', 'bookingsEmail', v)} />
                <FieldInput label="Partners Email" value={draft.contact.partnersEmail} onChange={(v) => setPath('contact', 'partnersEmail', v)} />
                <FieldInput label="Emergency Email" value={draft.contact.emergencyEmail} onChange={(v) => setPath('contact', 'emergencyEmail', v)} />
                <FieldInput label="Address (EN)" value={draft.contact.addressEn} onChange={(v) => setPath('contact', 'addressEn', v)} />
                <FieldInput label="العنوان (AR)" dir="rtl" value={draft.contact.addressAr} onChange={(v) => setPath('contact', 'addressAr', v)} />
                <FieldInput label={lang === 'ar' ? 'شرطة السياحة' : 'Tourist Police'} value={draft.contact.touristPolice} onChange={(v) => setPath('contact', 'touristPolice', v)} />
                <FieldInput label={lang === 'ar' ? 'الإسعاف' : 'Ambulance'} value={draft.contact.ambulance} onChange={(v) => setPath('contact', 'ambulance', v)} />
                <FieldInput label={lang === 'ar' ? 'خط المحافظة الساخن' : 'Red Sea Hotline'} value={draft.contact.redSeaHotline} onChange={(v) => setPath('contact', 'redSeaHotline', v)} />
                <FieldInput label="WhatsApp URL" value={draft.social.whatsapp} onChange={(v) => setPath('social', 'whatsapp', v)} placeholder="https://wa.me/20..." />
                <FieldTextarea label="Emergency Note (EN)" rows={2} value={draft.contact.emergencyNoteEn} onChange={(v) => setPath('contact', 'emergencyNoteEn', v)} />
                <FieldTextarea label="ملاحظة الطوارئ (AR)" rows={2} dir="rtl" value={draft.contact.emergencyNoteAr} onChange={(v) => setPath('contact', 'emergencyNoteAr', v)} />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-extrabold text-base text-[#032733] border-b border-slate-100 pb-2">
                {lang === 'ar' ? 'روابط السوشيال ميديا' : 'Social Links'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FieldInput label="Instagram" value={draft.social.instagram} onChange={(v) => setPath('social', 'instagram', v)} />
                <FieldInput label="Facebook" value={draft.social.facebook} onChange={(v) => setPath('social', 'facebook', v)} />
                <FieldInput label="YouTube" value={draft.social.youtube} onChange={(v) => setPath('social', 'youtube', v)} />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="font-extrabold text-base text-[#032733]">
                  {lang === 'ar' ? 'بطاقات قنوات الدعم في نافذة المساعدة' : 'Support Modal Channels'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setDraft((prev) => ({
                      ...prev,
                      supportChannels: [
                        ...(prev.supportChannels || []),
                        {
                          id: `ch-${Date.now()}`,
                          iconKey: 'Mail',
                          colorKey: 'cyan',
                          titleEn: 'New Desk',
                          titleAr: 'قسم جديد',
                          descEn: '',
                          descAr: '',
                          email: 'support@hurghadago.com',
                          badgeEn: '24/7',
                          badgeAr: '24/7',
                        },
                      ],
                    }));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#ddf4f1] text-[#07384a] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'إضافة قناة' : 'Add Channel'}</span>
                </button>
              </div>
              <div className="space-y-4">
                {(draft.supportChannels || []).map((ch, idx) => (
                  <div key={ch.id || idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold text-[#07384a]">{ch.titleEn || ch.id}</span>
                      <button
                        type="button"
                        onClick={() => { setDirty(true); setDraft((prev) => ({ ...prev, supportChannels: prev.supportChannels.filter((_, i) => i !== idx) })); }}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FieldInput label="Title (EN)" value={ch.titleEn} onChange={(v) => updateSupportChannel(idx, 'titleEn', v)} />
                      <FieldInput label="العنوان (AR)" dir="rtl" value={ch.titleAr} onChange={(v) => updateSupportChannel(idx, 'titleAr', v)} />
                      <FieldInput label="Email" value={ch.email} onChange={(v) => updateSupportChannel(idx, 'email', v)} />
                      <div className="grid grid-cols-2 gap-2">
                        <FieldInput label="Badge (EN)" value={ch.badgeEn} onChange={(v) => updateSupportChannel(idx, 'badgeEn', v)} />
                        <FieldInput label="شارة (AR)" dir="rtl" value={ch.badgeAr} onChange={(v) => updateSupportChannel(idx, 'badgeAr', v)} />
                      </div>
                      <FieldInput label="Desc (EN)" value={ch.descEn} onChange={(v) => updateSupportChannel(idx, 'descEn', v)} />
                      <FieldInput label="الوصف (AR)" dir="rtl" value={ch.descAr} onChange={(v) => updateSupportChannel(idx, 'descAr', v)} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h2 className="font-extrabold text-base text-[#032733]">
                  {lang === 'ar' ? 'خطط الرحلات المقترحة (Hara AI Presets)' : 'Hara AI Itinerary Presets'}
                </h2>
                <p className="text-xs text-[#5d737a]">
                  {lang === 'ar' ? 'الأفكار الجاهزة التي تظهر في قسم هيرا بالصفحة الرئيسية.' : 'Preset itinerary buttons shown on the homepage Hara AI section.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setDraft((prev) => ({
                    ...prev,
                    aiPresets: [
                      ...(prev.aiPresets || []),
                      {
                        id: `preset-${Date.now()}`,
                        labelEn: 'New Trip Style',
                        labelAr: 'خطة رحلة جديدة',
                        titleEn: 'Custom Hurghada Plan',
                        titleAr: 'خطة الغردقة المخصصة',
                        subtitleEn: '3 days · Highlights',
                        subtitleAr: '3 أيام · أبرز الأماكن',
                        source: 'preset',
                        days: [
                          { day: 1, titleEn: 'Day 1', titleAr: 'اليوم الأول', stops: [{ time: '10:00 AM', place: 'Orange Bay', placeAr: 'أورانج باي' }] },
                        ],
                      },
                    ],
                  }));
                }}
                className="px-3 py-1.5 rounded-xl bg-[#ddf4f1] text-[#07384a] text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إضافة خطة' : 'Add Preset'}</span>
              </button>
            </div>

            <div className="space-y-4">
              {(draft.aiPresets || []).map((preset, idx) => (
                <div key={preset.id || idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#07384a]">#{idx + 1} · {preset.id}</span>
                    <button
                      type="button"
                      onClick={() => { setDirty(true); setDraft((prev) => ({ ...prev, aiPresets: prev.aiPresets.filter((_, i) => i !== idx) })); }}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FieldInput label="Button Label (EN)" value={preset.labelEn} onChange={(v) => updatePreset(idx, 'labelEn', v)} />
                    <FieldInput label="نص الزر (AR)" dir="rtl" value={preset.labelAr} onChange={(v) => updatePreset(idx, 'labelAr', v)} />
                    <FieldInput label="Card Title (EN)" value={preset.titleEn} onChange={(v) => updatePreset(idx, 'titleEn', v)} />
                    <FieldInput label="عنوان البطاقة (AR)" dir="rtl" value={preset.titleAr} onChange={(v) => updatePreset(idx, 'titleAr', v)} />
                    <FieldInput label="Subtitle (EN)" value={preset.subtitleEn} onChange={(v) => updatePreset(idx, 'subtitleEn', v)} />
                    <FieldInput label="العنوان الفرعي (AR)" dir="rtl" value={preset.subtitleAr} onChange={(v) => updatePreset(idx, 'subtitleAr', v)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={resetOpen}
        danger={false}
        title={lang === 'ar' ? 'استعادة الإعدادات الافتراضية؟' : 'Restore Default Settings?'}
        message={
          lang === 'ar'
            ? 'سيتم استبدال القيم الحالية في النموذج بالقيم الافتراضية. لن يتغير الموقع الحي حتى تضغط "حفظ ونشر".'
            : 'Replaces current form fields with defaults. Nothing changes live until you click Save & Publish.'
        }
        confirmLabel={lang === 'ar' ? 'استعادة' : 'Restore'}
        onConfirm={handleResetDefaults}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
