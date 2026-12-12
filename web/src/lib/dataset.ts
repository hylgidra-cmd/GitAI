import { Lang } from "@/i18n/messages";

export interface ParagraphTiming {
  index: number;
  start_s: number;
  end_s: number;
}

export interface SourceRef {
  title: string;
  author?: string;
  license: string;
}

export interface PlaceItem {
  id: string;
  cluster_slug: "nukus" | "aral" | "khorezm-fortresses" | "uzbekistan-silk-road";
  region_name: Record<Lang, string>;
  slug: string;
  kind: "museum" | "fortress" | "monument" | "city";
  era: string;
  hours: string;
  image_url: string;
  accent_gradient: string;
  lat: number;
  lng: number;
  geofence_radius_m: number;
  qr_hash: string;
  titles: Record<Lang, string>;
  summaries: Record<Lang, string>;
  bodies: Record<Lang, string>;
  audio_url?: string | null;
  audio_duration_s: number;
  paragraph_timings: ParagraphTiming[];
  source_refs: SourceRef[];
  status: "draft" | "in_review" | "published";
  version: number;
}

export interface RouteItem {
  id: string;
  slug: string;
  cluster_slug: string;
  image_url: string;
  names: Record<Lang, string>;
  descriptions: Record<Lang, string>;
  length_km: number;
  duration_min: number;
  place_slugs: string[];
  bundle_mb: number;
}

export interface GuideItem {
  id: string;
  display_name: string;
  city: string;
  avatar_initials: string;
  avatar_color: string;
  bio: Record<Lang, string>;
  languages: Lang[];
  specialties: string[];
  has_4x4: boolean;
  vehicle: string;
  price_from_usd: number;
  rating: number;
  reviews_count: number;
  status: "pending" | "approved" | "rejected";
}

