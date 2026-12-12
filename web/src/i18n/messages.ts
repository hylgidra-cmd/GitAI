export type Lang = "kaa" | "uz" | "ru" | "en";

export const LANG_LABELS: Record<Lang, { short: string; native: string }> = {
  uz: { short: "UZB", native: "O‘zbekcha" },
  kaa: { short: "KAA", native: "Qaraqalpaqsha" },
  ru: { short: "RUS", native: "Русский" },
  en: { short: "ENG", native: "English" },
};

export const LANG_ORDER: Lang[] = ["uz", "kaa", "ru", "en"];

export interface UIStrings {
  brand: string;
  brandTagline: string;
  online: string;
  offlineMode: string;
  navHome: string;
  navExplore: string;
  navRoutes: string;
  navAI: string;
  navGuides: string;
  navAdmin: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  statPlaces: string;
  statLangs: string;
  statOffline: string;
  statAI: string;
  aboutBadge: string;
  aboutTitle: string;
  aboutSubtitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  missionTitle: string;
  missionDesc: string;
  missionPoint1: string;
  missionPoint2: string;
  missionPoint3: string;
  exploreTitle: string;
  exploreSubtitle: string;
  allClusters: string;
  allKinds: string;
  kindMuseum: string;
  kindFortress: string;
  kindMonument: string;
  kindCity: string;
  listenNow: string;
  pause: string;
  speed: string;
  transcript: string;
  sourcesAndLicense: string;
  qrInstantBadge: string;
  geofenceHint: string;
  geofenceAction: string;
  favorite: string;
  history: string;
  routesTitle: string;
  routesSubtitle: string;
  downloadBundle: string;
  bundleDownloaded: string;
  bundleSizeLimit: string;
  aiTitle: string;
  aiSub: string;
  aiPlaceholder: string;
  aiAsk: string;
  aiVoiceBtn: string;
  aiPhotoBtn: string;
  aiOfflineNotice: string;
  aiBadge: string;
  aiHelpful: string;
  aiNotHelpful: string;
  aiReportError: string;
  guidesTitle: string;
  guidesSub: string;
  filter4x4: string;
  bookGuide: string;
  requestSent: string;
  timer24h: string;
  cmsTitle: string;
  footerDesc: string;
  footerRegions: string;
  footerProduct: string;
}

