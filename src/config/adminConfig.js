export const SUPER_ADMIN_EMAIL = 'emaddin123a@gmail.com';

export const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
};

export function isSuperAdminEmail(email = '') {
  return String(email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

export function getRoleLabel(role, lang = 'en') {
  if (role === ADMIN_ROLES.SUPER_ADMIN) {
    return lang === 'ar' ? 'أدمن أساسي' : 'Super Admin';
  }
  return lang === 'ar' ? 'أدمن فرعي' : 'Sub-Admin';
}

export const BOOKING_STATUSES = [
  { id: 'pending', labelEn: 'Pending', labelAr: 'قيد المراجعة', color: 'amber' },
  { id: 'confirmed', labelEn: 'Confirmed', labelAr: 'مؤكد', color: 'emerald' },
  { id: 'completed', labelEn: 'Completed', labelAr: 'مكتمل', color: 'cyan' },
  { id: 'cancelled', labelEn: 'Cancelled', labelAr: 'ملغي', color: 'rose' },
];

export const INQUIRY_STATUSES = [
  { id: 'new', labelEn: 'New', labelAr: 'جديد', color: 'coral' },
  { id: 'in_progress', labelEn: 'In Progress', labelAr: 'قيد المتابعة', color: 'amber' },
  { id: 'resolved', labelEn: 'Resolved', labelAr: 'تم الرد', color: 'emerald' },
];