export const PLACES_DATASET: PlaceItem[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    cluster_slug: "nukus",
    region_name: {
      kaa: "Nókis · Qaraqalpaqstan",
      uz: "Nukus · Qoraqalpog‘iston",
      ru: "Нукус · Каракалпакстан",
      en: "Nukus · Karakalpakstan",
    },
    slug: "savitsky-museum",
    kind: "museum",
    era: "1966 · XX Century Avant-Garde",
    hours: "09:00 – 18:00 (Tue–Sun)",
    image_url:
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-teal-900 via-cyan-800 to-amber-700",
    lat: 42.4647,
    lng: 59.6122,
    geofence_radius_m: 60,
    qr_hash: "savitsky01",
    titles: {
      kaa: "I.V. Savickiy atındaǵı Qaraqalpaqstan kórkem óner muzeyi",
      uz: "I.V. Savitskiy nomidagi Qoraqalpog‘iston san’at muzeyi",
      ru: "Государственный музей искусств им. И.В. Савицкого",
      en: "Savitsky Karakalpakstan State Art Museum",
    },
    summaries: {
      kaa: "Dúnyadaǵı eń iri rus avangardı hám Qaraqalpaq xalıq ámeliy kórkem óneri toplamı.",
      uz: "Dunyodagi eng boy rus avangardi va Qoraqalpoq xalq amaliy san’ati kolleksiyasi.",
      ru: "Вторая в мире коллекция русского авангарда и сокровищница культуры Приаралья.",
      en: "The world's second-largest Russian avant-garde collection and Karakalpak heritage treasure.",
    },
    bodies: {
      kaa:
        "1966-jılı súwretshi hám etnograf Igor Savickiy tárepinen Nókiste shólkemlestirilgen bul muzey dúnyada «Qumlıqtaǵı Luvr» degen at penen belgili. Onıń qorında 80 000 nan aslam biybaha eksponat saqlanadı.\n\n" +
        "Muzeydiń tiykarǵı maqtanıshı — XX ásirdiń birinshi yarımındaǵı rus hám túrkistan avangardı shıǵarmaları. Savickiy qadaǵan etilgen hám umıtılıp baratırǵan súwretshilerdiń mıńlaǵan kartinaların Nókiske alıp kelip, dúnya mádeniyatı ushın saqlap qalǵan.\n\n" +
        "Etnografiya hám arxeologiya bólimlerinde bolsa Qaraqalpaq hayallarınıń gúmis zergerlik buyımları, milliy kiyim-kenshekler, gilemshilik úlgileri hám Áyyemgi Xorezmniń zardushtiylik dáwirine tiyisli terrakota músinleri kórsetilgen.",
      uz:
        "1966-yilda rassom va etnograf Igor Savitskiy tomonidan Nukusda asos solingan ushbu muzey dunyo miqyosida «Sahrodagi Luvr» nomi bilan mashhur. Uning fondida 80 000 dan ortiq noyob eksponat saqlanadi.\n\n" +
        "Muzeyning asosiy boyligi — XX asrning birinchi yarmiga oid rus va Turkiston avangardi asarlari. Savitskiy o‘z davrida taqiqlangan va yo‘qolib ketish xavfi ostida qolgan rassomlarning minglab kartinalarini Nukusga keltirib, jahon san’ati uchun asrab qolgan.\n\n" +
        "Etnografiya va arxeologiya zallarida qoraqalpoq xalqining kumush zargarlik buyumlari, kashtachilik namunalari, gilamdo‘zlik san’ati hamda Qadimgi Xorazmning zardushtiylik davriga oid noyob terrakota haykallari namoyish etiladi.",
      ru:
        "Основанный в 1966 году художником и этнографом Игорем Савицким в Нукусе, музей получил мировую известность как «Лувр в пустыне». В его фондах хранится более 80 000 уникальных экспонатов.\n\n" +
        "Главное сокровище собрания — вторая в мире по значимости коллекция русского и туркестанского авангарда первой половины XX века. Савицкий спас тысячи полотен опальных мастеров, собрав их вдали от столичной цензуры.\n\n" +
        "В залах этнографии и археологии представлены каракалпакские серебряные украшения, традиционная вышивка, ковры и редкие терракотовые статуэтки Древнего Хорезма.",
      en:
        "Founded in 1966 in Nukus by artist and ethnographer Igor Savitsky, this museum is celebrated worldwide as the 'Louvre in the Desert', preserving more than 80,000 artifacts and artworks.\n\n" +
        "Its crown jewel is the world's second-largest collection of early 20th-century Russian and Turkestan avant-garde painting. Working far from Soviet censorship, Savitsky rescued thousands of forbidden masterpieces from oblivion.\n\n" +
        "Alongside fine art, the museum's ethnography and archaeology galleries showcase Karakalpak silver jewelry, hand-woven textiles, and terracotta sculptures excavated from Ancient Khorezm.",
    },
    audio_duration_s: 165,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 55 },
      { index: 1, start_s: 55, end_s: 110 },
      { index: 2, start_s: 110, end_s: 165 },
    ],
    source_refs: [
      {
        title: "Savitsky Museum Scientific Catalogue (Nukus, 2024)",
        author: "Museum Curatorial Board",
        license: "CC-BY-4.0 / Museum Agreement #14",
      },
    ],
    status: "published",
    version: 2,
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    cluster_slug: "nukus",
    region_name: {
      kaa: "Xojeli · Qaraqalpaqstan",
      uz: "Xo‘jayli · Qoraqalpog‘iston",
      ru: "Ходжейли · Каракалпакстан",
      en: "Khodjeyli · Karakalpakstan",
    },
    slug: "mizdakhan",
    kind: "fortress",
    era: "IV c. BCE – XIV c. CE",
    hours: "08:00 – 19:00 (Daily)",
    image_url:
      "https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-amber-900 via-orange-800 to-stone-800",
    lat: 42.3983,
    lng: 59.3831,
    geofence_radius_m: 80,
    qr_hash: "mizdakhan1",
    titles: {
      kaa: "Mizdaxan arxeologiyalıq-memorial kompleksi",
      uz: "Mizdaxon arxeologik-memorial majmuasi",
      ru: "Археологический комплекс Миздахкан",
      en: "Mizdakhan Archaeological Complex",
    },
    summaries: {
      kaa: "200 gektarlıq áyyemgi qala, Mazlumxan Sulıw jer astı maqbarası hám Gáwir-qala.",
      uz: "200 gektarlik qadimiy nekropol, Mazlumxon Sulu yer osti maqbarasi va Gavur-qal’a.",
      ru: "Древний некрополь на 200 га, подземный мавзолей Мазлумхан-Сулу и цитадель Гяур-кала.",
      en: "200-hectare ancient necropolis with the underground Mazlumkhan Sulu Mausoleum and Gyaur-Kala.",
    },
    bodies: {
      kaa:
        "Mizdaxan — Xojeli qalası janındaǵı úsh tóbelikte 200 gektardan aslam maydandı iyelegen áyyemgi qala hám ziyarat kompleksi. Onıń tariyxı b.e.sh. IV ásirden XIV ásirge shekemgi 18 ásirlik dáwirdi óz ishine aladı.\n\n" +
        "Komplekstiń eń ájayıp esteligi — XII–XIV ásirlerge tiyisli Mazlumxan Sulıw jer astı maqbarası. Kók kafel menen bezelgen gúmbezli zal jer astında qurılǵan bolıp, Orta Aziya arxitekturasında kem ushırasatuǵın úlgi esaplanadı.\n\n" +
        "Tóbelikte sonday-aq 25 metrlik Shamun-Nabi maqbarası, Xalifa Erejep hám «Dúnya saatı» dep atalatuǵın belgili diywal jaylasqan.",
      uz:
        "Mizdaxon — Xo‘jayli shahri yaqinidagi uch tepalikda 200 gektardan ziyod maydonni egallagan qadimiy shahar va ziyorat majmuasi. Uning tarixi miloddan avvalgi IV asrdan milodiy XIV asrgacha bo‘lgan davrni qamrab oladi.\n\n" +
        "Majmuaning eng noyob obidasi — XII–XIV asrlarga oid Mazlumxon Sulu yer osti maqbarasidir. Moviy koshinlar bilan bezatilgan gumbazli zal yer sathidan pastda barpo etilgan bo‘lib, Markaziy Osiyo me’morchiligida kamyob namuna hisoblanadi.\n\n" +
        "Tepalikda shuningdek 25 metrlik Shamun-Nabi maqbarasi, Xalifa Erejep maqbarasi va xalq orasida «Dunyo soati» deb ataluvchi afsonaviy devor joylashgan.",
      ru:
        "Миздахкан — древний город и один из крупнейших некрополей Центральной Азии площадью свыше 200 гектаров близ Ходжейли. Жизнь здесь не прерывалась с IV века до н.э. по XIV век н.э.\n\n" +
        "Жемчужина комплекса — подземный мавзолей Мазлумхан-Сулу (XII–XIV вв.). Его купольный зал с бирюзовой майоликой скрыт под землёй, что делает памятник уникальным для исламской архитектуры региона.\n\n" +
        "На соседних холмах возвышаются мавзолей Шамун-Наби с семью куполами, мавзолей Халифа Ереджепа и легендарные «Мировые часы».",
      en:
        "Mizdakhan is an ancient city and one of Central Asia's most atmospheric necropolises, spreading across 200 hectares on three hills near Khodjeyli with continuous history from the 4th century BCE to the 14th century CE.\n\n" +
        "Its architectural highlight is the 12th–14th century underground Mausoleum of Mazlumkhan Sulu, whose turquoise-tiled domed chamber descends beneath the desert earth.\n\n" +
        "Nearby stand the seven-domed Shamun-Nabi Mausoleum, the ruins of Khalifa Yerejep, and the fabled mudbrick 'World Clock' wall.",
    },
    audio_duration_s: 140,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 47 },
      { index: 1, start_s: 47, end_s: 95 },
      { index: 2, start_s: 95, end_s: 140 },
    ],
    source_refs: [
      {
        title: "Archaeology of Ancient Khorezm & Mizdakhan",
        author: "V.N. Yagodin / Karakalpak Branch Academy of Sciences",
        license: "CC-BY-4.0",
      },
    ],
    status: "published",
    version: 2,
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    cluster_slug: "aral",
    region_name: {
      kaa: "Moynaq · Aral boyı",
      uz: "Mo‘ynoq · Orol bo‘yi",
      ru: "Мойнак · Приаралье",
      en: "Moynaq · Aral Sea Basin",
    },
    slug: "ship-graveyard",
    kind: "monument",
    era: "1960s – Present · Ecological Memorial",
    hours: "Open 24/7",
    image_url:
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-sky-900 via-slate-800 to-amber-800",
    lat: 43.7885,
    lng: 59.0315,
    geofence_radius_m: 100,
    qr_hash: "moynaqship",
    titles: {
      kaa: "Moynaq kemeler qoyımshılıǵı",
      uz: "Mo‘ynoq kemalar qabristoni",
      ru: "Кладбище кораблей в Мойнаке",
      en: "Moynaq Ship Graveyard",
    },
    summaries: {
      kaa: "Burınǵı port qalasındaǵı Aral teńizi tartılıwınıń tariyxıy esteligi.",
      uz: "Sobiq port shahridagi Orol dengizi qurishining ta’sirli ramziy yodgorligi.",
      ru: "Пронзительный памятник ушедшему Аральскому морю на дне бывшей бухты.",
      en: "Haunting fleet of rusted fishing trawlers resting on the dry seabed of the Aral Sea.",
    },
    bodies: {
      kaa:
        "XX ásirdiń ortalarına shekem Moynaq Aral teńizindegi eń iri balıqshılıq portı bolıp, bul jerde onlaǵan kemeler hám balıq konserva zavodı jumıs islegen.\n\n" +
        "1960-jıllardan baslap Ámiwdárya hám Sırdárya suwlarınıń paxta atızların suwǵarıwǵa kóp jumsalıwı sebepli teńiz qáddi tez tómenledi hám jaǵa Moynaqtan 100 kilometrden uzaqqa shegindi.\n\n" +
        "Búgingi kúnde qurǵaǵan teńiz túbinde turǵan kemeler dúnyaǵa tábiyattı qorǵaw zárúrligin esletetuǵın ashıq aspan astındaǵı memorialǵa aylanǵan.",
      uz:
        "XX asr o‘rtalarigacha Mo‘ynoq Orol dengizidagi eng yirik baliqchilik porti bo‘lib, bu yerda o‘nlab kemalar va yirik baliq konserva kombinati faoliyat yuritgan.\n\n" +
        "1960-yillardan boshlab Amudaryo va Sirdaryo suvlarining qishloq xo‘jaligi sug‘orishiga haddan ziyod yo‘naltirilishi oqibatida dengiz sathi keskin pasayib, qirg‘oq Mo‘ynoqdan 100 km dan uzoqqa chekingan.\n\n" +
        "Bugun qurigan dengiz tubida qolgan zanglagan kemalar butun insoniyatga tabiatni asrash mas’uliyatini eslatuvchi ochiq osmon ostidagi yodgorlikka aylangan.",
      ru:
        "До середины XX века Мойнак был оживлённым рыболовецким портом Аральского моря с крупным консервным комбинатом и собственным флотом.\n\n" +
        "С 1960-х годов масштабный забор воды из Амударьи и Сырдарьи на орошение привёл к стремительному обмелению: береговая линия отступила от Мойнака более чем на 100 километров.\n\n" +
        "Сегодня корпуса рыболовных судов на песчаном дне бывшей бухты стали всемирно известным мемориалом экологической памяти.",
      en:
        "Until the mid-20th century, Moynaq thrived as the bustling fishing port of the Aral Sea, home to a busy trawler fleet and a major cannery.\n\n" +
        "Beginning in the 1960s, massive diversion of the Amu Darya and Syr Darya rivers for irrigation drained the basin, pushing the shoreline more than 100 kilometers away from the town.\n\n" +
        "Today, the weathered steel hulls resting on the Aralkum sands stand as an open-air monument to ecological stewardship and resilience.",
    },
    audio_duration_s: 130,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 43 },
      { index: 1, start_s: 43, end_s: 88 },
      { index: 2, start_s: 88, end_s: 130 },
    ],
    source_refs: [
      {
        title: "Aral Sea Basin Historical & Ecological Archive",
        author: "Moynaq Museum of the Aral Sea",
        license: "CC-BY-4.0",
      },
    ],
    status: "published",
    version: 2,
  },
  {
    id: "11111111-1111-1111-1111-111111111104",
    cluster_slug: "aral",
    region_name: {
      kaa: "Moynaq · Aral boyı",
      uz: "Mo‘ynoq · Orol bo‘yi",
      ru: "Мойнак · Приаралье",
      en: "Moynaq · Aral Sea Basin",
    },
    slug: "aral-sea-museum",
    kind: "museum",
    era: "1984 · Regional Ecology Museum",
    hours: "09:00 – 18:00 (Daily)",
    image_url:
      "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-cyan-900 via-teal-800 to-slate-800",
    lat: 43.7871,
    lng: 59.031,
    geofence_radius_m: 60,
    qr_hash: "aralmuseum",
    titles: {
      kaa: "Aral teńizi tariyxı muzeyi",
      uz: "Orol dengizi tarixi muzeyi",
      ru: "Музей истории Аральского моря",
      en: "Aral Sea History Museum",
    },
    summaries: {
      kaa: "Balıqshılıq floti arxivi, Aral tábiyatı hám F. Madgazin kartinaları.",
      uz: "Baliqchilik floti arxivi, Orol tabiati va F. Madgazin asarlari ekspozitsiyasi.",
      ru: "Архив рыболовного флота, природа Приаралья и живопись Ф. Мадгазина.",
      en: "Archive of the Aral fishing fleet, regional biodiversity, and paintings by F. Madgazin.",
    },
    bodies: {
      kaa:
        "Moynaqtaǵı Aral teńizi tariyxı muzeyi qalanıń teńiz boyındaǵı gúllengen dáwirin hám onıń keyingi ekologiyalıq ózgerislerin foto-hújjetler arqalı sáwlelendiredi.\n\n" +
        "Muzey zalında Aral boyı flora hám faunası, balıqshılardıń ásbap-úskeneleri, sonday-aq F. Madgazin hám R. Matevosyannıń Aralǵa arnalǵan súwretleri saqlanǵan.",
      uz:
        "Mo‘ynoqdagi Orol dengizi tarixi muzeyi shaharning dengiz bo‘yidagi gullab-yashnagan davri va ekologik o‘zgarishlarini noyob fotohujjatlar orqali hikoya qiladi.\n\n" +
        "Ekspozitsiyada Orol bo‘yi flora va faunasi, baliqchilik anjomlari hamda F. Madgazin va R. Matevosyanning Orol mavzusidagi rangtasvir asarlari jamlangan.",
      ru:
        "Музей истории Аральского моря в Мойнаке хранит редкие фотохроники эпохи расцвета порта, навигационные приборы и историю жителей побережья.\n\n" +
        "Особое место занимают полотна художников Ф. Мадгазина и Р. Матевосяна, запечатлевших живое море и быт рыбаков.",
      en:
        "The Aral Sea History Museum in Moynaq preserves rare photographs from the port's golden era, maritime instruments, and personal stories of coastal families.\n\n" +
        "Its gallery highlights evocative seascapes by artists F. Madgazin and R. Matevosyan who painted the sea before its retreat.",
    },
    audio_duration_s: 95,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 48 },
      { index: 1, start_s: 48, end_s: 95 },
    ],
    source_refs: [
      {
        title: "Moynaq Aral Sea Museum Guidebook",
        author: "Ministry of Culture & Tourism",
        license: "CC-BY-4.0",
      },
    ],
    status: "published",
    version: 1,
  },
  {
    id: "11111111-1111-1111-1111-111111111105",
    cluster_slug: "khorezm-fortresses",
    region_name: {
      kaa: "Ellikqala · Áyyemgi Xorezm",
      uz: "Ellikqal’a · Qadimgi Xorazm",
      ru: "Элликкала · Древний Хорезм",
      en: "Ellikkala · Ancient Khorezm",
    },
    slug: "ayaz-kala",
    kind: "fortress",
    era: "IV c. BCE – VII c. CE",
    hours: "Open 24/7 (Best at sunrise/sunset)",
    image_url:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-amber-800 via-yellow-800 to-stone-900",
    lat: 42.0117,
    lng: 60.6514,
    geofence_radius_m: 100,
    qr_hash: "ayazkala01",
    titles: {
      kaa: "Ayaz-qala kompleks qorǵanları",
      uz: "Ayoz-qal’a majmuasi",
      ru: "Крепостной комплекс Аяз-кала",
      en: "Ayaz-Kala Desert Fortress Complex",
    },
    summaries: {
      kaa: "Qızılqum shóliniń shetindegi úsh áyyemgi qorǵan hám keń panorama.",
      uz: "Qizilqum cho‘li chekkasidagi uchta qadimiy istehkom va betakror manzara.",
      ru: "Три древние крепости Хорезма на скалистом плато у пустыни Кызылкум.",
      en: "Three dramatic mudbrick fortresses overlooking the Kyzylkum Desert and Lake Ayazkol.",
    },
    bodies: {
      kaa:
        "Ayaz-qala — Qızılqum shóliniń shetinde, Sultan Úyis tawları eteginde jaylasqan Áyyemgi Xorezmniń úsh qorǵanınan ibarat arxeologiyalıq estelik (b.e.sh. IV ásir — b.e. VII ásir).\n\n" +
        "Ayaz-qala-1 60 metrlik tik jartas ústinde qurılıp, shegara gúzeti hám qorǵanıw wazıypasın atqarǵan. Onıń 10 metrlik diywalları házirge shekem jaqsı saqlanǵan.\n\n" +
        "Tómendegi Ayaz-qala-2 hám Ayaz-qala-3 bolsa Kushan dáwirindegi húkimdar sarayı hám áskeriy garnizon sıpatında xızmet etken.",
      uz:
        "Ayoz-qal’a — Qizilqum cho‘li chekkasida, Sulton Uvays tog‘lari etagida joylashgan Qadimgi Xorazmning uchta istehkomidan iborat ulkan majmua (mil. avv. IV asr — mil. VII asr).\n\n" +
        "Ayoz-qal’a-1 balandligi 60 metrlik tik qoya ustida bunyod etilib, shimoliy chegaralarni qo‘riqlash vazifasini bajargan. Uning qalin paxsa devorlari bugungacha hayratlanarli darajada saqlangan.\n\n" +
        "Pastdagi Ayoz-qal’a-2 va Ayoz-qal’a-3 esa Kushon davrida hukmdor saroyi va yirik harbiy garnizon sifatida xizmat qilgan.",
      ru:
        "Аяз-кала — живописный комплекс из трёх городищ Древнего Хорезма на границе пустыни Кызылкум, датируемый IV веком до н.э. — VII веком н.э.\n\n" +
        "Верхняя крепость Аяз-кала-1 возвышается на 60-метровом плато и служила пограничным форпостом с десятками полукруглых башен.\n\n" +
        "Ниже расположены Аяз-кала-2 и Аяз-кала-3 — феодальный замок и укреплённый гарнизон кушанской эпохи.",
      en:
        "Ayaz-Kala is a breathtaking triad of Ancient Khorezm mudbrick fortresses rising on the edge of the Kyzylkum Desert, spanning the 4th century BCE to the 7th century CE.\n\n" +
        "Ayaz-Kala 1 crowns a 60-meter cliff with formidable double walls and semicircular watchtowers that once guarded the northern Silk Road frontier.\n\n" +
        "Below it sit Ayaz-Kala 2 and Ayaz-Kala 3, serving as a Kushan-era noble residence and fortified military garrison.",
    },
    audio_duration_s: 125,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 42 },
      { index: 1, start_s: 42, end_s: 84 },
      { index: 2, start_s: 84, end_s: 125 },
    ],
    source_refs: [
      {
        title: "Ancient Khorezm Fortresses Monograph",
        author: "S.P. Tolstov Expedition Archive",
        license: "CC-BY-4.0",
      },
    ],
    status: "published",
    version: 2,
  },
  {
    id: "11111111-1111-1111-1111-111111111106",
    cluster_slug: "khorezm-fortresses",
    region_name: {
      kaa: "Ellikqala · Áyyemgi Xorezm",
      uz: "Ellikqal’a · Qadimgi Xorazm",
      ru: "Элликкала · Древний Хорезм",
      en: "Ellikkala · Ancient Khorezm",
    },
    slug: "toprak-kala",
    kind: "fortress",
    era: "II – III c. CE · Royal Capital",
    hours: "08:00 – 19:00 (Daily)",
    image_url:
      "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-orange-900 via-amber-800 to-stone-800",
    lat: 41.9261,
    lng: 60.8225,
    geofence_radius_m: 90,
    qr_hash: "toprakkala",
    titles: {
      kaa: "Topıraq-qala — Áyyemgi Xorezm paytaxtı",
      uz: "Tuproq-qal’a — Qadimgi Xorazm poytaxti",
      ru: "Топрак-кала — древняя столица Хорезма",
      en: "Toprak-Kala Royal Citadel",
    },
    summaries: {
      kaa: "II–III ásirlerdegi Xorezm shaxlarınıń saray-qorǵanı hám «Shaxlar zalı».",
      uz: "II–III asrlardagi Xorazm shohlarining saroy-qal’asi va «Shohlar zali».",
      ru: "Династический дворец царей Хорезма II–III вв. с Залом царей и архивом.",
      en: "2nd–3rd century royal palace of the Khorezmian kings, famed for its Hall of Kings.",
    },
    bodies: {
      kaa:
        "Topıraq-qala — b.e. II–III ásirlerinde Áyyemgi Xorezm húkimdarlarınıń rezidenciyası bolǵan saray-qala. 1938-jılı S.P. Tolstov basshılıǵındaǵı ekspediciya tárepinen ashılǵan.\n\n" +
        "Saray ishinde «Shaxlar zalı», «Qara qorǵawshılar zalı» hám bálent diywal súwretleri, sonday-aq teri hám aǵashqa jazılǵan áyyemgi Xorezm arxivi tabılǵan.",
      uz:
        "Tuproq-qal’a — milodiy II–III asrlarda Qadimgi Xorazm hukmdorlarining qarorgohi bo‘lgan shohona saroy-qal’a. 1938-yilda S.P. Tolstov ekspeditsiyasi tomonidan kashf etilgan.\n\n" +
        "Saroyda «Shohlar zali», «Qora soqchilar zali», noyob devoriy suratlar hamda charm va yog‘ochga bitilgan qadimgi Xorazm davlat arxivi topilgan.",
      ru:
        "Топрак-кала — династическая столица и дворцовый комплекс царей Древнего Хорезма II–III веков н.э., открытый экспедицией С.П. Толстова в 1938 году.\n\n" +
        "Археологи нашли здесь знаменитый «Зал царей» с глиняными статуями, фрески и древний хозяйственный архив на коже и дереве.",
      en:
        "Toprak-Kala served as the dynastic royal palace of Ancient Khorezm in the 2nd–3rd centuries CE, dramatically excavated by S.P. Tolstov's expedition starting in 1938.\n\n" +
        "Inside its monumental brick citadel, archaeologists uncovered the sculpted Hall of Kings, vivid murals, and the earliest administrative archives of Khorezm on leather and wood.",
    },
    audio_duration_s: 110,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 55 },
      { index: 1, start_s: 55, end_s: 110 },
    ],
    source_refs: [
      {
        title: "Toprak-Kala Palace Excavations",
        author: "Khorezm Archaeological Expedition",
        license: "CC-BY-4.0",
      },
    ],
    status: "published",
    version: 1,
  },
  {
    id: "11111111-1111-1111-1111-111111111107",
    cluster_slug: "khorezm-fortresses",
    region_name: {
      kaa: "Ámiwdárya boyı · Qaraqalpaqstan",
      uz: "Amudaryo bo‘yi · Qoraqalpog‘iston",
      ru: "Долина Амударьи · Каракалпакстан",
      en: "Amu Darya Valley · Karakalpakstan",
    },
    slug: "chilpyk",
    kind: "monument",
    era: "I – IV c. CE · Zoroastrian Dakhma",
    hours: "Open 24/7",
    image_url:
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-stone-800 via-amber-900 to-teal-900",
    lat: 42.2647,
    lng: 60.0886,
    geofence_radius_m: 80,
    qr_hash: "chilpyk001",
    titles: {
      kaa: "Shılpıq zardushtiylik daxması",
      uz: "Chilpiq zardushtiylik daxmasi",
      ru: "Чилпык — зороастрийская дахма",
      en: "Chilpyk Zoroastrian Tower of Silence",
    },
    summaries: {
      kaa: "Ámiwdárya boyındaǵı 35 metrlik tóbelikte jaylasqan diametri 65 metrli zardushtiylik daxması.",
      uz: "Amudaryo bo‘yidagi 35 metrlik tepalikda qad rostlagan diametri 65 metrli qadimiy daxma.",
      ru: "Круглая зороастрийская «Башня молчания» диаметром 65 м на 35-метровом холме.",
      en: "Circular 65-meter Zoroastrian Tower of Silence perched on a hill above the Amu Darya.",
    },
    bodies: {
      kaa:
        "Shılpıq — Nókisten 43 kilometr qublada, Ámiwdárya jaǵasındaǵı 35 metrlik tabiyǵıy tóbelikte qurılǵan zardushtiylik daxması (b.e. I–IV ásirleri).\n\n" +
        "Onıń sheńber sıyaqlı diywallarınıń diametri 65 metr, bálentligi 15 metrge jetedi. Búgingi kúnde Shılpıq Qaraqalpaqstan Respublikasınıń mámleketlik gerbinde de sáwlelengen.",
      uz:
        "Chilpiq — Nukusdan 43 km janubda, Amudaryo qirg‘og‘idagi 35 metrlik tabiiy tepalikda barpo etilgan zardushtiylik daxmasi (milodiy I–IV asrlar).\n\n" +
        "Doira shaklidagi qal’a diametri 65 metr, devor balandligi esa 15 metrga yetadi. Chilpiq tasviri bugun Qoraqalpog‘iston Respublikasi davlat gerbidan ham joy olgan.",
      ru:
        "Чилпык — монументальная зороастрийская дахма I–IV веков н.э., возвышающаяся на 35-метровом холме в 43 км к югу от Нукуса у берега Амударьи.\n\n" +
        "Диаметр кольцевой стены достигает 65 метров, а высота — 15 метров. Силуэт Чилпыка изображён на государственном гербе Каракалпакстана.",
      en:
        "Chilpyk is a monumental 1st–4th century Zoroastrian dakhma (Tower of Silence) crowning a 35-meter conical hill 43 km south of Nukus beside the Amu Darya.\n\n" +
        "Its circular mudbrick ring measures 65 meters across and up to 15 meters high, and its iconic silhouette appears on the state emblem of Karakalpakstan.",
    },
    audio_duration_s: 90,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 45 },
      { index: 1, start_s: 45, end_s: 90 },
    ],
    source_refs: [
      {
        title: "Monuments of Ancient Khorezm",
        author: "Institute of History & Archaeology",
        license: "CC-BY-4.0",
      },
    ],
    status: "published",
    version: 1,
  },
  {
    id: "11111111-1111-1111-1111-111111111108",
    cluster_slug: "uzbekistan-silk-road",
    region_name: {
      kaa: "Samarqand · Ózbekstan (Keńeyiw)",
      uz: "Samarqand · O‘zbekiston (Kengayish)",
      ru: "Самарканд · Узбекистан (Расширение)",
      en: "Samarkand · Uzbekistan Expansion",
    },
    slug: "registan-samarkand",
    kind: "city",
    era: "XV – XVII c. · UNESCO World Heritage",
    hours: "08:00 – 20:00 (Daily)",
    image_url:
      "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1200&q=80",
    accent_gradient: "from-blue-900 via-teal-800 to-amber-700",
    lat: 39.6548,
    lng: 66.9757,
    geofence_radius_m: 100,
    qr_hash: "registan01",
    titles: {
      kaa: "Samarqand Registan maydanı (Ózbekstan keńeyiwi)",
      uz: "Samarqand Registon maydoni (O‘zbekiston kengayishi)",
      ru: "Площадь Регистан в Самарканде (Расширение)",
      en: "Registan Square, Samarkand (Uzbekistan Scale)",
    },
    summaries: {
      kaa: "Uluǵbek, Sherdor hám Tillya-Kori medreselerinen ibarat Jipek jolı júregi.",
      uz: "Ulug‘bek, Sherdor va Tillakori madrasalaridan iborat Ipak yo‘li yuragi.",
      ru: "Сердце Шёлкового пути: медресе Улугбека, Шердор и Тилля-Кари.",
      en: "Heart of the Silk Road: Ulugh Beg, Sher-Dor, and Tilya-Kori madrasahs.",
    },
    bodies: {
      kaa:
        "Registan — Samarqandtıń tariyxıy orayı hám Jipek jolınıń eń belgili arxitekturalıq ansambli. Bul jerde XV–XVII ásirlerde qurılǵan úsh ullı medrese birlesken.\n\n" +
        "Miras Audio platformasınıń kóp aymaqlı arxitekturası arqalı Qaraqalpaqstannan keyin Samarqand, Buxara hám Xiywa obyektleri birdey standartta qosılıp baradı.",
      uz:
        "Registon — Samarqandning tarixiy markazi va Buyuk Ipak yo‘lining eng mashhur me’moriy ansambli. Bu yerda XV–XVII asrlarda bunyod etilgan Ulug‘bek, Sherdor va Tillakori madrasalari uyg‘unlashgan.\n\n" +
        "Miras Audio’ning ko‘p hududli arxitekturasi Qoraqalpog‘istondan so‘ng Samarqand, Buxoro, Xiva va xalqaro shaharlarni yagona platformada birlashtiradi.",
      ru:
        "Регистан — историческое сердце Самарканда и один из величайших архитектурных ансамблей Шёлкового пути, объединяющий медресе Улугбека, Шердор и Тилля-Кари.\n\n" +
        "Мультитенантная архитектура Miras Audio позволяет бесшовно масштабировать платформу из Каракалпакстана на Самарканд, Бухару, Хиву и зарубежные направления.",
      en:
        "Registan Square is the historic heart of Samarkand and one of the Silk Road's most celebrated architectural ensembles, uniting the Ulugh Beg, Sher-Dor, and Tilya-Kori madrasahs.\n\n" +
        "Miras Audio's multi-tenant architecture scales seamlessly from Karakalpakstan across Samarkand, Bukhara, Khiva, and international cultural capitals.",
    },
    audio_duration_s: 105,
    paragraph_timings: [
      { index: 0, start_s: 0, end_s: 52 },
      { index: 1, start_s: 52, end_s: 105 },
    ],
    source_refs: [
      {
        title: "UNESCO Silk Roads World Heritage Dossier",
        author: "UNESCO / Ministry of Cultural Heritage",
        license: "CC-BY-SA-3.0",
      },
    ],
    status: "published",
    version: 1,
  },
];

