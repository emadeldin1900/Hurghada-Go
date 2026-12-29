/**
 * Hara AI — Homepage Itinerary Engine (100% Pure Custom ML v2.0, ZERO Gemini!)
 * Generates custom multi-day Hurghada itineraries directly from our trained
 * from-scratch models (Intent + Exclusion NLP + Pairwise RankNet + Fair Price).
 */

import { PLACES_DATA } from '../../data/placesData.js';
import { recommendPlaces, analyzeQueryIntent } from './mlEngine.js';

export const HARA_PRESETS = [
  {
    id: 'kids-3days',
    labelEn: '3 days with kids',
    labelAr: '3 أيام مع العائلة والأطفال',
    titleEn: 'Family Fun & Gentle Waters',
    titleAr: 'مرح عائلي ومياه هادئة',
    subtitleEn: '3 days · Relaxed pace · Shallow beaches & dolphins',
    subtitleAr: '3 أيام · وتيرة مريحة · شواطئ ضحلة ودلافين',
    source: 'preset',
    days: [
      {
        day: 1,
        titleEn: 'Grand Aquarium, Sahl Hasheesh & Sunset Marina',
        titleAr: 'أكواريوم الغردقة والممشى والغروب في المارينا',
        stops: [
          { time: '09:30 AM', place: 'Hurghada Grand Aquarium', placeAr: 'أكواريوم الغردقة الكبير', placeId: 'hurghada-grand-aquarium', noteEn: 'Interactive marine life & underwater tunnel', noteAr: 'نفق مائي وحياة بحرية تفاعلية' },
          { time: '01:30 PM', place: 'Albalcona Restaurant', placeAr: 'مطعم البلكونة', placeId: 'albalcona-restaurant', noteEn: 'Kid-friendly lunch with fresh juices', noteAr: 'غداء عائلي مريح وعصائر طازجة' },
          { time: '05:30 PM', place: 'Las Vegas Cafe Marina', placeAr: 'لاس فيجاس كافيه مارينا', placeId: 'las-vegas-cafe', noteEn: 'Family waterfront walk along docked yachts', noteAr: 'جولة عائلية هادئة بين اليخوت' }
        ]
      },
      {
        day: 2,
        titleEn: 'Orange Bay Shallow Beach & Coral Snorkel',
        titleAr: 'يوم شاطئي في خليج أورانج باي وجزيرة الجفتون',
        stops: [
          { time: '08:30 AM', place: 'Orange Bay Island Boat Excursion', placeAr: 'رحلة جزيرة أورانج باي (الجفتون)', placeId: 'orange-bay-island-trip', noteEn: 'Shallow sandbars perfect for non-swimmers and kids', noteAr: 'رمال بيضاء ومياه ضحلة آمنة تماماً للأطفال' },
          { time: '04:00 PM', place: 'Dolphin House Snorkeling Stop', placeAr: 'وقفة سنوركلينج بمحمية الدلافين', placeId: 'dolphin-watching', noteEn: 'Protected lagoon reef stop', noteAr: 'مشاهدة الدلافين والأسماك الملونة' }
        ]
      },
      {
        day: 3,
        titleEn: 'Semi-Submarine Reefs & Gentle Stargazing',
        titleAr: 'الغواصة شبه المغمورة وعشاء بدوي تحت النجوم',
        stops: [
          { time: '10:00 AM', place: 'Semi-Submarine Cruise', placeAr: 'جولة الغواصة شبه المغمورة', placeId: 'semi-submarine-cruise', noteEn: 'Underwater observation deck without getting wet', noteAr: 'مشاهدة الأسماك والشعاب من النوافذ الزجاجية' },
          { time: '04:00 PM', place: 'Bedouin Dinner & Telescope Stargazing', placeAr: 'عشاء بدوي ورصد النجوم بالتلسكوب', placeId: 'desert-stargazing-dinner', noteEn: 'Camel rides, barbecue & telescope stargazing', noteAr: 'ركوب الجمال وتلسكوب لرصد النجوم والكواكب' }
        ]
      }
    ]
  },
  {
    id: 'reefs-beginners',
    labelEn: 'Best reefs & snorkeling',
    labelAr: 'أفضل الشعاب المرجانية والغوص',
    titleEn: 'Crystal Clear & Safe Reefs',
    titleAr: 'شعاب ساحرة بمياه هادئة للمبتدئين والمحترفين',
    subtitleEn: 'Calm lagoons · High visibility · Shallow plateaus',
    subtitleAr: 'بحيرات هادئة · رؤية ممتازة · مسطحات مرجانية قريبة',
    source: 'preset',
    days: [
      {
        day: 1,
        titleEn: 'Sharm El Naga Protected Coral Bay',
        titleAr: 'محمية خليج شرم النجا الطبيعي',
        stops: [
          { time: '09:00 AM', place: 'Sharm El Naga Coral Bay', placeAr: 'شاطئ شرم النجا الطبيعي', placeId: 'sharm-el-naga-bay', noteEn: 'Protected house reef just 10m from shore', noteAr: 'شعاب مرجانية خلابة تبدأ من حافة الشاطئ مباشرة' },
          { time: '02:00 PM', place: 'Sea Shell Beachfront Seafood', placeAr: 'مطعم ومقهى سي شل', placeId: 'sea-shell-restaurant', noteEn: 'Fresh grilled fish overlooking turquoise waters', noteAr: 'سمك مشوي طازج مع إطلالة ساحرة' }
        ]
      },
      {
        day: 2,
        titleEn: 'Full Day Scuba Diving & Dolphin Lagoon',
        titleAr: 'رحلة غوص كاملة في مياه البحر الأحمر',
        stops: [
          { time: '08:30 AM', place: 'Red Sea Scuba Diving Cruise', placeAr: 'يخت الغوص المعتمد PADI', placeId: 'scuba-diving', noteEn: 'Two guided boat dives with certified instructors', noteAr: 'غطستان مع مدربين معتمدين وتوفير كامل المعدات' },
          { time: '01:30 PM', place: 'Shaab El Erg Dolphin Spotting', placeAr: 'شعاب عرق (محمية الدلافين)', placeId: 'dolphin-watching', noteEn: 'Observe wild spinner dolphins in their natural home', noteAr: 'مشاهدة الدلافين الحرة تسبح في بيئتها الطبيعية' }
        ]
      }
    ]
  },
  {
    id: 'romantic-weekend',
    labelEn: 'Adults-only romantic getaway',
    labelAr: 'عطلة رومانسية هادئة (للبالغين فقط)',
    titleEn: 'Adults-Only Bays & Sunset Dining',
    titleAr: 'خلجان هادئة للبالغين فقط ويخوت خاصة',
    subtitleEn: '3 days · Kid-free tranquility · Sahl Hasheesh & El Gouna',
    subtitleAr: '3 أيام · خالٍ من الأطفال · الجونة وسهل حشيش',
    source: 'preset',
    days: [
      {
        day: 1,
        titleEn: 'Sahl Hasheesh Adults-Only Retreat & Marina Dinner',
        titleAr: 'هدوء سهل حشيش للبالغين فقط وعشاء رومانسي',
        stops: [
          { time: '11:00 AM', place: 'Premier Le Rêve Hotel & Spa (Adults Only)', placeAr: 'فندق بريمير لو ريف وسبا (للبالغين فقط)', placeId: 'premier-le-reve', noteEn: 'Adults-only tranquility and cabana relaxation', noteAr: 'هدوء تام للبالغين فقط وكابانا شاطئية للأزواج' },
          { time: '07:30 PM', place: 'Sea Shell Restaurant & Lounge', placeAr: 'مطعم ومقهى سي شل', placeId: 'sea-shell-restaurant', noteEn: 'Romantic waterfront seafood dining', noteAr: 'عشاء رومانسي مباشر على مياه البحر' }
        ]
      },
      {
        day: 2,
        titleEn: 'El Gouna Lagoons & Sunset Yacht Sail',
        titleAr: 'بحيرات الجونة وإبحار اليخت عند الغروب',
        stops: [
          { time: '02:00 PM', place: 'ZOUNi Beach Club El Gouna', placeAr: 'زوني بيتش كلوب الجونة', placeId: 'zouni-beach-club', noteEn: 'Chic beachside lounge at Mangroovy', noteAr: 'جلسات راقية على شاطئ مانجروفي الجونة' },
          { time: '05:00 PM', place: 'Sunset Yacht Cruise with Snorkeling', placeAr: 'كروز يخت عند الغروب مع السنوركلينج', placeId: 'sunset-yacht-cruise', noteEn: 'Watch the sun dip behind the Red Sea mountains', noteAr: 'إبحار ساحر لمشاهدة غروب الشمس خلف جبال البحر الأحمر' }
        ]
      },
      {
        day: 3,
        titleEn: 'VIP Spa Retreat & Waterfront Nightlife',
        titleAr: 'جلسة سبا ملكية وسهرة على المارينا',
        stops: [
          { time: '11:00 AM', place: 'Cleopatra VIP Spa Package', placeAr: 'باقة كليوباترا VIP للمساج والسبا', placeId: 'cleopatra-vip-spa', noteEn: 'Couples massage, Turkish bath and jacuzzi', noteAr: 'مساج استرخائي للزوجين وحمام تركي وجاكوزي' },
          { time: '08:00 PM', place: 'La Cantina Marina Lounge', placeAr: 'لا كانتينا مطعم ولاونج', placeId: 'la-cantina', noteEn: 'Live music, marina views and sunset ambiance', noteAr: 'موسيقى حية وإطلالة خلابة على اليخوت' }
        ]
      }
    ]
  }
];

