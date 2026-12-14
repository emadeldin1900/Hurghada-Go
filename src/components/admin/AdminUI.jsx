import { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Loader2, X, Image as ImageIcon } from 'lucide-react';
import { contentService } from '../../services/firebase/contentService';
import { useLanguage } from '../../context/LanguageContext';

export function ConfirmModal({ open, title, message, confirmLabel, cancelLabel, danger = true, loading = false, onConfirm, onCancel }) {
  const { lang } = useLanguage();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#032733]/70 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-2">
          <h3 className="text-lg font-extrabold text-[#032733]">{title}</h3>
          <p className="text-sm text-[#5d737a] leading-relaxed">{message}</p>
        </div>
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelLabel || (lang === 'ar' ? 'إلغاء' : 'Cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 ${
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#032733] hover:bg-[#f0644b]'
            }`}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel || (lang === 'ar' ? 'تأكيد الحذف' : 'Confirm')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminModal({ open, title, subtitle, size = 'lg', onClose, children, footer }) {
  if (!open) return null;
  const maxWidth = size === 'xl' ? 'max-w-4xl' : size === 'md' ? 'max-w-xl' : 'max-w-2xl';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-[#032733]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-3xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#032733] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg leading-tight">{title}</h3>
            {subtitle && <p className="text-xs text-white/70 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">{children}</div>

        {footer && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ImageUploadField({ label, value, onChange, folder = 'places', placeholder }) {
  const { lang } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await contentService.uploadImage(file, folder);
      onChange(url);
    } catch (err) {
      setError(
        err?.message ||
          (lang === 'ar' ? 'تعذر رفع الصورة. يمكنك لصق رابط صورة مباشر.' : 'Upload failed. You can paste a direct image URL.')
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="text-xs font-bold text-[#032733] block">{label}</label>}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 flex items-center">
          <LinkIcon className="w-4 h-4 text-slate-400 absolute start-3" />
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || 'https://...'}
            className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl py-2.5 ps-9 pe-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
          />
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2.5 rounded-xl bg-[#ddf4f1] hover:bg-[#29b8b2] text-[#07384a] hover:text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{lang === 'ar' ? 'رفع صورة' : 'Upload'}</span>
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
      {value ? (
        <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-1 end-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'لا توجد صورة حالياً' : 'No image selected'}</span>
        </div>
      )}
    </div>
  );
}

export function FieldInput({ label, value, onChange, type = 'text', placeholder, required = false, dir, help }) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="text-xs font-bold text-[#032733] block">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <input
        type={type}
        required={required}
        dir={dir}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#032733] focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
      />
      {help && <p className="text-[11px] text-slate-400">{help}</p>}
    </div>
  );
}

export function FieldTextarea({ label, value, onChange, rows = 3, placeholder, dir, required = false }) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="text-xs font-bold text-[#032733] block">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <textarea
        rows={rows}
        dir={dir}
        required={required}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#032733] focus:outline-none focus:ring-2 focus:ring-[#29b8b2]/40"
      />
    </div>
  );
}

export function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <label className="flex items-start justify-between gap-4 p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 cursor-pointer hover:border-[#29b8b2]/50 transition-colors">
      <div>
        <span className="text-xs sm:text-sm font-bold text-[#032733] block">{label}</span>
        {description && <span className="text-[11px] text-[#5d737a] block mt-0.5">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-[#29b8b2]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 start-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}

export function StatCard({ icon: Icon, label, value, sublabel, accent = 'navy' }) {
  const accentStyles = {
    navy: 'bg-[#032733] text-white',
    coral: 'bg-[#f0644b]/15 text-[#f0644b]',
    teal: 'bg-[#29b8b2]/15 text-[#0d9488]',
    emerald: 'bg-emerald-500/15 text-emerald-700',
    amber: 'bg-amber-500/15 text-amber-700',
    rose: 'bg-rose-500/15 text-rose-700',
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-start justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <span className="text-[11px] sm:text-xs font-bold text-[#5d737a] block truncate">{label}</span>
        <span className="text-2xl sm:text-3xl font-extrabold text-[#032733] block tracking-tight">{value}</span>
        {sublabel && <span className="text-[11px] text-slate-400 block truncate">{sublabel}</span>}
      </div>
      <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 ${accentStyles[accent] || accentStyles.navy}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