export const ROUTES_DATASET: RouteItem[] = [
  {
    id: "22222222-2222-2222-2222-222222222201",
    slug: "nukus-heritage",
    cluster_slug: "nukus",
    image_url:
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=80",
    names: {
      kaa: "Nókis hám Mizdaxan mádeniy marshrutı",
      uz: "Nukus va Mizdaxon madaniy yo‘nalishi",
      ru: "Нукус и Миздахкан: искусство и вечность",
      en: "Nukus & Mizdakhan Cultural Route",
    },
    descriptions: {
      kaa: "Savickiy avangard muzeyinen áyyemgi Mizdaxan jer astı maqbarasına shekem 1 kúnlik sayaxat.",
      uz: "Savitskiy avangard muzeyidan qadimiy Mizdaxon yer osti maqbarasigacha 1 kunlik sayohat.",
      ru: "От авангарда музея Савицкого до подземных мавзолеев древнего Миздахкана за один день.",
      en: "From the Desert Louvre's avant-garde halls to Mizdakhan's ancient underground mausoleums.",
    },
    length_km: 42,
    duration_min: 240,
    place_slugs: ["savitsky-museum", "mizdakhan"],
    bundle_mb: 24.5,
  },
  {
    id: "22222222-2222-2222-2222-222222222202",
    slug: "moynaq-aral-route",
    cluster_slug: "aral",
    image_url:
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=900&q=80",
    names: {
      kaa: "Moynaq hám Aral teńizi ekspediciyası",
      uz: "Mo‘ynoq va Orol dengizi ekspeditsiyasi",
      ru: "Мойнак и Аральское море: путь к горизонту",
      en: "Moynaq & Aral Sea Expedition",
    },
    descriptions: {
      kaa: "Kemeler qoyımshılıǵı hám Aral muzeyi boylap tolıq oflayn audio-ekspediciya.",
      uz: "Kemalar qabristoni va Orol muzeyi bo‘ylab to‘liq oflayn audio-ekspeditsiya.",
      ru: "Полностью офлайн аудио-экспедиция по кладбищу кораблей и музею Арала.",
      en: "A fully offline desert audio journey across the Ship Graveyard and Aral History Museum.",
    },
    length_km: 210,
    duration_min: 360,
    place_slugs: ["ship-graveyard", "aral-sea-museum"],
    bundle_mb: 38.2,
  },
  {
    id: "22222222-2222-2222-2222-222222222203",
    slug: "golden-ring-fortresses",
    cluster_slug: "khorezm-fortresses",
    image_url:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80",
    names: {
      kaa: "Áyyemgi Xorezm qalaları altın saqıynası",
      uz: "Qadimgi Xorazm qal’alari oltin halqasi",
      ru: "Золотое кольцо крепостей Древнего Хорезма",
      en: "Golden Ring of Ancient Khorezm Fortresses",
    },
    descriptions: {
      kaa: "Shılpıq daxması, Ayaz-qala hám Topıraq-qala sarayın birlestiriwshi shól marshrutı.",
      uz: "Chilpiq daxmasi, Ayoz-qal’a va Tuproq-qal’a saroyini birlashtiruvchi cho‘l yo‘nalishi.",
      ru: "Пустынный маршрут через дахму Чилпык, Аяз-калу и царский дворец Топрак-кала.",
      en: "Desert heritage loop uniting Chilpyk Dakhma, Ayaz-Kala, and the royal citadel of Toprak-Kala.",
    },
    length_km: 145,
    duration_min: 320,
    place_slugs: ["chilpyk", "ayaz-kala", "toprak-kala"],
    bundle_mb: 52.0,
  },
];

