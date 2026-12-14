import { HARA_PRESETS } from '../services/ai/haraAI';

export const DEFAULT_NAV_LINKS = [
  { id: 'explore', labelEn: 'Explore', labelAr: 'استكشف', path: '/explore', highlight: false, visible: true },
  { id: 'hotels', labelEn: 'Hotels & Stays', labelAr: 'فنادق وإقامات', path: '/explore?cat=hotels', highlight: false, visible: true },
  { id: 'restaurants', labelEn: 'Eat & Drink', labelAr: 'مطاعم ومقاهي', path: '/explore?cat=restaurants', highlight: false, visible: true },
  { id: 'beaches', labelEn: 'Beaches & Clubs', labelAr: 'شواطئ ونوادي', path: '/explore?cat=beaches', highlight: false, visible: true },
  { id: 'activities', labelEn: 'Things to do', labelAr: 'الأنشطة والرحلات', path: '/explore?cat=activities', highlight: false, visible: true },
  { id: 'hara-ai', labelEn: 'Hara AI Concierge', labelAr: 'مساعد هيرا الذكي', path: '/chat', highlight: true, visible: true },
];

export const DEFAULT_TOP_AREAS = [
  { id: 'el-gouna', nameEn: 'El Gouna', nameAr: 'الجونة وبحيرات أبو تيج', query: 'El Gouna' },
  { id: 'sahl-hasheesh', nameEn: 'Sahl Hasheesh', nameAr: 'سهل حشيش والكورنيش', query: 'Sahl Hasheesh' },
  { id: 'makadi-bay', nameEn: 'Makadi Bay', nameAr: 'خليج مكادي', query: 'Makadi Bay' },
  { id: 'somabay', nameEn: 'Soma Bay', nameAr: 'شبه جزيرة سوما باي', query: 'Somabay' },
  { id: 'marina', nameEn: 'Hurghada Marina', nameAr: 'مارينا الغردقة الجديدة', query: 'Marina' },
  { id: 'el-kawthar', nameEn: 'El Kawthar & Mamsha', nameAr: 'حي الكوثر والممشى', query: 'El Kawthar' },
];

export const DEFAULT_SUPPORT_CHANNELS = [
  {
    id: 'bookings',
    iconKey: 'CalendarCheck',
    colorKey: 'emerald',
    titleEn: 'Bookings & Reservations',
    titleAr: 'تأكيد الحجوزات وتعديل المواعيد',
    descEn: 'For booking inquiries, rescheduling, cancellations, or custom group tours.',
    descAr: 'لمتابعة حجوزات الفنادق والرحلات، تعديل المواعيد، أو ترتيبات الجروبات الخاصة.',
    email: 'bookings@hurghadago.com',
    badgeEn: 'Response within 1-2 hrs',
    badgeAr: 'رد خلال 1-2 ساعة',
  },
  {
    id: 'general',
    iconKey: 'LifeBuoy',
    colorKey: 'cyan',
    titleEn: 'Customer & Technical Support',
    titleAr: 'الدعم الفني وخدمة العملاء',
    descEn: 'For account issues, general feedback, website assistance, and travel tips.',
    descAr: 'للمساعدة في الحساب، الاستفسارات العامة، النصائح السياحية والدعم التقني.',
    email: 'support@hurghadago.com',
    badgeEn: '24/7 Available',
    badgeAr: 'متواجدون 24/7',
  },
  {
    id: 'partners',
    iconKey: 'Store',
    colorKey: 'amber',
    titleEn: 'Business & Venue Partnerships',
    titleAr: 'شراكات الأعمال وأصحاب الأنشطة',
    descEn: 'List your hotel, restaurant, diving center, or safari tours on Hurghada Go.',
    descAr: 'لإدراج فندقك، مطعمك، كافيهك، أو رحلاتك البحرية والسفاري على منصة جو غردقة.',
    email: 'partners@hurghadago.com',
    badgeEn: 'Partner Relations',
    badgeAr: 'إدارة الشراكات',
  },
  {
    id: 'emergency',
    iconKey: 'ShieldAlert',
    colorKey: 'rose',
    titleEn: '24/7 Emergency & Traveler Assistance',
    titleAr: 'طوارئ ومساعدة السائحين 24/7',
    descEn: 'Urgent issues, lost documents, decompression chamber coordinates, or medical support.',
    descAr: 'للحالات الطارئة، فقدان المتعلقات، غرف الضغط العالي للغواصين، والمساعدة الطبية الفورية.',
    email: 'emergency@hurghadago.com',
    badgeEn: 'Immediate Priority',
    badgeAr: 'أولوية قصوى فورية',
  },
];