export const haraAI = {
  getPresets() {
    return HARA_PRESETS;
  },

  async generatePlan({ prompt = '', presetId = null, durationDays = 3, presets = null, catalog = PLACES_DATA }) {
    const activePresets = Array.isArray(presets) && presets.length > 0 ? presets : HARA_PRESETS;
    if (presetId && !prompt) {
      const match = activePresets.find((p) => p.id === presetId);
      if (match) return match;
    }

    const nlu = analyzeQueryIntent(prompt, catalog);
    const numDays = Math.min(4, Math.max(2, nlu.days || durationDays || 3));

    const pickByCat = (cat) =>
      recommendPlaces({
        query: prompt,
        category: cat,
        budget: nlu.detectedBudget ? Math.round(nlu.detectedBudget / numDays) : null,
        vibes: nlu.detectedVibes,
        excludedVibes: nlu.excludedVibes,
        adultsOnly: nlu.adultsOnly,
        nonSwimmer: nlu.nonSwimmer,
        area: nlu.detectedArea,
        catalog,
        topK: 6,
      }).results;

    const stays = pickByCat('hotels').concat(pickByCat('chalets'));
    const beaches = pickByCat('beaches');
    const activities = pickByCat('activities').concat(pickByCat('diving'), pickByCat('safari'));
    const dining = pickByCat('restaurants');

    const used = new Set();
    const take = (arr) => {
      for (const item of arr) {
        if (!used.has(item.id)) {
          used.add(item.id);
          return item;
        }
      }
      return arr[0] || null;
    };

    const days = [];
    for (let d = 1; d <= numDays; d += 1) {
      const stops = [];
      const morning = d === 1 ? (take(stays) || take(beaches)) : take(activities);
      const afternoon = d === 1 ? take(beaches) : take(activities);
      const evening = take(dining);

      if (morning) {
        stops.push({
          time: '10:00 AM',
          place: morning.name,
          placeAr: morning.nameAr,
          placeId: morning.id,
          noteEn: morning.tagEn || morning.area,
          noteAr: morning.tagAr || morning.areaAr,
        });
      }
      if (afternoon && afternoon.id !== morning?.id) {
        stops.push({
          time: '02:00 PM',
          place: afternoon.name,
          placeAr: afternoon.nameAr,
          placeId: afternoon.id,
          noteEn: afternoon.tagEn || afternoon.area,
          noteAr: afternoon.tagAr || afternoon.areaAr,
        });
      }
      if (evening) {
        stops.push({
          time: '07:30 PM',
          place: evening.name,
          placeAr: evening.nameAr,
          placeId: evening.id,
          noteEn: evening.tagEn || evening.area,
          noteAr: evening.tagAr || evening.areaAr,
        });
      }

      days.push({
        day: d,
        titleEn: d === 1
          ? (nlu.adultsOnly ? 'Adults-Only Arrival & Calm Coast' : 'Red Sea Arrival & Coastal Highlights')
          : d === 2
          ? 'Marine Discovery & Evening Flavors'
          : 'Relaxation, Views & Farewell Dinner',
        titleAr: d === 1
          ? (nlu.adultsOnly ? 'وصول هادئ للبالغين فقط وإطلالة البحر' : 'استقبال الغردقة وأجمل الإطلالات الساحلية')
          : d === 2
          ? 'تجارب البحر والأنشطة وعشاء مميز'
          : 'استجمام وإطلالات ساحرة وأمسية ختامية',
        stops,
      });
    }

    return {
      id: `custom-ml-${Date.now()}`,
      source: 'custom-ml-v2',
      labelEn: prompt || 'Custom ML Itinerary',
      labelAr: prompt || 'برنامج مخصص بنموذجنا الذكي',
      titleEn: nlu.adultsOnly ? 'Adults-Only Tailored Hurghada Plan' : 'Your Custom ML Hurghada Journey',
      titleAr: nlu.adultsOnly ? 'برنامجك المخصص للبالغين فقط في الغردقة' : 'رحلتك المخصصة بنموذج Hurghada Go الذكي',
      subtitleEn: `${numDays} days · Powered 100% by Custom ML v2.0${nlu.adultsOnly ? ' · Kid-Free' : ''}`,
      subtitleAr: `${numDays} أيام · مُصمّم 100% بنموذجنا المُدرَّب v2.0${nlu.adultsOnly ? ' · خالٍ من الأطفال' : ''}`,
      days,
    };
  },
};