export const GUIDES_DATASET: GuideItem[] = [
  {
    id: "33333333-3333-3333-3333-333333333301",
    display_name: "Arman Jumaniyazov",
    city: "Nukus · Moynaq",
    avatar_initials: "AJ",
    avatar_color: "bg-teal-700",
    bio: {
      kaa: "Ústirt platosı hám Aral teńizi boylap 9 jıllıq tájiriybege iye ekspediciya gidi, sputnik baylanısı bar.",
      uz: "Ustyurt platosi va Orol dengizi bo‘ylab 9 yillik tajribaga ega ekspeditsiya gidi, sun’iy yo‘ldosh aloqasi mavjud.",
      ru: "Гид-экспедиционер по плато Устюрт и Аралу, опыт 9 лет, спутниковая связь и кемпинг-снаряжение.",
      en: "Ustyurt Plateau & Aral Sea expedition guide with 9 years experience and satellite communicator.",
    },
    languages: ["kaa", "uz", "ru", "en"],
    specialties: ["Aral Sea", "Ustyurt 4×4", "Fortresses"],
    has_4x4: true,
    vehicle: "Toyota Land Cruiser 4×4",
    price_from_usd: 85,
    rating: 4.9,
    reviews_count: 64,
    status: "approved",
  },
  {
    id: "33333333-3333-3333-3333-333333333302",
    display_name: "Dilnoza Qurbanova",
    city: "Nukus · Khodjeyli",
    avatar_initials: "DQ",
    avatar_color: "bg-amber-700",
    bio: {
      kaa: "Savickiy muzeyi avangard kollekciyası hám Mizdaxan tariyxı boyınsha kórkem óner tanıtıwshı gid.",
      uz: "Savitskiy muzeyi avangard kolleksiyasi va Mizdaxon tarixi bo‘yicha san’atshunos gid.",
      ru: "Искусствовед и лицензированный гид по музею им. Савицкого и комплексу Миздахкан.",
      en: "Licensed art historian specializing in the Savitsky avant-garde collection & Mizdakhan.",
    },
    languages: ["kaa", "uz", "ru", "en"],
    specialties: ["Savitsky Art", "History", "Ethnography"],
    has_4x4: false,
    vehicle: "Comfort Sedan / Walking",
    price_from_usd: 45,
    rating: 5.0,
    reviews_count: 89,
    status: "approved",
  },
  {
    id: "33333333-3333-3333-3333-333333333303",
    display_name: "Rustam Bekchanov",
    city: "Khiva · Ellikkala",
    avatar_initials: "RB",
    avatar_color: "bg-cyan-800",
    bio: {
      kaa: "Áyyemgi Xorezm qalaları hám Xiywa baǵdarı boyınsha 4×4 jol tańlamas avto menen arxeologiya gidi.",
      uz: "Qadimgi Xorazm qal’alari va Xiva yo‘nalishi bo‘yicha 4×4 transportli arxeologiya gidi.",
      ru: "Специалист по крепостям Древнего Хорезма и Хиве на подготовленном внедорожнике 4×4.",
      en: "Ancient Khorezm archaeological fortress & Khiva specialist with 4×4 expedition vehicle.",
    },
    languages: ["uz", "ru", "en"],
    specialties: ["Ancient Khorezm", "Desert Camp", "Khiva"],
    has_4x4: true,
    vehicle: "Nissan Patrol 4×4",
    price_from_usd: 75,
    rating: 4.9,
    reviews_count: 52,
    status: "approved",
  },
];