export const DEFAULT_SITE_SETTINGS = {
  brand: {
    nameEn: 'Go Hurghada',
    nameAr: 'جو غردقة',
    taglineEn: 'YOUR GUIDE TO THE RED SEA',
    taglineAr: 'دليلك السياحي للبحر الأحمر',
    footerDescEn: 'Independent local guidance for better days in Hurghada and across Egypt’s Red Sea coast.',
    footerDescAr: 'دليل محلي مستقل لأيام أجمل في الغردقة وعلى امتداد ساحل البحر الأحمر المصري.',
    copyrightEn: '© 2026 Go Hurghada. All rights reserved.',
    copyrightAr: '© 2026 جو غردقة. جميع الحقوق محفوظة.',
  },
  announcement: {
    enabled: false,
    textEn: 'Welcome to Go Hurghada — explore curated Red Sea stays & excursions!',
    textAr: 'مرحباً بك في جو غردقة — اكتشف أفضل فنادق ورحلات البحر الأحمر!',
    linkUrl: '/explore',
    linkLabelEn: 'Explore now',
    linkLabelAr: 'استكشف الآن',
    bgColor: '#f0644b',
  },
  maintenance: {
    enabled: false,
    titleEn: 'We are refreshing Go Hurghada',
    titleAr: 'نقوم حالياً بتحديث منصة جو غردقة',
    messageEn: 'Our team is updating destinations and seasonal offers. Please check back shortly.',
    messageAr: 'يقوم فريقنا الآن بتحديث الوجهات والعروض الموسمية. سنعود خلال لحظات.',
  },
  hero: {
    eyebrowEn: "EGYPT'S RED SEA COAST",
    eyebrowAr: 'ساحل البحر الأحمر، مصر',
    titleEn: 'Your Red Sea story starts here.',
    titleAr: 'قصة عطلتك في البحر الأحمر تبدأ هنا.',
    subtitleEn: 'Local insight for turquoise reefs, desert horizons, unforgettable tables and the stays worth crossing the sea for.',
    subtitleAr: 'دليل محلي استثنائي لأجمل الشعاب المرجانية، وسحر الصحراء، وأشهى المأكولات، والفنادق التي تستحق السفر لأجلها.',
    imageUrl: '',
    searchPlaceholderEn: 'Search Marina, El Gouna, Sahl Hasheesh…',
    searchPlaceholderAr: 'ابحث عن المارينا، الجونة، سهل حشيش…',
  },
  visibility: {
    showCategories: true,
    showFeatured: true,
    showSignatures: true,
    showAiAssistant: true,
    showReviews: true,
    showPartnerAndNewsletter: true,
  },
  sections: {
    categories: {
      eyebrowEn: 'FIND YOUR KIND OF HURGHADA',
      eyebrowAr: 'اختر نوع مغامرتك في الغردقة',
      titleEn: 'Explore by category',
      titleAr: 'استكشف حسب الفئة',
      proofEn: 'Handpicked by locals who live, dive and eat here.',
      proofAr: 'مختارة بعناية من سكان محليين وخبراء غوص يعيشون هنا.',
    },
    featured: {
      eyebrowEn: 'START WITH THE ICONS',
      eyebrowAr: 'ابدأ بالمعالم الأيقونية',
      titleEn: 'Places everyone talks about',
      titleAr: 'أماكن يتحدث عنها الجميع',
      subtitleEn: 'The essential Red Sea stops, selected for first-time wonder and repeat-visit magic.',
      subtitleAr: 'محطات البحر الأحمر الأساسية، صُممت لتمنحك متعة الزيارة الأولى وسحر العودة الدائمة.',
      ctaEn: 'See all places',
      ctaAr: 'عرض جميع الأماكن',
      maxCount: 6,
    },
    ai: {
      eyebrowEn: 'MEET HARA, YOUR AI LOCAL GUIDE',
      eyebrowAr: 'تعرّف على هيرا، مرشدتك بالذكاء الاصطناعي',
      titleEn: 'A better trip, planned in minutes.',
      titleAr: 'رحلة أفضل، خُططت في دقائق معدودة.',
      subtitleEn: 'Tell Hara your dates, travel style and must-dos. Get a flexible Hurghada itinerary with real travel times, local tips and bookable picks.',
      subtitleAr: 'أخبر هيرا بمواعيدك وأسلوب سفرك وتفضيلاتك، وستحصل على برنامج مرن للغردقة بأوقات انتقال حقيقية وترشيحات قابلة للحجز الفوري.',
      badgeEn: 'AI trip planner',
      badgeAr: 'مخطط الرحلات الذكي',
      onlineEn: 'Online · Local guide mode',
      onlineAr: 'متصل الآن · وضع المرشد المحلي',
      inputPlaceholderEn: 'Ask Hara anything (e.g. 3 days with kids, best coral reefs)…',
      inputPlaceholderAr: 'اسأل هيرا عن أي شيء (مثال: 3 أيام مع العائلة، أفضل أماكن الغوص)…',
      generateBtnEn: 'Generate Itinerary',
      generateBtnAr: 'صمّم خطة الرحلة',
      assuranceFreeEn: 'Free to use',
      assuranceFreeAr: 'مجاني تماماً للاستخدام',
      assuranceSaveEn: 'Save & edit anytime',
      assuranceSaveAr: 'احفظ وعدّل في أي وقت',
    },
    signatures: {
      eyebrowEn: 'ONLY IN HURGHADA',
      eyebrowAr: 'حصرياً في الغردقة',
      titleEn: 'Signature Red Sea Experiences',
      titleAr: 'تجارب البحر الأحمر المميزة',
      subtitleEn: 'World-renowned dives, wild dolphins and protected island sanctuaries.',
      subtitleAr: 'مواقع غوص عالمية، دلافين طليقة، ومحميات جزر بيئية نادرة.',
    },
    reviews: {
      eyebrowEn: 'TRUSTED BY TRAVELERS',
      eyebrowAr: 'موثوق من المسافرين',
      titleEn: 'Real Stories from the Coast',
      titleAr: 'تجارب وقصص حقيقية من الساحل',
    },
    partner: {
      eyebrowEn: 'ARE YOU A LOCAL BUSINESS?',
      eyebrowAr: 'هل تملك نشاطاً سياحياً محلياً؟',
      titleEn: 'List your stay, restaurant or excursion',
      titleAr: 'أدرج فندقك، مطعمك أو رحلاتك البحرية',
      subtitleEn: 'Connect with curious travelers looking for authentic Hurghada experiences.',
      subtitleAr: 'تواصل مع آلاف المسافرين الباحثين عن تجارب حقيقية في الغردقة.',
      btnEn: 'Partner with Go Hurghada',
      btnAr: 'انضم كشريك في جو غردقة',
    },
    newsletter: {
      titleEn: 'Stay ahead of the tides',
      titleAr: 'ابقَ على اطلاع بأسرار البحر الأحمر',
      subtitleEn: 'A gentle weekly letter with quiet reef spots, seasonal dolphin tides, and newly opened tables.',
      subtitleAr: 'نشرة أسبوعية خفيفة تضم أفضل الشواطئ غير المزدحمة، وتوقيتات رحلات الدلافين، والعروض الحصرية.',
      placeholderEn: 'Enter your email...',
      placeholderAr: 'أدخل بريدك الإلكتروني...',
      disclaimerEn: 'No spam. Unsubscribe with one click anytime.',
      disclaimerAr: 'لا رسائل مزعجة إطلاقاً. يمكنك إلغاء الاشتراك في أي وقت.',
    },
  },
  contact: {
    supportEmail: 'support@hurghadago.com',
    bookingsEmail: 'bookings@hurghadago.com',
    partnersEmail: 'partners@hurghadago.com',
    emergencyEmail: 'emergency@hurghadago.com',
    addressEn: 'Hurghada, Red Sea Governorate, Egypt',
    addressAr: 'الغردقة، ساحل البحر الأحمر، مصر',
    touristPolice: '126',
    ambulance: '123',
    redSeaHotline: '+20 65 340 0000',
    emergencyNoteEn: 'Tourist Police: 126 | Ambulance: 123. Dive decompression chambers & emergency response 24/7.',
    emergencyNoteAr: 'شرطة السياحة: 126 | الإسعاف: 123. مستشفى الغردقة العام وغرف الضغط العالي للغواصين متاحة 24/7.',
  },
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
    whatsapp: '',
  },
  navLinks: DEFAULT_NAV_LINKS,
  topAreas: DEFAULT_TOP_AREAS,
  supportChannels: DEFAULT_SUPPORT_CHANNELS,
  aiPresets: HARA_PRESETS,
};

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

export function mergeSiteSettings(defaults, override) {
  if (!isPlainObject(override)) return defaults;
  const result = { ...defaults };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val === undefined) continue;
    if (isPlainObject(defaults[key]) && isPlainObject(val)) {
      result[key] = mergeSiteSettings(defaults[key], val);
    } else {
      result[key] = val;
    }
  }
  return result;
}