export const UI_TEXT: Record<Lang, UIStrings> = {
  kaa: {
    brand: "Miras Audio",
    brandTagline: "Qaraqalpaqstan, Ózbekstan hám Jipek jolı audio-gidi",
    online: "Onlayn",
    offlineMode: "Oflayn rejim",
    navHome: "Bas bet",
    navExplore: "Obyektler",
    navRoutes: "Marshrutlar",
    navAI: "AI-Gid",
    navGuides: "Gidler",
    navAdmin: "CMS",
    heroBadge: "Qaraqalpaqstan · Ózbekstan · Dúnya júzi",
    heroTitle: "Hár bir tariyxıy estelik óz tilińizde sóyleydi",
    heroSubtitle:
      "QR-kod arqalı 1.5 sekundta audio-giddi qosıń, shólde internetsiz tıńlań, faktlerge tiykarlanǵan AI-gidten sorań hám tastıyıqlanǵan jergilikli gid jollań.",
    heroCtaPrimary: "Obyektlerdi kóriw",
    heroCtaSecondary: "QR-giddi sınaw",
    statPlaces: "Tariyxıy obyektler",
    statLangs: "4 til (UZB · KAA · RUS · ENG)",
    statOffline: "100% Oflayn PWA",
    statAI: "95%+ Faktli AI",
    aboutBadge: "Platforma haqqında",
    aboutTitle: "Sayaxatshılar ushın zamanagóy mádeniy serik",
    aboutSubtitle:
      "Muzeyler, qadimiy qalalar hám Aral boyı esteliklerin qosımsha ornatpastan, bir basıwda tereń túsinip sayaxat etiń.",
    step1Title: "QR skan etiw — 1.5 sekund",
    step1Desc: "Stendtegi QR-kodtı skan etiń: dizimnen ótiw yamasa qosımsha júklew shárt emes.",
    step2Title: "Oflayn paketler (≤150 MB)",
    step2Desc: "Wi-Fi arqalı marshruttı saqlap alıń hám Moynaq penen Ústirtte internetsiz tıńlań.",
    step3Title: "AI-Gid hám Tirik Gidler",
    step3Desc: "Muzey bazasına tiykarlanǵan AI juwapları hám tekserilgen 4×4 ekspediciya gidleri.",
    missionTitle: "Nege Miras Audio?",
    missionDesc:
      "Ózbekstanǵa jılına 11.6 mln nan aslam sayaxatshı keledi, biraq Qaraqalpaqstan hám aymaqlıq estelikler ushın sapalı oflayn audio-gid joq edi. Biz Qaraqalpaqstannan baslap, pútkil Ózbekstan hám dúnya bazarına shıǵatuǵın birinshi kóp tilli mádeniy platformanı jaratpaqtamız.",
    missionPoint1: "Qaraqalpaq tili (kaa) — tek tirik diktorlar dawısı (-16 LUFS)",
    missionPoint2: "AI tek muzey hám tariyxshılar tastıyıqlaǵan derekler tiykarında juwap beredi",
    missionPoint3: "Samarqand, Buxara, Xiywa hám xalıqaralıq baǵdarlarǵa keńeyiwshi arxitektura",
    exploreTitle: "Tariyxıy obyektler hám Interaktiv karta",
    exploreSubtitle: "Klaster boyınsha tańlań, GPS geofence arqalı jaqın esteliklerdi tabıń hám tıńlań.",
    allClusters: "Barlıq klasterler",
    allKinds: "Barlıq túrler",
    kindMuseum: "Muzey",
    kindFortress: "Qala-qorǵan",
    kindMonument: "Estelik",
    kindCity: "Qadimiy qala",
    listenNow: "Tıńlaw",
    pause: "Pauza",
    speed: "Tezlik",
    transcript: "Sinxron tekst",
    sourcesAndLicense: "Derek hám licenziya",
    qrInstantBadge: "1-Tap QR Audio",
    geofenceHint: "Siz obyekt aymaǵına kirdińiz. Audio-giddi qosayıq pa?",
    geofenceAction: "Tıńlaw",
    favorite: "Tańlanǵanlar",
    history: "Tariyx",
    routesTitle: "Marshrutlar hám Oflayn paketler",
    routesSubtitle: "Sapar aldınan Wi-Fi arqalı júklep alıń — shólde baylanıs joq jerde de tolıq isleydi.",
    downloadBundle: "Oflayn júklew",
    bundleDownloaded: "Oflayn ushın tayın",
    bundleSizeLimit: "Hár bir klaster paketi ≤ 150 MB (Opus audio + WebP foto + oflayn karta).",
    aiTitle: "Tastıyıqlanǵan AI-Gid",
    aiSub: "Tek tekserilgen muzey bazası boyınsha juwap beredi; derek joq bolsa «Bilmeymen» deydi.",
    aiPlaceholder: "Mısalı: Aral teńizi nege tartıldı yamasa Savickiy muzeyi qashan ashıldı?",
    aiAsk: "Soraw jiberiw",
    aiVoiceBtn: "Dawıslı soraw",
    aiPhotoBtn: "Foto / OCR",
    aiOfflineNotice: "AI-gid ushın internet kerek. Oflayn audio-gid hám karta islep tur.",
    aiBadge: "AI juwabı · Derekli",
    aiHelpful: "Paydalı",
    aiNotHelpful: "Paydasız",
    aiReportError: "Qátelik",
    guidesTitle: "Tastıyıqlanǵan jergilikli gidler",
    guidesSub: "Licenziyalı gidler, 4×4 jol tańlamas avto hám 24 saat ishinde juwap.",
    filter4x4: "Tek 4×4 jol tańlamas",
    bookGuide: "Soraw jiberiw",
    requestSent: "Sorawıńız gidke Telegram hám email arqalı jiberildi!",
    timer24h: "Gid 24 saat ishinde juwap beredi.",
    cmsTitle: "Redakciya CMS hám Admin panel",
    footerDesc: "Qaraqalpaqstan, Ózbekstan hám Jipek jolı boylap kóp tilli oflayn audio-gid hám AI platforması.",
    footerRegions: "Aymaqlar",
    footerProduct: "Platforma",
  },
  uz: {
    brand: "Miras Audio",
    brandTagline: "Qoraqalpog‘iston, O‘zbekiston va Ipak yo‘li audio-gidi",
    online: "Onlayn",
    offlineMode: "Oflayn rejim",
    navHome: "Bosh sahifa",
    navExplore: "Obyektlar",
    navRoutes: "Marshrutlar",
    navAI: "AI-Gid",
    navGuides: "Gidlar",
    navAdmin: "CMS",
    heroBadge: "Qoraqalpog‘iston · O‘zbekiston · Jahon bozori",
    heroTitle: "Har bir tarixiy obida o‘z tilingizda so‘zlaydi",
    heroSubtitle:
      "QR-kod orqali 1.5 soniyada audio-gidni ishga tushiring, cho‘lda internetsiz tinglang, faktlarga asoslangan AI-giddan so‘rang va tasdiqlangan mahalliy gid yollang.",
    heroCtaPrimary: "Obyektlarni ko‘rish",
    heroCtaSecondary: "QR-gidni sinash",
    statPlaces: "Tarixiy obyektlar",
    statLangs: "4 til (UZB · KAA · RUS · ENG)",
    statOffline: "100% Oflayn PWA",
    statAI: "95%+ Faktli AI",
    aboutBadge: "Loyiha haqida",
    aboutTitle: "Sayyohlar uchun zamonaviy madaniy hamroh",
    aboutSubtitle:
      "Muzeylar, qadimiy qal’alar va Orol bo‘yi yodgorliklarini ilova o‘rnatmasdan, bir bosishda chuqur anglab sayohat qiling.",
    step1Title: "QR skanerlash — 1.5 soniya",
    step1Desc: "Stenddagi QR-kodni skanerlang: ro‘yxatdan o‘tish yoki ilova yuklash shart emas.",
    step2Title: "Oflayn paketlar (≤150 MB)",
    step2Desc: "Wi-Fi orqali marshrutni yuklab oling va Mo‘ynoq hamda Ustyurtda internetsiz tinglang.",
    step3Title: "AI-Gid va Jonli Gidlar",
    step3Desc: "Muzey bazasiga tayangan AI javoblari va tekshirilgan 4×4 ekspeditsiya gidlari.",
    missionTitle: "Nega Miras Audio?",
    missionDesc:
      "O‘zbekistonga yiliga 11.6 milliondan ortiq xorijiy sayyoh tashrif buyuradi, ammo Qoraqalpog‘iston va hududiy yodgorliklar uchun sifatli oflayn audio-gid yo‘q edi. Biz Qoraqalpog‘istondan boshlab butun O‘zbekiston va jahon bozoriga chiqadigan ko‘p tilli madaniy startapni yaratmoqdamiz.",
    missionPoint1: "Qoraqalpoq tili (kaa) — faqat professional jonli diktorlar ovozida (-16 LUFS)",
    missionPoint2: "AI faqat muzey va tarixchilar tasdiqlagan manbalar asosida javob beradi",
    missionPoint3: "Samarqand, Buxoro, Xiva va xalqaro yo‘nalishlarga kengayuvchi arxitektura",
    exploreTitle: "Tarixiy obyektlar va Interaktiv xarita",
    exploreSubtitle: "Klaster bo‘yicha tanlang, GPS geofence orqali yaqin obidalarni toping va tinglang.",
    allClusters: "Barcha klasterlar",
    allKinds: "Barcha turlar",
    kindMuseum: "Muzey",
    kindFortress: "Qal’a",
    kindMonument: "Yodgorlik",
    kindCity: "Qadimiy shahar",
    listenNow: "Tinglash",
    pause: "Pauza",
    speed: "Tezlik",
    transcript: "Sinxron matn",
    sourcesAndLicense: "Manba va litsenziya",
    qrInstantBadge: "1-Tap QR Audio",
    geofenceHint: "Siz obyekt hududiga kirdingiz. Audio-gidni ishga tushiraylikmi?",
    geofenceAction: "Tinglash",
    favorite: "Sevimlilar",
    history: "Tarix",
    routesTitle: "Marshrutlar va Oflayn paketlar",
    routesSubtitle: "Safar oldidan Wi-Fi orqali yuklab oling — aloqa yo‘q cho‘l hududlarida ham to‘liq ishlaydi.",
    downloadBundle: "Oflayn yuklab olish",
    bundleDownloaded: "Oflayn uchun tayyor",
    bundleSizeLimit: "Har bir klaster paketi ≤ 150 MB (Opus audio + WebP foto + oflayn xarita).",
    aiTitle: "Tasdiqlangan AI-Gid",
    aiSub: "Faqat tekshirilgan muzey bazasi bo‘yicha javob beradi; manba topilmasa «Bilmayman» deydi.",
    aiPlaceholder: "Masalan: Orol dengizi nega qurigan yoki Savitskiy muzeyi qachon ochilgan?",
    aiAsk: "Savol yuborish",
    aiVoiceBtn: "Ovozli savol",
    aiPhotoBtn: "Foto / OCR",
    aiOfflineNotice: "AI-gid uchun internet kerak. Oflayn audio-gid va xarita ishlamoqda.",
    aiBadge: "AI javobi · Manbali",
    aiHelpful: "Foydali",
    aiNotHelpful: "Foydasiz",
    aiReportError: "Xatolik",
    guidesTitle: "Tasdiqlangan mahalliy gidlar",
    guidesSub: "Litsenziyali gidlar, 4×4 yo‘ltanlamas transport va 24 soat ichida javob.",
    filter4x4: "Faqat 4×4 transport",
    bookGuide: "Buyurtma berish",
    requestSent: "Buyurtmangiz gidga Telegram va email orqali yuborildi!",
    timer24h: "Gid 24 soat ichida javob beradi.",
    cmsTitle: "Tahririyat CMS va Admin panel",
    footerDesc: "Qoraqalpog‘iston, O‘zbekiston va Ipak yo‘li bo‘ylab ko‘p tilli oflayn audio-gid hamda AI platformasi.",
    footerRegions: "Hududlar",
    footerProduct: "Platforma",
  },
  ru: {
    brand: "Miras Audio",
    brandTagline: "Аудиогид Каракалпакстана, Узбекистана и Шёлкового пути",
    online: "Онлайн",
    offlineMode: "Офлайн-режим",
    navHome: "Главная",
    navExplore: "Объекты",
    navRoutes: "Маршруты",
    navAI: "AI-Гид",
    navGuides: "Гиды",
    navAdmin: "CMS",
    heroBadge: "Каракалпакстан · Узбекистан · Мировой масштаб",
    heroTitle: "Каждый памятник истории говорит на вашем языке",
    heroSubtitle:
      "Откройте аудиогид по QR за 1,5 секунды без установки, слушайте офлайн в пустыне, задавайте вопросы проверенному AI-гиду и бронируйте живых гидов.",
    heroCtaPrimary: "Открыть каталог",
    heroCtaSecondary: "Тест QR-гида",
    statPlaces: "Объектов наследия",
    statLangs: "4 языка (UZB · KAA · RUS · ENG)",
    statOffline: "100% Офлайн PWA",
    statAI: "95%+ Фактный AI",
    aboutBadge: "О платформе",
    aboutTitle: "Современный культурный спутник путешественника",
    aboutSubtitle:
      "Музеи, древние крепости Хорезма и Приаралье в одном лёгком веб-приложении с подтверждёнными источниками.",
    step1Title: "QR за 1,5 секунды",
    step1Desc: "Сканируйте QR у стенда — без скачивания из App Store и без регистрации.",
    step2Title: "Офлайн-пакеты (≤150 МБ)",
    step2Desc: "Скачайте маршрут по Wi‑Fi и слушайте в Мойнаке и на Устюрте без связи.",
    step3Title: "AI-Гид и Живые гиды",
    step3Desc: "Ответы AI строго по музейной базе и проверенные гиды с внедорожниками 4×4.",
    missionTitle: "Почему Miras Audio?",
    missionDesc:
      "Узбекистан принимает более 11,6 млн иностранных туристов в год, но для Каракалпакстана и древних крепостей не было офлайн-аудиогида с AI. Мы строим масштабируемую платформу от Каракалпакстана на весь Узбекистан и мировой рынок.",
    missionPoint1: "Каракалпакский язык (kaa) — только живые дикторы со студийным мастерингом (−16 LUFS)",
    missionPoint2: "AI отвечает только по проверенным музейным источникам и честно говорит «не знаю»",
    missionPoint3: "Мультитенант-архитектура для Самарканда, Бухары, Хивы и других стран",
    exploreTitle: "Объекты наследия и Интерактивная карта",
    exploreSubtitle: "Фильтруйте по кластерам, тестируйте GPS-геозоны и слушайте с синхронным текстом.",
    allClusters: "Все кластеры",
    allKinds: "Все типы",
    kindMuseum: "Музей",
    kindFortress: "Крепость",
    kindMonument: "Памятник",
    kindCity: "Древний город",
    listenNow: "Слушать",
    pause: "Пауза",
    speed: "Скорость",
    transcript: "Синхронный текст",
    sourcesAndLicense: "Источник и лицензия",
    qrInstantBadge: "1-Tap QR Аудио",
    geofenceHint: "Вы рядом с объектом. Запустить аудиогид?",
    geofenceAction: "Слушать",
    favorite: "Избранное",
    history: "История",
    routesTitle: "Маршруты и Офлайн-пакеты",
    routesSubtitle: "Загрузите маршрут по Wi‑Fi до выезда — работает в режиме «в самолёте».",
    downloadBundle: "Скачать офлайн",
    bundleDownloaded: "Готово к офлайну",
    bundleSizeLimit: "Каждый пакет кластера ≤ 150 МБ (Opus аудио + WebP фото + векторная карта).",
    aiTitle: "Проверенный AI-Гид",
    aiSub: "Отвечает строго по музейной базе с цитатами; вне базы — честное «Не знаю».",
    aiPlaceholder: "Например: Почему высохло Аральское море или когда основан музей Савицкого?",
    aiAsk: "Спросить",
    aiVoiceBtn: "Голосом",
    aiPhotoBtn: "Фото / OCR",
    aiOfflineNotice: "Для AI нужен интернет. Офлайн-аудиогид и карта работают без сети.",
    aiBadge: "Ответ AI · С цитатой",
    aiHelpful: "Полезно",
    aiNotHelpful: "Нет",
    aiReportError: "Ошибка",
    guidesTitle: "Верифицированные местные гиды",
    guidesSub: "Лицензированные гиды, внедорожники 4×4 и ответ в течение 24 часов.",
    filter4x4: "Только 4×4",
    bookGuide: "Оставить заявку",
    requestSent: "Заявка отправлена гиду в Telegram и на почту!",
    timer24h: "Гид ответит в течение 24 часов.",
    cmsTitle: "Редакционная CMS и Админ-панель",
    footerDesc: "Мультиязычный офлайн-аудиогид и AI-платформа для Каракалпакстана, Узбекистана и Шёлкового пути.",
    footerRegions: "Регионы",
    footerProduct: "Платформа",
  },
  en: {
    brand: "Miras Audio",
    brandTagline: "Karakalpakstan, Uzbekistan & Silk Road Audio Guide",
    online: "Online",
    offlineMode: "Offline Mode",
    navHome: "Home",
    navExplore: "Explore",
    navRoutes: "Routes",
    navAI: "AI Guide",
    navGuides: "Guides",
    navAdmin: "CMS",
    heroBadge: "Karakalpakstan · Uzbekistan · Global Scale",
    heroTitle: "Every monument speaks in your language",
    heroSubtitle:
      "Tap a QR code to start listening in 1.5 seconds with zero app install, download offline desert bundles, ask a fact-grounded AI guide, and book verified local guides.",
    heroCtaPrimary: "Explore Places",
    heroCtaSecondary: "Try QR Audio",
    statPlaces: "Heritage Sites",
    statLangs: "4 Languages (UZB · KAA · RUS · ENG)",
    statOffline: "100% Offline PWA",
    statAI: "95%+ Grounded AI",
    aboutBadge: "About the Platform",
    aboutTitle: "A modern cultural companion for curious travelers",
    aboutSubtitle:
      "Museums, Ancient Khorezm desert fortresses, and the Aral Sea brought to life in one lightweight web app backed by verified scholarship.",
    step1Title: "1.5-Second QR Start",
    step1Desc: "Scan any exhibit stand QR code — no App Store download or signup wall.",
    step2Title: "Offline Bundles (≤150 MB)",
    step2Desc: "Save full cluster routes on Wi-Fi and listen across Moynaq and Ustyurt with zero signal.",
    step3Title: "Grounded AI & Local Guides",
    step3Desc: "Museum-cited AI Q&A with photo OCR plus vetted local guides with 4×4 expedition vehicles.",
    missionTitle: "Why Miras Audio?",
    missionDesc:
      "Uzbekistan welcomes over 11.6M international visitors annually, yet Karakalpakstan and regional heritage lacked an offline AI audio guide. Built multi-tenant from day one, Miras Audio starts in Karakalpakstan and scales across Uzbekistan and global cultural destinations.",
    missionPoint1: "Karakalpak (kaa) narrated exclusively by native voice actors (−16 LUFS mastered)",
    missionPoint2: "RAG AI answers strictly from curated museum sources and honestly refuses out-of-scope queries",
    missionPoint3: "Multi-tenant architecture ready for Samarkand, Bukhara, Khiva, and international expansion",
    exploreTitle: "Heritage Sites & Interactive Map",
    exploreSubtitle: "Filter by cluster, test live GPS geofences, and listen with synchronized transcripts.",
    allClusters: "All Clusters",
    allKinds: "All Types",
    kindMuseum: "Museum",
    kindFortress: "Fortress",
    kindMonument: "Monument",
    kindCity: "Historic City",
    listenNow: "Listen",
    pause: "Pause",
    speed: "Speed",
    transcript: "Synchronized Transcript",
    sourcesAndLicense: "Verified Source & License",
    qrInstantBadge: "1-Tap QR Audio",
    geofenceHint: "You entered the site geofence. Start the audio guide?",
    geofenceAction: "Listen",
    favorite: "Saved",
    history: "History",
    routesTitle: "Curated Routes & Offline Bundles",
    routesSubtitle: "Download on Wi-Fi before heading into the desert — works smoothly in Airplane Mode.",
    downloadBundle: "Download Offline",
    bundleDownloaded: "Saved Offline",
    bundleSizeLimit: "Each cluster bundle is ≤ 150 MB (Opus audio + WebP photos + offline map).",
    aiTitle: "Fact-Grounded AI Guide",
    aiSub: "Answers strictly from verified museum sources with citations; honestly says 'I don't know' outside base.",
    aiPlaceholder: "e.g., Why did the Aral Sea shrink, or when was Savitsky Museum founded?",
    aiAsk: "Ask AI",
    aiVoiceBtn: "Voice PTT",
    aiPhotoBtn: "Photo / OCR",
    aiOfflineNotice: "AI requires internet. Offline audio guide and maps continue working normally.",
    aiBadge: "AI Answer · Cited",
    aiHelpful: "Helpful",
    aiNotHelpful: "Not helpful",
    aiReportError: "Report",
    guidesTitle: "Verified Local Guides",
    guidesSub: "Licensed guides, 4×4 expedition vehicles, and guaranteed 24-hour response.",
    filter4x4: "4×4 Vehicles Only",
    bookGuide: "Send Request",
    requestSent: "Your request was sent to the guide via Telegram & email!",
    timer24h: "Guide responds within 24 hours.",
    cmsTitle: "Editorial CMS & Admin Dashboard",
    footerDesc: "Multilingual offline audio guide & grounded AI platform for Karakalpakstan, Uzbekistan, and the Silk Road.",
    footerRegions: "Regions",
    footerProduct: "Platform",
  },
};
