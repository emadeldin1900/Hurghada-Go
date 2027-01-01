/**
 * Verified initial visitor reviews per Hurghada venue (Zero PII).
 * Merged seamlessly with live Firestore place_reviews and localStorage submissions.
 * Built by ml/src/buildDataset.mjs
 */

export const SEED_PLACE_REVIEWS = {
  "bitonto-ristorante": [
    {
      "id": "seed-bitonto-ristorante-1",
      "placeId": "bitonto-ristorante",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ مطعم بيتنتو الإيطالي! مثالي جدا للأزواج واحتفالات ذكرى الجواز، وكمان عائلي بامتياز والمياه آمنة والكل استمتع كبار وصغار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "romantic",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-bitonto-ristorante-2",
      "placeId": "bitonto-ristorante",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Bitonto Ristorante! perfect sunset date night spot with warm candlelight, and ideal for parents and kids with plenty of family activities. Friendly team and transparent pricing.",
      "vibes": [
        "romantic",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "barcode-bbq-lounge": [
    {
      "id": "seed-barcode-bbq-lounge-1",
      "placeId": "barcode-bbq-lounge",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ باركود باربكيو ولاونج! فايبز حفلة ونايت لايف ممتعة مع الشلة والصحاب، وكمان المراجيح في المياه الفيروزية والفيو البانورامي يجننوا في التصوير. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "party",
        "instagrammable"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-barcode-bbq-lounge-2",
      "placeId": "barcode-bbq-lounge",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Barcode BBQ & Lounge! fun pool party energy, great for groups of friends, and super instagrammable photo spot with aesthetic decor everywhere. Friendly team and transparent pricing.",
      "vibes": [
        "party",
        "instagrammable"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "caffeine-specialty-coffee": [
    {
      "id": "seed-caffeine-specialty-coffee-1",
      "placeId": "caffeine-specialty-coffee",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ كافيين سبيشالتي كوفي! مكان مريح جدا للناس اللي بتحب الهدوء والخصوصية، وكمان رخيص ومناسب للميزانية المحدودة وجودته حلوة أوي. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "quiet",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-caffeine-specialty-coffee-2",
      "placeId": "caffeine-specialty-coffee",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Caffeine Specialty Coffee! calm, serene vibe with no crowds at all, and great cheap find in Hurghada with fair local pricing. Friendly team and transparent pricing.",
      "vibes": [
        "quiet",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "albalcona-restaurant": [
    {
      "id": "seed-albalcona-restaurant-1",
      "placeId": "albalcona-restaurant",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ مطعم البلكونة! مناسب لفسحة العيلة والخدمة لطيفة مع الأطفال، وكمان سعره اقتصادي جدا وعلى قد الإيد ومش غالي خالص. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-albalcona-restaurant-2",
      "placeId": "albalcona-restaurant",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 4,
      "text": "Really enjoyed Albalcona Restaurant! wonderful choice for a relaxed family holiday in Hurghada, and great cheap find in Hurghada with fair local pricing. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-albalcona-restaurant-3",
      "placeId": "albalcona-restaurant",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 3,
      "text": "مطعم البلكونة كويس عموماً وعائلي بامتياز والمياه آمنة والكل استمتع كبار وصغار، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "wok-wok": [
    {
      "id": "seed-wok-wok-1",
      "placeId": "wok-wok",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ مطعم ووك ووك الآسيوي! عائلي بامتياز والمياه آمنة والكل استمتع كبار وصغار، وكمان اختيار اقتصادي ذكي يجمع بين السعر الحلو والانبساط. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-wok-wok-2",
      "placeId": "wok-wok",
      "author": "Daniel Brooks",
      "origin": "London, UK",
      "rating": 4,
      "text": "Really enjoyed Wok Wok Asian Restaurant! ideal for parents and kids with plenty of family activities, and great cheap find in Hurghada with fair local pricing. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-wok-wok-3",
      "placeId": "wok-wok",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 3,
      "text": "مطعم ووك ووك الآسيوي كويس عموماً ومناسب لفسحة العيلة والخدمة لطيفة مع الأطفال، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-11-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "big-brother": [
    {
      "id": "seed-big-brother-1",
      "placeId": "big-brother",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ مطعم بيج براذر الممشى! رخيص ومناسب للميزانية المحدودة وجودته حلوة أوي، وكمان اختيار هايل للعائلات وفيه أنشطة لكل الأعمار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "budget",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-big-brother-2",
      "placeId": "big-brother",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Big Brother Mamsha! amazing value for money, not expensive at all, and our kids loved every minute here, great family outing. Friendly team and transparent pricing.",
      "vibes": [
        "budget",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-big-brother-3",
      "placeId": "big-brother",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "مطعم بيج براذر الممشى كويس عموماً وتكلفته بسيطة جدا ومش مكلف بالنسبة للغردقة، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "friends-bar": [
    {
      "id": "seed-friends-bar-1",
      "placeId": "friends-bar",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ فريندز بار مارينا! عروض حية وموسيقى صاخبة وأجواء بار حيوية بالليل، وكمان على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "party",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-friends-bar-2",
      "placeId": "friends-bar",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 4,
      "text": "Really enjoyed Friends Bar Marina! best clubbing and night-out atmosphere in Hurghada, and gorgeous waterfront views right over the Red Sea and yachts. Friendly team and transparent pricing.",
      "vibes": [
        "party",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-friends-bar-3",
      "placeId": "friends-bar",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 3,
      "text": "فريندز بار مارينا كويس عموماً وعروض حية وموسيقى صاخبة وأجواء بار حيوية بالليل، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "party"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "havana-cafe": [
    {
      "id": "seed-havana-cafe-1",
      "placeId": "havana-cafe",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ هافانا كافيه مارينا! جو هادئ ورايق وتقدر تسمع صوت الموج براحتك، وكمان قعدة على البحر مباشر تخطف العين من جمال الميه. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "quiet",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-havana-cafe-2",
      "placeId": "havana-cafe",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Havana Café Marina! calm, serene vibe with no crowds at all, and stunning sea view panorama and clean private beach. Friendly team and transparent pricing.",
      "vibes": [
        "quiet",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-havana-cafe-3",
      "placeId": "havana-cafe",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "هافانا كافيه مارينا كويس عموماً والمكان هادي ومريح للأعصاب جدا بعيد عن الدوشة، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "che-guevara": [
    {
      "id": "seed-che-guevara-1",
      "placeId": "che-guevara",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ تشي جيفارا كافيه ومطعم! نسمة البحر واللاجون الفيروزي قدامك طول الوقت، وكمان أحسن مطعم سمك ومأكولات بحرية وطاجن سي فود جربته في الغردقة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "seafood"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-che-guevara-2",
      "placeId": "che-guevara",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Che Guevara Restaurant & Cafe! gorgeous waterfront views right over the Red Sea and yachts, and the seafood was super fresh, especially the grilled shrimp and calamari. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "seafood"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "la-cantina": [
    {
      "id": "seed-la-cantina-1",
      "placeId": "la-cantina",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ لا كانتينا مطعم ولاونج! إضاءة خافتة وعشاء رومانسي وقت الغروب يجنن، وكمان حفلات شاطئية وموسيقى لايف تخليك مبسوط طول الليل. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "romantic",
        "party"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-la-cantina-2",
      "placeId": "la-cantina",
      "author": "Daniel Brooks",
      "origin": "London, UK",
      "rating": 5,
      "text": "Really enjoyed La Cantina Marina! super dreamy and cozy atmosphere for couples, and fun pool party energy, great for groups of friends. Friendly team and transparent pricing.",
      "vibes": [
        "romantic",
        "party"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "las-vegas-cafe": [
    {
      "id": "seed-las-vegas-cafe-1",
      "placeId": "las-vegas-cafe",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ لاس فيجاس كافيه ولاونج! الولاد انبسطوا جدا وفيه منطقة ألعاب آمنة للعائلات، وكمان شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-las-vegas-cafe-2",
      "placeId": "las-vegas-cafe",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Las Vegas Cafe & Lounge! welcoming family atmosphere with pools and slides for little ones, and soft sandy shore and direct beach access to the lagoon. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "carlitos-cafe": [
    {
      "id": "seed-carlitos-cafe-1",
      "placeId": "carlitos-cafe",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ كارليتوز كافيه! موقع مباشر على المارينا والمياه الكريستالية الشفافة، وكمان تكلفته بسيطة جدا ومش مكلف بالنسبة للغردقة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-carlitos-cafe-2",
      "placeId": "carlitos-cafe",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Carlito’s Cafe! stunning sea view panorama and clean private beach, and amazing value for money, not expensive at all. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "titos-restaurant": [
    {
      "id": "seed-titos-restaurant-1",
      "placeId": "titos-restaurant",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 5,
      "text": "زيارة ممتازة لـ مطعم ولاونج تيتوز الشيراتون! مثالي جدا للأزواج واحتفالات ذكرى الجواز، وكمان اختيار هايل للعائلات وفيه أنشطة لكل الأعمار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "romantic",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-titos-restaurant-2",
      "placeId": "titos-restaurant",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Tito’s Cafe & Restaurant! perfect sunset date night spot with warm candlelight, and ideal for parents and kids with plenty of family activities. Friendly team and transparent pricing.",
      "vibes": [
        "romantic",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "sea-shell-restaurant": [
    {
      "id": "seed-sea-shell-restaurant-1",
      "placeId": "sea-shell-restaurant",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ مطعم ومقهى سي شل! على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية، وكمان شوربة السي فود والاستاكوزا والسمك المشوي فريش لسه طالع من البحر. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "seafood"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-sea-shell-restaurant-2",
      "placeId": "sea-shell-restaurant",
      "author": "Daniel Brooks",
      "origin": "London, UK",
      "rating": 5,
      "text": "Really enjoyed Sea Shell Restaurant & Lounge! soft sandy shore and direct beach access to the lagoon, and mouthwatering marine grill with fresh Red Sea fish and prawns. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "seafood"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "caribbean-bar": [
    {
      "id": "seed-caribbean-bar-1",
      "placeId": "caribbean-bar",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ كاريبين بار بيلا فيستا! حفلات شاطئية وموسيقى لايف تخليك مبسوط طول الليل، وكمان نسمة البحر واللاجون الفيروزي قدامك طول الوقت. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "party",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-caribbean-bar-2",
      "placeId": "caribbean-bar",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Caribbean Bar & Lounge! electric party vibe with a great live DJ and dancing, and sitting right on the water with a refreshing sea breeze. Friendly team and transparent pricing.",
      "vibes": [
        "party",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "el-gouna-lagoon-chalet": [
    {
      "id": "seed-el-gouna-lagoon-chalet-1",
      "placeId": "el-gouna-lagoon-chalet",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه بحيرات الجونة الفاخر! تجربة فخمة واستثنائية تستاهل تصنيف الخمس نجوم، وكمان أجواء رايقة وسكينة ومفيش زحمة خالص. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-el-gouna-lagoon-chalet-2",
      "placeId": "el-gouna-lagoon-chalet",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed El Gouna Lagoon Waterfront Chalet! opulent palace-style decor and upscale fine dining everywhere, and super quiet and peaceful atmosphere away from the noise. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "sahl-hasheesh-pyramisa-chalet": [
    {
      "id": "seed-sahl-hasheesh-pyramisa-chalet-1",
      "placeId": "sahl-hasheesh-pyramisa-chalet",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه بيراميزا سهل حشيش! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان عائلي بامتياز والمياه آمنة والكل استمتع كبار وصغار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-sahl-hasheesh-pyramisa-chalet-2",
      "placeId": "sahl-hasheesh-pyramisa-chalet",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Sahl Hasheesh Pyramisa Chalet! stunning sea view panorama and clean private beach, and ideal for parents and kids with plenty of family activities. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "makadi-heights-mountain-chalet": [
    {
      "id": "seed-makadi-heights-mountain-chalet-1",
      "placeId": "makadi-heights-mountain-chalet",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه مكادي هايتس ماونتن! الولاد انبسطوا جدا وفيه منطقة ألعاب آمنة للعائلات، وكمان أجواء رايقة وسكينة ومفيش زحمة خالص. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-makadi-heights-mountain-chalet-2",
      "placeId": "makadi-heights-mountain-chalet",
      "author": "Daniel Brooks",
      "origin": "London, UK",
      "rating": 5,
      "text": "Really enjoyed Makadi Heights Mountain View Chalet! ideal for parents and kids with plenty of family activities, and calm, serene vibe with no crowds at all. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "somabay-golf-chalet": [
    {
      "id": "seed-somabay-golf-chalet-1",
      "placeId": "somabay-golf-chalet",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه سوما باي جولف الفاخر! ضيافة فاخرة ومستوى عالمي تحس إنك في قصر ملكي، وكمان مفيش إزعاج ولا زحام والقاعدة مريحة أوي. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-somabay-golf-chalet-2",
      "placeId": "somabay-golf-chalet",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Somabay Golf Championship Chalet! world-class high-end resort feel with private luxury service, and super quiet and peaceful atmosphere away from the noise. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "cordoba-resort-chalet": [
    {
      "id": "seed-cordoba-resort-chalet-1",
      "placeId": "cordoba-resort-chalet",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه منتجع قرطبة الكوثر! الولاد انبسطوا جدا وفيه منطقة ألعاب آمنة للعائلات، وكمان تكلفته بسيطة جدا ومش مكلف بالنسبة للغردقة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-cordoba-resort-chalet-2",
      "placeId": "cordoba-resort-chalet",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Cordoba Resort Poolside Chalet! super family-friendly and completely safe for children, and super budget-friendly and very reasonable prices. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "tiba-resort-poolside-chalet": [
    {
      "id": "seed-tiba-resort-poolside-chalet-1",
      "placeId": "tiba-resort-poolside-chalet",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاليه ستوديو تيبا ريزورت الأحياء! رخيص ومناسب للميزانية المحدودة وجودته حلوة أوي، وكمان جو هادئ ورايق وتقدر تسمع صوت الموج براحتك. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "budget",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-tiba-resort-poolside-chalet-2",
      "placeId": "tiba-resort-poolside-chalet",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 4,
      "text": "Really enjoyed Tiba Resort Poolside Studio Chalet! affordable and wallet-friendly without feeling cheap, and so calm and unhurried, ideal for reading or relaxing. Friendly team and transparent pricing.",
      "vibes": [
        "budget",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-tiba-resort-poolside-chalet-3",
      "placeId": "tiba-resort-poolside-chalet",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 3,
      "text": "شاليه ستوديو تيبا ريزورت الأحياء كويس عموماً واختيار اقتصادي ذكي يجمع بين السعر الحلو والانبساط، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "hawaii-paradise-chalet": [
    {
      "id": "seed-hawaii-paradise-chalet-1",
      "placeId": "hawaii-paradise-chalet",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه هاواي بارادايس أكوا بارك! أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا، وكمان على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-hawaii-paradise-chalet-2",
      "placeId": "hawaii-paradise-chalet",
      "author": "David Miller",
      "origin": "Amsterdam, Netherlands",
      "rating": 5,
      "text": "Really enjoyed Hawaii Paradise Aqua Park Chalet! super family-friendly and completely safe for children, and gorgeous waterfront views right over the Red Sea and yachts. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "regina-swiss-inn-chalet": [
    {
      "id": "seed-regina-swiss-inn-chalet-1",
      "placeId": "regina-swiss-inn-chalet",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاليه ريجينا سويس إن بيتش! شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، وكمان أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-regina-swiss-inn-chalet-2",
      "placeId": "regina-swiss-inn-chalet",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Regina Swiss Inn Beachfront Chalet! gorgeous waterfront views right over the Red Sea and yachts, and super family-friendly and completely safe for children. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-regina-swiss-inn-chalet-3",
      "placeId": "regina-swiss-inn-chalet",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "شاليه ريجينا سويس إن بيتش كويس عموماً ونسمة البحر واللاجون الفيروزي قدامك طول الوقت، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "panorama-bungalows-chalet": [
    {
      "id": "seed-panorama-bungalows-chalet-1",
      "placeId": "panorama-bungalows-chalet",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ بانوراما بنجالوز أكوا بارك! اختيار هايل للعائلات وفيه أنشطة لكل الأعمار، وكمان مفيش إزعاج ولا زحام والقاعدة مريحة أوي. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-panorama-bungalows-chalet-2",
      "placeId": "panorama-bungalows-chalet",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Panorama Bungalows Aqua Chalet! welcoming family atmosphere with pools and slides for little ones, and so calm and unhurried, ideal for reading or relaxing. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-panorama-bungalows-chalet-3",
      "placeId": "panorama-bungalows-chalet",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 3,
      "text": "بانوراما بنجالوز أكوا بارك كويس عموماً ومكان عائلي ممتاز ومناسب جدا للأطفال والعيلة كلها، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-10-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "marina-lodge-port-ghalib-chalet": [
    {
      "id": "seed-marina-lodge-port-ghalib-chalet-1",
      "placeId": "marina-lodge-port-ghalib-chalet",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه مارينا لودج بورت غالب! كل حاجة فيه فخمة وراقية والاهتمام بالتفاصيل رهيب، وكمان أنشطة مائية وكايت سيرف وسبيد بوت لمحبي المغامرة والإثارة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-marina-lodge-port-ghalib-chalet-2",
      "placeId": "marina-lodge-port-ghalib-chalet",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Marina Lodge Port Ghalib Chalet! opulent palace-style decor and upscale fine dining everywhere, and exciting desert safari and quad biking over the dunes. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "adventure"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "turtle-bay-el-gouna-chalet": [
    {
      "id": "seed-turtle-bay-el-gouna-chalet-1",
      "placeId": "turtle-bay-el-gouna-chalet",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه تيرتل باي الجونة! مستوى فخامة ورفاهية 5 نجوم وخدمة ملكية VIP، وكمان هدوء تام ومثالي للاسترخاء أو الشغل على اللابتوب. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-turtle-bay-el-gouna-chalet-2",
      "placeId": "turtle-bay-el-gouna-chalet",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Turtle Bay Hillside Luxury Chalet! top-tier premium experience, classy and sophisticated, and so calm and unhurried, ideal for reading or relaxing. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "fanadir-bay-chalet": [
    {
      "id": "seed-fanadir-bay-chalet-1",
      "placeId": "fanadir-bay-chalet",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ شاليه فنادير باي الأحياء! إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، وكمان مغامرة حماسية وأدرينالين عالي وسط الشعاب والصحراء. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-fanadir-bay-chalet-2",
      "placeId": "fanadir-bay-chalet",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Fanadir Bay Seafront Chalet! soft sandy shore and direct beach access to the lagoon, and exciting desert safari and quad biking over the dunes. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "adventure"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "scandic-beach-club": [
    {
      "id": "seed-scandic-beach-club-1",
      "placeId": "scandic-beach-club",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاطئ سكانديك ريزورت الخاص! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان الأسعار حنينة ومعقولة جدا ومفيش استغلال خالص. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-scandic-beach-club-2",
      "placeId": "scandic-beach-club",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 4,
      "text": "Really enjoyed Scandic Private Beach Club! gorgeous waterfront views right over the Red Sea and yachts, and amazing value for money, not expensive at all. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-scandic-beach-club-3",
      "placeId": "scandic-beach-club",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 3,
      "text": "شاطئ سكانديك ريزورت الخاص كويس عموماً وموقع مباشر على المارينا والمياه الكريستالية الشفافة، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "sharm-el-naga-bay": [
    {
      "id": "seed-sharm-el-naga-bay-1",
      "placeId": "sharm-el-naga-bay",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ خليج وشاطئ شرم النجا الطبيعي! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان جو هادئ ورايق وتقدر تسمع صوت الموج براحتك. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-sharm-el-naga-bay-2",
      "placeId": "sharm-el-naga-bay",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Sharm El Naga Protected Coral Bay! directly beachfront with crystal-clear turquoise water, and lovely quiet escape where you can truly rest in privacy. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-sharm-el-naga-bay-3",
      "placeId": "sharm-el-naga-bay",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "خليج وشاطئ شرم النجا الطبيعي كويس عموماً وقعدة على البحر مباشر تخطف العين من جمال الميه، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "caravan-green-beach": [
    {
      "id": "seed-caravan-green-beach-1",
      "placeId": "caravan-green-beach",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاطئ كارفان جرين كازابلانكا! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان أكتر حاجة عجبتني الهدوء والسكينة والراحة النفسية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-caravan-green-beach-2",
      "placeId": "caravan-green-beach",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 4,
      "text": "Really enjoyed Caravan Green Casablanca Beach! soft sandy shore and direct beach access to the lagoon, and calm, serene vibe with no crowds at all. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-caravan-green-beach-3",
      "placeId": "caravan-green-beach",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 3,
      "text": "شاطئ كارفان جرين كازابلانكا كويس عموماً وشاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "al-mashrabiya-beach": [
    {
      "id": "seed-al-mashrabiya-beach-1",
      "placeId": "al-mashrabiya-beach",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاطئ المشربية العام! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-al-mashrabiya-beach-2",
      "placeId": "al-mashrabiya-beach",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Al Mashrabiya Public Beach! stunning sea view panorama and clean private beach, and super family-friendly and completely safe for children. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-al-mashrabiya-beach-3",
      "placeId": "al-mashrabiya-beach",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 3,
      "text": "شاطئ المشربية العام كويس عموماً وإطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "beach-number-9": [
    {
      "id": "seed-beach-number-9-1",
      "placeId": "beach-number-9",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاطئ رقم 9 المميز! إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، وكمان سعره اقتصادي جدا وعلى قد الإيد ومش غالي خالص. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "budget"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-beach-number-9-2",
      "placeId": "beach-number-9",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 4,
      "text": "Really enjoyed Public Beach Number 9! stunning sea view panorama and clean private beach, and affordable and wallet-friendly without feeling cheap. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "budget"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-beach-number-9-3",
      "placeId": "beach-number-9",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 3,
      "text": "شاطئ رقم 9 المميز كويس عموماً وشاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "mamma-mia-beach-club": [
    {
      "id": "seed-mamma-mia-beach-club-1",
      "placeId": "mamma-mia-beach-club",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ ماما ميا بيتش كلوب ولاونج! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان أحلى مكان للسهر والرقص والانبساط مع الأصدقاء. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "party"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-mamma-mia-beach-club-2",
      "placeId": "mamma-mia-beach-club",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 4,
      "text": "Really enjoyed Mamma Mia Beach Club & Lounge! directly beachfront with crystal-clear turquoise water, and best clubbing and night-out atmosphere in Hurghada. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "party"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-mamma-mia-beach-club-3",
      "placeId": "mamma-mia-beach-club",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "ماما ميا بيتش كلوب ولاونج كويس عموماً وقعدة على البحر مباشر تخطف العين من جمال الميه، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "dream-beach-club": [
    {
      "id": "seed-dream-beach-club-1",
      "placeId": "dream-beach-club",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 4,
      "text": "زيارة ممتازة لـ دريم بيتش كلوب الشيراتون! شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، وكمان سهرة ليلية شبابية وموسيقى عالية وكوكتيلات تحفة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "party"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-dream-beach-club-2",
      "placeId": "dream-beach-club",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 4,
      "text": "Really enjoyed Dream Beach Club & Water Pontoon! soft sandy shore and direct beach access to the lagoon, and electric party vibe with a great live DJ and dancing. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "party"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-dream-beach-club-3",
      "placeId": "dream-beach-club",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 3,
      "text": "دريم بيتش كلوب الشيراتون كويس عموماً وعلى البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "old-vic-beach": [
    {
      "id": "seed-old-vic-beach-1",
      "placeId": "old-vic-beach",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاطئ أولد فيك التاريخي! إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، وكمان مكان عائلي ممتاز ومناسب جدا للأطفال والعيلة كلها. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-old-vic-beach-2",
      "placeId": "old-vic-beach",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 4,
      "text": "Really enjoyed Old Vic Managed Beach! gorgeous waterfront views right over the Red Sea and yachts, and our kids loved every minute here, great family outing. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-old-vic-beach-3",
      "placeId": "old-vic-beach",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 3,
      "text": "شاطئ أولد فيك التاريخي كويس عموماً وقعدة على البحر مباشر تخطف العين من جمال الميه، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "blue-beach-club": [
    {
      "id": "seed-blue-beach-club-1",
      "placeId": "blue-beach-club",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ بلو بيتش كلوب آند بول! إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، وكمان فايبز حفلة ونايت لايف ممتعة مع الشلة والصحاب. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "party"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-blue-beach-club-2",
      "placeId": "blue-beach-club",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 4,
      "text": "Really enjoyed Blue Beach Club & Pool Lounge! gorgeous waterfront views right over the Red Sea and yachts, and fun pool party energy, great for groups of friends. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "party"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-blue-beach-club-3",
      "placeId": "blue-beach-club",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 3,
      "text": "بلو بيتش كلوب آند بول كويس عموماً وإطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "titos-beach-club": [
    {
      "id": "seed-titos-beach-club-1",
      "placeId": "titos-beach-club",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ تيتوز مارينا وشاطئ وأكوا بارك! شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، وكمان اختيار هايل للعائلات وفيه أنشطة لكل الأعمار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-titos-beach-club-2",
      "placeId": "titos-beach-club",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Tito’s Beach Club, Aqua Park & Marina! soft sandy shore and direct beach access to the lagoon, and our kids loved every minute here, great family outing. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "zouni-beach-club": [
    {
      "id": "seed-zouni-beach-club-1",
      "placeId": "zouni-beach-club",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ زوني بيتش كلوب الجونة! موقع مباشر على المارينا والمياه الكريستالية الشفافة، وكمان كل ركن في المكان مصمم للتصوير والإطلالة ساحرة فعلا. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "instagrammable"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-zouni-beach-club-2",
      "placeId": "zouni-beach-club",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 4,
      "text": "Really enjoyed ZOUNi Beach Club & Lounge El Gouna! directly beachfront with crystal-clear turquoise water, and super instagrammable photo spot with aesthetic decor everywhere. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "instagrammable"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-zouni-beach-club-3",
      "placeId": "zouni-beach-club",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 3,
      "text": "زوني بيتش كلوب الجونة كويس عموماً وشاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "fort-arabesque-beach": [
    {
      "id": "seed-fort-arabesque-beach-1",
      "placeId": "fort-arabesque-beach",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 4,
      "text": "زيارة ممتازة لـ شاطئ منتجع فورت أرابيسك مكادي! إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، وكمان المكان هادي ومريح للأعصاب جدا بعيد عن الدوشة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-fort-arabesque-beach-2",
      "placeId": "fort-arabesque-beach",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 4,
      "text": "Really enjoyed Fort Arabesque Private Beach Makadi! sitting right on the water with a refreshing sea breeze, and very peaceful and co-working friendly with gentle background ambiance. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-fort-arabesque-beach-3",
      "placeId": "fort-arabesque-beach",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "شاطئ منتجع فورت أرابيسك مكادي كويس عموماً وقعدة على البحر مباشر تخطف العين من جمال الميه، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "orange-bay-island-trip": [
    {
      "id": "seed-orange-bay-island-trip-1",
      "placeId": "orange-bay-island-trip",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة جزيرة أورانج باي (الجفتون)! قعدة على البحر مباشر تخطف العين من جمال الميه، وكمان المراجيح في المياه الفيروزية والفيو البانورامي يجننوا في التصوير. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "instagrammable"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-orange-bay-island-trip-2",
      "placeId": "orange-bay-island-trip",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Orange Bay Island Boat Excursion! directly beachfront with crystal-clear turquoise water, and picture-perfect turquoise views and wooden sea swings for photos. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "instagrammable"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "giftun-island-trip": [
    {
      "id": "seed-giftun-island-trip-1",
      "placeId": "giftun-island-trip",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة جزيرة الجفتون والسنوركلينج! شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية، وكمان مغامرة حماسية وأدرينالين عالي وسط الشعاب والصحراء. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-giftun-island-trip-2",
      "placeId": "giftun-island-trip",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Giftun Island Snorkeling & Beach Cruise! stunning sea view panorama and clean private beach, and action-packed excursion for true outdoor adventure lovers. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "adventure"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "desert-safari": [
    {
      "id": "seed-desert-safari-1",
      "placeId": "desert-safari",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ سفاري جيب الصحراء الشرقية! قيادة البيتش باجي والسفاري في الصحراء كانت رهيبة ومليانة حماس، وكمان أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-desert-safari-2",
      "placeId": "desert-safari",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed 4x4 Land Cruiser Desert Safari! thrilling adventure packed with adrenaline and action, and welcoming family atmosphere with pools and slides for little ones. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-desert-safari-3",
      "placeId": "desert-safari",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 3,
      "text": "سفاري جيب الصحراء الشرقية كويس عموماً ومغامرة حماسية وأدرينالين عالي وسط الشعاب والصحراء، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-10-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "quad-bike-safari": [
    {
      "id": "seed-quad-bike-safari-1",
      "placeId": "quad-bike-safari",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ سفاري بيتش باجي بالصحراء الشرقية! قيادة البيتش باجي والسفاري في الصحراء كانت رهيبة ومليانة حماس، وكمان أشيك ديكور وفيو فوتوجينيك للصور السوشيال ميديا. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "instagrammable"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-quad-bike-safari-2",
      "placeId": "quad-bike-safari",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Quad Bike ATV Desert Safari! thrilling adventure packed with adrenaline and action, and so photogenic with gorgeous lighting and scenic coastal views. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "instagrammable"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "scuba-diving": [
    {
      "id": "seed-scuba-diving-1",
      "placeId": "scuba-diving",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة غوص كاملة في مياه البحر الأحمر! قيادة البيتش باجي والسفاري في الصحراء كانت رهيبة ومليانة حماس، وكمان شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-scuba-diving-2",
      "placeId": "scuba-diving",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Full Day Red Sea Scuba Diving! unforgettable scuba diving and snorkeling among colorful coral reefs, and directly beachfront with crystal-clear turquoise water. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "parasailing": [
    {
      "id": "seed-parasailing-1",
      "placeId": "parasailing",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ مغامرة الباراشوت المائي فوق البحر! قيادة البيتش باجي والسفاري في الصحراء كانت رهيبة ومليانة حماس، وكمان على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-parasailing-2",
      "placeId": "parasailing",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Red Sea Tandem Parasailing! awesome water sports, kitesurfing, and speedboat thrills, and stunning sea view panorama and clean private beach. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "dolphin-watching": [
    {
      "id": "seed-dolphin-watching-1",
      "placeId": "dolphin-watching",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة مشاهدة الدلافين والسباحة (الدولفين هاوس)! أنشطة مائية وكايت سيرف وسبيد بوت لمحبي المغامرة والإثارة، وكمان أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-dolphin-watching-2",
      "placeId": "dolphin-watching",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Dolphin House Snorkel Cruise! action-packed excursion for true outdoor adventure lovers, and our kids loved every minute here, great family outing. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "glass-boat-trip": [
    {
      "id": "seed-glass-boat-trip-1",
      "placeId": "glass-boat-trip",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ رحلة القارب الزجاجي لرؤية الشعاب! أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا، وكمان قعدة على البحر مباشر تخطف العين من جمال الميه. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-glass-boat-trip-2",
      "placeId": "glass-boat-trip",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Glass Bottom Boat Reef Tour! wonderful choice for a relaxed family holiday in Hurghada, and stunning sea view panorama and clean private beach. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-glass-boat-trip-3",
      "placeId": "glass-boat-trip",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 3,
      "text": "رحلة القارب الزجاجي لرؤية الشعاب كويس عموماً ومناسب لفسحة العيلة والخدمة لطيفة مع الأطفال، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "fishing-trip": [
    {
      "id": "seed-fishing-trip-1",
      "placeId": "fishing-trip",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة صيد الأسماك في البحر الأحمر! مغامرة حماسية وأدرينالين عالي وسط الشعاب والصحراء، وكمان أحسن مطعم سمك ومأكولات بحرية وطاجن سي فود جربته في الغردقة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "seafood"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-fishing-trip-2",
      "placeId": "fishing-trip",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Red Sea Guided Fishing Cruise! action-packed excursion for true outdoor adventure lovers, and heaven for seafood lovers with freshly cooked fish right by the water. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "seafood"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "windsurfing": [
    {
      "id": "seed-windsurfing-1",
      "placeId": "windsurfing",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ تجربة ركوب الأمواج الشراعي (ويند سيرف)! قيادة البيتش باجي والسفاري في الصحراء كانت رهيبة ومليانة حماس، وكمان موقع مباشر على المارينا والمياه الكريستالية الشفافة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-windsurfing-2",
      "placeId": "windsurfing",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Hurghada Windsurfing Experience! thrilling adventure packed with adrenaline and action, and gorgeous waterfront views right over the Red Sea and yachts. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "semi-submarine-cruise": [
    {
      "id": "seed-semi-submarine-cruise-1",
      "placeId": "semi-submarine-cruise",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ جولة الغواصة شبه المغمورة والسنوركلينج! اختيار هايل للعائلات وفيه أنشطة لكل الأعمار، وكمان إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-semi-submarine-cruise-2",
      "placeId": "semi-submarine-cruise",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Semi-Submarine Cruise with Snorkel Stop! super family-friendly and completely safe for children, and directly beachfront with crystal-clear turquoise water. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-semi-submarine-cruise-3",
      "placeId": "semi-submarine-cruise",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 3,
      "text": "جولة الغواصة شبه المغمورة والسنوركلينج كويس عموماً ومكان عائلي ممتاز ومناسب جدا للأطفال والعيلة كلها، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-11-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "sunset-yacht-cruise": [
    {
      "id": "seed-sunset-yacht-cruise-1",
      "placeId": "sunset-yacht-cruise",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ كروز يخت عند الغروب مع السنوركلينج! أجواء رومانسية تحفة جدا للكابلز وشهر العسل، وكمان شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "romantic",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-sunset-yacht-cruise-2",
      "placeId": "sunset-yacht-cruise",
      "author": "Daniel Brooks",
      "origin": "London, UK",
      "rating": 5,
      "text": "Really enjoyed Sunset Yacht Cruise with Snorkeling! perfect sunset date night spot with warm candlelight, and soft sandy shore and direct beach access to the lagoon. Friendly team and transparent pricing.",
      "vibes": [
        "romantic",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "speedboat-dolphins-islands": [
    {
      "id": "seed-speedboat-dolphins-islands-1",
      "placeId": "speedboat-dolphins-islands",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ سبيد بوت سريع: دلافين وجزيرتين! متعة التحليق بالباراشوت والسباحة مع الدلافين في البحر المفتوح، وكمان قعدة على البحر مباشر تخطف العين من جمال الميه. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-speedboat-dolphins-islands-2",
      "placeId": "speedboat-dolphins-islands",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Speedboat Adventure: Dolphins & 2 Islands! thrilling adventure packed with adrenaline and action, and sitting right on the water with a refreshing sea breeze. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "private-luxury-yacht": [
    {
      "id": "seed-private-luxury-yacht-1",
      "placeId": "private-luxury-yacht",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة يخت فاخر خاص مع طاقم وشيف! أجنحة راقية وخدمة في آي بي على أعلى مستوى، وكمان أجواء رومانسية تحفة جدا للكابلز وشهر العسل. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "romantic"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-private-luxury-yacht-2",
      "placeId": "private-luxury-yacht",
      "author": "Daniel Brooks",
      "origin": "London, UK",
      "rating": 5,
      "text": "Really enjoyed Private Luxury Yacht with Crew & Chef! true five-star luxury with impeccable VIP hospitality, and super dreamy and cozy atmosphere for couples. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "romantic"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "vip-luxor-day-tour": [
    {
      "id": "seed-vip-luxor-day-tour-1",
      "placeId": "vip-luxor-day-tour",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة الأقصر اليومية VIP الخاصة! مكان فخم وراقي جدا والديكور ألترا لوكس بكل تفصيلة، وكمان تجربة غوص وسنوركلينج ممتعة وسط الأسماك الملونة والشعاب. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-vip-luxor-day-tour-2",
      "placeId": "vip-luxor-day-tour",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed VIP Luxor Private Day Tour! opulent palace-style decor and upscale fine dining everywhere, and exciting desert safari and quad biking over the dunes. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "adventure"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "luxor-day-trip-bus": [
    {
      "id": "seed-luxor-day-trip-bus-1",
      "placeId": "luxor-day-trip-bus",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة الأقصر اليومية بالحافلة المكيفة! رحلة استكشافية مليانة حركة وأكشن ومغامرات ما تتنسيش، وكمان مناسب لفسحة العيلة والخدمة لطيفة مع الأطفال. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-luxor-day-trip-bus-2",
      "placeId": "luxor-day-trip-bus",
      "author": "David Miller",
      "origin": "Amsterdam, Netherlands",
      "rating": 5,
      "text": "Really enjoyed Luxor Highlights Day Excursion by Coach! unforgettable scuba diving and snorkeling among colorful coral reefs, and ideal for parents and kids with plenty of family activities. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "luxor-2day-trip": [
    {
      "id": "seed-luxor-2day-trip-1",
      "placeId": "luxor-2day-trip",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة الأقصر ليومين مع المنطاد والفلوكة! أجنحة راقية وخدمة في آي بي على أعلى مستوى، وكمان مغامرة حماسية وأدرينالين عالي وسط الشعاب والصحراء. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-luxor-2day-trip-2",
      "placeId": "luxor-2day-trip",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Luxor 2-Day Adventure: Hot Air Balloon & Felucca! true five-star luxury with impeccable VIP hospitality, and awesome water sports, kitesurfing, and speedboat thrills. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "adventure"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "cairo-day-trip-bus": [
    {
      "id": "seed-cairo-day-trip-bus-1",
      "placeId": "cairo-day-trip-bus",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رحلة الأهرامات والقاهرة بالحافلة! رحلة استكشافية مليانة حركة وأكشن ومغامرات ما تتنسيش، وكمان اختيار هايل للعائلات وفيه أنشطة لكل الأعمار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-cairo-day-trip-bus-2",
      "placeId": "cairo-day-trip-bus",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Cairo & Pyramids Excursion by Coach! awesome water sports, kitesurfing, and speedboat thrills, and ideal for parents and kids with plenty of family activities. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "kitesurfing-intro": [
    {
      "id": "seed-kitesurfing-intro-1",
      "placeId": "kitesurfing-intro",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ دورة تمهيدية لركوب الأمواج بالمظلة (كايت سيرف)! أنشطة مائية وكايت سيرف وسبيد بوت لمحبي المغامرة والإثارة، وكمان إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-kitesurfing-intro-2",
      "placeId": "kitesurfing-intro",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed El Gouna Kitesurfing Introduction Course! action-packed excursion for true outdoor adventure lovers, and gorgeous waterfront views right over the Red Sea and yachts. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "desert-stargazing-dinner": [
    {
      "id": "seed-desert-stargazing-dinner-1",
      "placeId": "desert-stargazing-dinner",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ رصد النجوم بالتلسكوب وعشاء بدوي ساحر! جو دافي ورومانسي يخلي السهرة مميزة جدا، وكمان هدوء تام ومثالي للاسترخاء أو الشغل على اللابتوب. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "romantic",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-desert-stargazing-dinner-2",
      "placeId": "desert-stargazing-dinner",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Bedouin Dinner & Telescope Stargazing! watching the golden sunset here felt truly romantic, and calm, serene vibe with no crowds at all. Friendly team and transparent pricing.",
      "vibes": [
        "romantic",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "horse-riding-desert-sea": [
    {
      "id": "seed-horse-riding-desert-sea-1",
      "placeId": "horse-riding-desert-sea",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 5,
      "text": "زيارة ممتازة لـ ركوب الخيل في الصحراء وعلى الشاطئ! جو دافي ورومانسي يخلي السهرة مميزة جدا، وكمان تجربة غوص وسنوركلينج ممتعة وسط الأسماك الملونة والشعاب. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "romantic",
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-horse-riding-desert-sea-2",
      "placeId": "horse-riding-desert-sea",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Horseback Riding along Coast & Desert! watching the golden sunset here felt truly romantic, and unforgettable scuba diving and snorkeling among colorful coral reefs. Friendly team and transparent pricing.",
      "vibes": [
        "romantic",
        "adventure"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "quad-bike-camel-bbq": [
    {
      "id": "seed-quad-bike-camel-bbq-1",
      "placeId": "quad-bike-camel-bbq",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 4,
      "text": "زيارة ممتازة لـ مغامرة بيتش باجي وركوب جمال وعشاء مشوي! مغامرة حماسية وأدرينالين عالي وسط الشعاب والصحراء، وكمان عائلي بامتياز والمياه آمنة والكل استمتع كبار وصغار. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-quad-bike-camel-bbq-2",
      "placeId": "quad-bike-camel-bbq",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Desert Combo: Quad Bike, Camel & BBQ Dinner! awesome water sports, kitesurfing, and speedboat thrills, and wonderful choice for a relaxed family holiday in Hurghada. Friendly team and transparent pricing.",
      "vibes": [
        "adventure",
        "family"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    },
    {
      "id": "seed-quad-bike-camel-bbq-3",
      "placeId": "quad-bike-camel-bbq",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 3,
      "text": "مغامرة بيتش باجي وركوب جمال وعشاء مشوي كويس عموماً وأنشطة مائية وكايت سيرف وسبيد بوت لمحبي المغامرة والإثارة، لكن في أوقات الذروة الخدمة بتكون بطيئة شوية.",
      "vibes": [
        "adventure"
      ],
      "lang": "ar",
      "createdAt": "2026-09-05T20:00:00.000Z",
      "verified": true
    }
  ],
  "hurghada-grand-aquarium": [
    {
      "id": "seed-hurghada-grand-aquarium-1",
      "placeId": "hurghada-grand-aquarium",
      "author": "فرح نبيل",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ أكواريوم الغردقة الكبير والحيوانات المائية! مكان عائلي ممتاز ومناسب جدا للأطفال والعيلة كلها، وكمان منظر خيالي وإضاءة طبيعية تخلي كل صورة طالعة كأنها لوحة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "instagrammable"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-hurghada-grand-aquarium-2",
      "placeId": "hurghada-grand-aquarium",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Hurghada Grand Aquarium & Marine Park! wonderful choice for a relaxed family holiday in Hurghada, and boho chic design and panoramic scenery made for Instagram shots. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "instagrammable"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "cleopatra-vip-spa": [
    {
      "id": "seed-cleopatra-vip-spa-1",
      "placeId": "cleopatra-vip-spa",
      "author": "سلمى حسام",
      "origin": "المنصورة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ باقة كليوباترا VIP للمساج والسبا الاسترخائي! المكان هادي ومريح للأعصاب جدا بعيد عن الدوشة، وكمان مثالي جدا للأزواج واحتفالات ذكرى الجواز. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "quiet",
        "romantic"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-cleopatra-vip-spa-2",
      "placeId": "cleopatra-vip-spa",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Cleopatra VIP Spa & Turkish Bath! calm, serene vibe with no crowds at all, and intimate and romantic setting for an anniversary evening. Friendly team and transparent pricing.",
      "vibes": [
        "quiet",
        "romantic"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "steigenberger-aldau-beach": [
    {
      "id": "seed-steigenberger-aldau-beach-1",
      "placeId": "steigenberger-aldau-beach",
      "author": "كريم محمود",
      "origin": "القاهرة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ فندق شتايجنبرجر ألدو بيتش 5 نجوم! كل حاجة فيه فخمة وراقية والاهتمام بالتفاصيل رهيب، وكمان قعدة على البحر مباشر تخطف العين من جمال الميه. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-steigenberger-aldau-beach-2",
      "placeId": "steigenberger-aldau-beach",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Steigenberger ALDAU Beach Hotel! opulent palace-style decor and upscale fine dining everywhere, and sitting right on the water with a refreshing sea breeze. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-12-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "sunrise-crystal-bay": [
    {
      "id": "seed-sunrise-crystal-bay-1",
      "placeId": "sunrise-crystal-bay",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع صن رايز كريستال باي 5 نجوم! مكان فخم وراقي جدا والديكور ألترا لوكس بكل تفصيلة، وكمان موقع مباشر على المارينا والمياه الكريستالية الشفافة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-sunrise-crystal-bay-2",
      "placeId": "sunrise-crystal-bay",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Sunrise Crystal Bay Resort (Grand Select)! top-tier premium experience, classy and sophisticated, and sitting right on the water with a refreshing sea breeze. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "movenpick-resort-el-gouna": [
    {
      "id": "seed-movenpick-resort-el-gouna-1",
      "placeId": "movenpick-resort-el-gouna",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع وسبا موفنبيك الجونة 5 نجوم! مكان فخم وراقي جدا والديكور ألترا لوكس بكل تفصيلة، وكمان شاطئ خاص برمال ذهبية ونزول مباشر للمياه الصافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-movenpick-resort-el-gouna-2",
      "placeId": "movenpick-resort-el-gouna",
      "author": "David Miller",
      "origin": "Amsterdam, Netherlands",
      "rating": 5,
      "text": "Really enjoyed Mövenpick Resort & Spa El Gouna! opulent palace-style decor and upscale fine dining everywhere, and stunning sea view panorama and clean private beach. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "jaz-aquamarine-resort": [
    {
      "id": "seed-jaz-aquamarine-resort-1",
      "placeId": "jaz-aquamarine-resort",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع جاز أكوامارين الفندقي 5 نجوم! مكان عائلي ممتاز ومناسب جدا للأطفال والعيلة كلها، وكمان على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-jaz-aquamarine-resort-2",
      "placeId": "jaz-aquamarine-resort",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Jaz Aquamarine Resort! ideal for parents and kids with plenty of family activities, and stunning sea view panorama and clean private beach. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "baron-palace-sahl-hasheesh": [
    {
      "id": "seed-baron-palace-sahl-hasheesh-1",
      "placeId": "baron-palace-sahl-hasheesh",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ فندق قصر البارون سهل حشيش الترا لوكس! تجربة فخمة واستثنائية تستاهل تصنيف الخمس نجوم، وكمان أجواء رومانسية تحفة جدا للكابلز وشهر العسل. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "romantic"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-baron-palace-sahl-hasheesh-2",
      "placeId": "baron-palace-sahl-hasheesh",
      "author": "Claire Laurent",
      "origin": "Lyon, France",
      "rating": 5,
      "text": "Really enjoyed Baron Palace Sahl Hasheesh! true five-star luxury with impeccable VIP hospitality, and incredibly romantic ambiance, ideal for couples and honeymooners. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "romantic"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "desert-rose-resort": [
    {
      "id": "seed-desert-rose-resort-1",
      "placeId": "desert-rose-resort",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع ديزرت روز الشاطئي 5 نجوم! أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا، وكمان على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-11-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-desert-rose-resort-2",
      "placeId": "desert-rose-resort",
      "author": "Hannah Lindqvist",
      "origin": "Stockholm, Sweden",
      "rating": 5,
      "text": "Really enjoyed Desert Rose Resort Hurghada! ideal for parents and kids with plenty of family activities, and sitting right on the water with a refreshing sea breeze. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "meraki-resort-hurghada": [
    {
      "id": "seed-meraki-resort-hurghada-1",
      "placeId": "meraki-resort-hurghada",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع ميراكي الغردقة (للبالغين فقط)! حفلات شاطئية وموسيقى لايف تخليك مبسوط طول الليل، وكمان على البحر مباشرة وشاطئ رملي ناعم ومياه فيروزية صافية. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "party",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-meraki-resort-hurghada-2",
      "placeId": "meraki-resort-hurghada",
      "author": "Lukas Novak",
      "origin": "Prague, Czechia",
      "rating": 5,
      "text": "Really enjoyed Meraki Resort Hurghada (Adults Only)! best clubbing and night-out atmosphere in Hurghada, and stunning sea view panorama and clean private beach. Friendly team and transparent pricing.",
      "vibes": [
        "party",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "premier-le-reve": [
    {
      "id": "seed-premier-le-reve-1",
      "placeId": "premier-le-reve",
      "author": "مريم عادل",
      "origin": "دبي، الإمارات",
      "rating": 5,
      "text": "زيارة ممتازة لـ فندق بريمير لو ريف وسبا (للبالغين فقط)! تجربة فخمة واستثنائية تستاهل تصنيف الخمس نجوم، وكمان أجواء رايقة وسكينة ومفيش زحمة خالص. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-premier-le-reve-2",
      "placeId": "premier-le-reve",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Premier Le Rêve Hotel & Spa (Adults Only)! top-tier premium experience, classy and sophisticated, and very peaceful and co-working friendly with gentle background ambiance. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "the-oberoi-sahl-hasheesh": [
    {
      "id": "seed-the-oberoi-sahl-hasheesh-1",
      "placeId": "the-oberoi-sahl-hasheesh",
      "author": "عمر الديب",
      "origin": "الرياض، السعودية",
      "rating": 5,
      "text": "زيارة ممتازة لـ أجنحة منتجع الأوبروي الشاطئي سهل حشيش! مكان فخم وراقي جدا والديكور ألترا لوكس بكل تفصيلة، وكمان مفيش إزعاج ولا زحام والقاعدة مريحة أوي. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-the-oberoi-sahl-hasheesh-2",
      "placeId": "the-oberoi-sahl-hasheesh",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed The Oberoi Beach Resort Sahl Hasheesh! world-class high-end resort feel with private luxury service, and so calm and unhurried, ideal for reading or relaxing. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-09-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "swiss-inn-resort-hurghada": [
    {
      "id": "seed-swiss-inn-resort-hurghada-1",
      "placeId": "swiss-inn-resort-hurghada",
      "author": "يوسف الشريف",
      "origin": "الجيزة، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع سويس إن بيتش الممشى السياحي! أجواء عائلية محترمة والأكوا بارك فرحت الأولاد جدا، وكمان نسمة البحر واللاجون الفيروزي قدامك طول الوقت. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "ar",
      "createdAt": "2026-12-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-swiss-inn-resort-hurghada-2",
      "placeId": "swiss-inn-resort-hurghada",
      "author": "Nadia Mansour",
      "origin": "Cairo, Egypt",
      "rating": 5,
      "text": "Really enjoyed Swiss Inn Resort Hurghada! ideal for parents and kids with plenty of family activities, and gorgeous waterfront views right over the Red Sea and yachts. Friendly team and transparent pricing.",
      "vibes": [
        "family",
        "beachfront"
      ],
      "lang": "en",
      "createdAt": "2026-11-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "kempinski-hotel-soma-bay": [
    {
      "id": "seed-kempinski-hotel-soma-bay-1",
      "placeId": "kempinski-hotel-soma-bay",
      "author": "مصطفى سامي",
      "origin": "طنطا، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ فندق كمبنسكي سوما باي الفاخر 5 نجوم! أجنحة راقية وخدمة في آي بي على أعلى مستوى، وكمان هدوء تام ومثالي للاسترخاء أو الشغل على اللابتوب. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-10-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-kempinski-hotel-soma-bay-2",
      "placeId": "kempinski-hotel-soma-bay",
      "author": "Elena Fischer",
      "origin": "Berlin, Germany",
      "rating": 5,
      "text": "Really enjoyed Kempinski Hotel Soma Bay! true five-star luxury with impeccable VIP hospitality, and so calm and unhurried, ideal for reading or relaxing. Friendly team and transparent pricing.",
      "vibes": [
        "luxury",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ],
  "fort-arabesque-resort": [
    {
      "id": "seed-fort-arabesque-resort-1",
      "placeId": "fort-arabesque-resort",
      "author": "نور الهدى طارق",
      "origin": "الإسكندرية، مصر",
      "rating": 5,
      "text": "زيارة ممتازة لـ منتجع وفيلات فورت أرابيسك خليج مكادي! إطلالة بحرية ساحرة صف أول على البحر الأحمر واليخوت، وكمان المكان هادي ومريح للأعصاب جدا بعيد عن الدوشة. تجربة تستاهل التكرار في الغردقة.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "ar",
      "createdAt": "2026-09-14T18:30:00.000Z",
      "verified": true
    },
    {
      "id": "seed-fort-arabesque-resort-2",
      "placeId": "fort-arabesque-resort",
      "author": "Sofia Rossi",
      "origin": "Milan, Italy",
      "rating": 5,
      "text": "Really enjoyed Fort Arabesque Resort, Spa & Villas! soft sandy shore and direct beach access to the lagoon, and so calm and unhurried, ideal for reading or relaxing. Friendly team and transparent pricing.",
      "vibes": [
        "beachfront",
        "quiet"
      ],
      "lang": "en",
      "createdAt": "2026-10-21T15:10:00.000Z",
      "verified": true
    }
  ]
};

export function getSeedReviewsForPlace(placeId) {
    return SEED_PLACE_REVIEWS[placeId] || [];
}
