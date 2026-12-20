import type { AcademicStage, TargetCountryId } from '../types/assessment';

export const DATASET_META = {
  version: '2026.2-STD',
  updatedAt: 'Aralık 2026',
  trOverallUnemployment: 8.3, // TÜİK 2025 Yıllık / 2026 Ekim
  trYouthUnemployment: 15.3, // TÜİK 2025 (15–24 yaş)
  trBachelorEmploymentRate: 73.9, // TÜİK 2025 Yükseköğretim İstihdam Göstergeleri
  trBachelorFirstJobMonths: 14.2,
  iloGlobalGenAiExposure: 25.0, // ILO Working Paper 140
  iloHighRiskAutomationShare: 3.3, // ILO Gradient 4
  wefEmployersExpectingAiTransform: 86, // WEF Future of Jobs 2025
};

export interface DataSourceEntry {
  id: string;
  organization: string;
  publication: string;
  period: string;
  scope: string;
  layer: 'İstatistiksel Motor' | 'AI Etki Modeli' | 'Uluslararası Kalibrasyon' | 'Yorumlama & Beceri Eşleştirme';
}

export const DATA_SOURCES_CATALOG: DataSourceEntry[] = [
  {
    id: 'tuik_hia',
    organization: 'TÜİK',
    publication: 'Hanehalkı İşgücü Araştırması',
    period: '2025 Yıllık / 2026 Ekim',
    scope: 'Genel (%8,3), genç (%15,3), eğitim ve il/İBBS-2 taban işsizlik oranları',
    layer: 'İstatistiksel Motor',
  },
  {
    id: 'tuik_yok',
    organization: 'TÜİK & YÖK',
    publication: 'Yükseköğretim İstihdam Göstergeleri',
    period: '2025 Bülteni',
    scope: 'Lisans (%73,9), ön lisans (%65,7), fakülte/bölüm kayıtlı istihdam ve ilk iş bulma süreleri',
    layer: 'İstatistiksel Motor',
  },
  {
    id: 'iskur_ipa',
    organization: 'İŞKUR',
    publication: 'İşgücü Piyasası Araştırması (İPA)',
    period: '2024–2025',
    scope: 'Sektörel açık iş yoğunluğu, işveren temin güçlüğü ve aranan beceri açıkları',
    layer: 'İstatistiksel Motor',
  },
  {
    id: 'oecd_eag',
    organization: 'OECD',
    publication: 'Education at a Glance & AI Exposure Measure',
    period: '2024–2025',
    scope: 'Yurt dışı yükseköğretim işsizlik oranları (DE, NL, UK, US, CA, EU) ve mesleki AI maruziyeti',
    layer: 'Uluslararası Kalibrasyon',
  },
  {
    id: 'wef_foj',
    organization: 'World Economic Forum (WEF)',
    publication: 'Future of Jobs Report 2025',
    period: '2025–2030 Projeksiyonu',
    scope: 'Sektörel 5–10 yıllık büyüme, yeni rol üretimi (%86 dönüşüm, %77 upskilling eğilimi)',
    layer: 'AI Etki Modeli',
  },
  {
    id: 'ilo_wp140',
    organization: 'ILO',
    publication: 'Working Paper 140: Generative AI and Jobs',
    period: '2024–2025',
    scope: 'Görev bazlı tam otomasyon riski ile görev dönüşümü / verimlilik artışı (augmentation) ayrımı',
    layer: 'AI Etki Modeli',
  },
  {
    id: 'linkedin_ws',
    organization: 'LinkedIn Economic Graph',
    publication: 'Skills on the Rise & Graduate Hiring Insights',
    period: '2025',
    scope: 'Staj, portföy/GitHub, proje kanıtı ve erken kariyer beceri sinyalleri',
    layer: 'Yorumlama & Beceri Eşleştirme',
  },
];

export const ACADEMIC_STAGE_META: Record<
  AcademicStage,
  {
    label: string;
    shortLabel: string;
    isStudent: boolean;
    expectedInternshipWeight: number; // 0 (beklenmez) -> 1 (kritik)
    expectedProjectWeight: number;
    expectedMonthsToGrad: number;
    peerCompetitivenessBase: number;
    peerAiAdaptationBase: number;
  }
> = {
  hazirlik: {
    label: 'Hazırlık Sınıfı',
    shortLabel: 'Hazırlık',
    isStudent: true,
    expectedInternshipWeight: 0.05,
    expectedProjectWeight: 0.25,
    expectedMonthsToGrad: 48,
    peerCompetitivenessBase: 36,
    peerAiAdaptationBase: 34,
  },
  sinif_1: {
    label: '1. Sınıf',
    shortLabel: '1. Sınıf',
    isStudent: true,
    expectedInternshipWeight: 0.1,
    expectedProjectWeight: 0.35,
    expectedMonthsToGrad: 38,
    peerCompetitivenessBase: 41,
    peerAiAdaptationBase: 38,
  },
  sinif_2: {
    label: '2. Sınıf',
    shortLabel: '2. Sınıf',
    isStudent: true,
    expectedInternshipWeight: 0.35,
    expectedProjectWeight: 0.55,
    expectedMonthsToGrad: 26,
    peerCompetitivenessBase: 48,
    peerAiAdaptationBase: 42,
  },
  sinif_3: {
    label: '3. Sınıf',
    shortLabel: '3. Sınıf',
    isStudent: true,
    expectedInternshipWeight: 0.72,
    expectedProjectWeight: 0.8,
    expectedMonthsToGrad: 14,
    peerCompetitivenessBase: 55,
    peerAiAdaptationBase: 46,
  },
  sinif_4: {
    label: '4. Sınıf / Son Sınıf',
    shortLabel: '4. Sınıf',
    isStudent: true,
    expectedInternshipWeight: 1.0,
    expectedProjectWeight: 0.95,
    expectedMonthsToGrad: 5,
    peerCompetitivenessBase: 60,
    peerAiAdaptationBase: 49,
  },
  yuksek_lisans: {
    label: 'Yüksek Lisans / Doktora Öğrencisi',
    shortLabel: 'Lisansüstü',
    isStudent: true,
    expectedInternshipWeight: 0.85,
    expectedProjectWeight: 1.0,
    expectedMonthsToGrad: 12,
    peerCompetitivenessBase: 66,
    peerAiAdaptationBase: 54,
  },
  yeni_mezun: {
    label: 'Yeni Mezun (0–2 Yıl)',
    shortLabel: 'Yeni Mezun',
    isStudent: false,
    expectedInternshipWeight: 1.0,
    expectedProjectWeight: 1.0,
    expectedMonthsToGrad: 0,
    peerCompetitivenessBase: 58,
    peerAiAdaptationBase: 50,
  },
  calisan: {
    label: 'Çalışan / Profesyonel',
    shortLabel: 'Çalışan',
    isStudent: false,
    expectedInternshipWeight: 0.4,
    expectedProjectWeight: 0.9,
    expectedMonthsToGrad: 0,
    peerCompetitivenessBase: 65,
    peerAiAdaptationBase: 52,
  },
};

export interface UniversityTier {
  id: string;
  label: string;
  examples: string;
  employerSignalBonus: number; // rekabet ve ilk mülakat sinyali
  gradingStrictnessFactor: number; // >1 ise not vermek görece daha zor
}

export const UNIVERSITY_TIERS: UniversityTier[] = [
  {
    id: 'top_research',
    label: 'Üst Düzey Araştırma / Teknik Üniversite',
    examples: 'ODTÜ, İTÜ, Boğaziçi, Koç, Bilkent, Sabancı, YTÜ, Hacettepe, İÜ Cerrahpaşa',
    employerSignalBonus: 9,
    gradingStrictnessFactor: 1.12,
  },
  {
    id: 'established_public_foundation',
    label: 'Köklü Devlet veya Seçici Vakıf Üniversitesi',
    examples: 'Ankara, Ege, Dokuz Eylül, Marmara, Gazi, İÜ, TOBB ETÜ, Özyeğin, Galatasaray, GTÜ',
    employerSignalBonus: 5,
    gradingStrictnessFactor: 1.05,
  },
  {
    id: 'standard_public_foundation',
    label: 'Diğer Devlet veya Vakıf Üniversitesi',
    examples: 'Anadolu / bölgesel devlet ve diğer vakıf üniversiteleri',
    employerSignalBonus: 0,
    gradingStrictnessFactor: 0.98,
  },
  {
    id: 'abroad_university',
    label: 'Yurt Dışı Üniversitesi',
    examples: 'AB, Birleşik Krallık, ABD, Kanada vb. akredite üniversiteler',
    employerSignalBonus: 8,
    gradingStrictnessFactor: 1.06,
  },
];

export const TOP_RESEARCH_KEYWORDS = [
  'odtü',
  'odtu',
  'orta doğu',
  'itü',
  'itu',
  'istanbul teknik',
  'boğaziçi',
  'bogazici',
  'koç',
  'koc',
  'bilkent',
  'sabancı',
  'sabanci',
  'hacettepe',
  'ytü',
  'yıldız teknik',
  'yildiz teknik',
  'cerrahpaşa',
];

export const ESTABLISHED_UNI_KEYWORDS = [
  'ankara',
  'ege',
  'dokuz eylül',
  'marmara',
  'gazi',
  'istanbul üniversitesi',
  'tobb',
  'özyeğin',
  'ozyegin',
  'galatasaray',
  'gebze teknik',
  'gtü',
  'iyte',
  'izmir yüksek teknoloji',
  'eskişehir teknik',
  'çukurova',
  'uludağ',
  'akdeniz',
  'karadeniz teknik',
];

export function inferUniversityTier(name: string, fallbackId: string): string {
  const lower = name.trim().toLowerCase();
  if (!lower) return fallbackId;
  if (TOP_RESEARCH_KEYWORDS.some((k) => lower.includes(k))) return 'top_research';
  if (ESTABLISHED_UNI_KEYWORDS.some((k) => lower.includes(k))) return 'established_public_foundation';
  return fallbackId;
}

export interface FacultyReference {
  id: string;
  label: string;
}

export const FACULTY_REFERENCES: FacultyReference[] = [
  { id: 'muhendislik', label: 'Mühendislik / Teknoloji Fakültesi' },
  { id: 'iibf', label: 'İktisadi ve İdari Bilimler / İşletme Fakültesi' },
  { id: 'fen_edebiyat', label: 'Fen / Fen-Edebiyat Fakültesi' },
  { id: 'saglik_tip', label: 'Tıp, Eczacılık, Diş Hekimliği ve Sağlık Bilimleri' },
  { id: 'hukuk', label: 'Hukuk Fakültesi' },
  { id: 'mimarlik_tasarim', label: 'Mimarlık, Güzel Sanatlar ve Tasarım Fakültesi' },
  { id: 'iletisim', label: 'İletişim Fakültesi' },
  { id: 'egitim', label: 'Eğitim Fakültesi' },
  { id: 'myo', label: 'Meslek Yüksekokulu (Ön Lisans)' },
  { id: 'diger', label: 'Diğer Fakülte / Enstitü' },
];

export interface DepartmentReference {
  id: string;
  label: string;
  facultyId: string;
  employmentRate: number; // TÜİK 2025 Yükseköğretim İstihdam Göstergeleri (%)
  firstJobMonths: number;
  academicDifficulty: number; // 0.90 (görece kolay not) -> 1.25 (çok sert çan/mühendislik/tıp)
  typicalGpa4: number; // bölümün tipik 4'lük ortalama normu
  peerCompetitivenessBase: number;
  peerAiAdaptationBase: number;
  exactTuikMatched: boolean;
}

export const DEPARTMENT_REFERENCES: DepartmentReference[] = [
  {
    id: 'bilgisayar_yazilim',
    label: 'Bilgisayar / Yazılım / Yapay Zekâ Mühendisliği',
    facultyId: 'muhendislik',
    employmentRate: 78.4,
    firstJobMonths: 9.8,
    academicDifficulty: 1.18,
    typicalGpa4: 2.95,
    peerCompetitivenessBase: 62,
    peerAiAdaptationBase: 64,
    exactTuikMatched: true,
  },
  {
    id: 'elektrik_makine_havacilik',
    label: 'Elektrik-Elektronik / Makine / Havacılık / Mekatronik Müh.',
    facultyId: 'muhendislik',
    employmentRate: 83.2,
    firstJobMonths: 10.2,
    academicDifficulty: 1.24,
    typicalGpa4: 2.78,
    peerCompetitivenessBase: 58,
    peerAiAdaptationBase: 48,
    exactTuikMatched: true,
  },
  {
    id: 'endustri_muh',
    label: 'Endüstri / İşletme Mühendisliği',
    facultyId: 'muhendislik',
    employmentRate: 81.5,
    firstJobMonths: 10.6,
    academicDifficulty: 1.12,
    typicalGpa4: 3.05,
    peerCompetitivenessBase: 60,
    peerAiAdaptationBase: 52,
    exactTuikMatched: true,
  },
  {
    id: 'matematik_istatistik_veri',
    label: 'Matematik / İstatistik / Matematik Müh. / Veri Bilimi',
    facultyId: 'fen_edebiyat',
    employmentRate: 84.1,
    firstJobMonths: 10.1,
    academicDifficulty: 1.22,
    typicalGpa4: 2.82,
    peerCompetitivenessBase: 59,
    peerAiAdaptationBase: 58,
    exactTuikMatched: true,
  },
  {
    id: 'iktisat_isletme_finans',
    label: 'İktisat / İşletme / Maliye / Bankacılık ve Finans (İİBF)',
    facultyId: 'iibf',
    employmentRate: 71.0,
    firstJobMonths: 15.1,
    academicDifficulty: 1.0,
    typicalGpa4: 3.08,
    peerCompetitivenessBase: 52,
    peerAiAdaptationBase: 44,
    exactTuikMatched: true,
  },
  {
    id: 'ybs',
    label: 'Yönetim Bilişim Sistemleri (YBS / MIS)',
    facultyId: 'iibf',
    employmentRate: 76.7,
    firstJobMonths: 11.4,
    academicDifficulty: 1.05,
    typicalGpa4: 3.12,
    peerCompetitivenessBase: 57,
    peerAiAdaptationBase: 58,
    exactTuikMatched: true,
  },
  {
    id: 'tip_saglik',
    label: 'Tıp / Diş Hekimliği / Eczacılık / Hemşirelik',
    facultyId: 'saglik_tip',
    employmentRate: 91.2,
    firstJobMonths: 5.0,
    academicDifficulty: 1.25,
    typicalGpa4: 2.95,
    peerCompetitivenessBase: 66,
    peerAiAdaptationBase: 36,
    exactTuikMatched: true,
  },
  {
    id: 'hukuk',
    label: 'Hukuk',
    facultyId: 'hukuk',
    employmentRate: 74.8,
    firstJobMonths: 13.5,
    academicDifficulty: 1.15,
    typicalGpa4: 2.88,
    peerCompetitivenessBase: 55,
    peerAiAdaptationBase: 39,
    exactTuikMatched: true,
  },
  {
    id: 'mimarlik_insaat',
    label: 'Mimarlık / İnşaat Mühendisliği / Şehir Planlama',
    facultyId: 'mimarlik_tasarim',
    employmentRate: 73.5,
    firstJobMonths: 14.0,
    academicDifficulty: 1.14,
    typicalGpa4: 2.92,
    peerCompetitivenessBase: 54,
    peerAiAdaptationBase: 43,
    exactTuikMatched: true,
  },
  {
    id: 'iletisim_tasarim',
    label: 'İletişim / Medya / Görsel İletişim / Endüstriyel Tasarım',
    facultyId: 'iletisim',
    employmentRate: 68.4,
    firstJobMonths: 15.8,
    academicDifficulty: 0.96,
    typicalGpa4: 3.18,
    peerCompetitivenessBase: 51,
    peerAiAdaptationBase: 51,
    exactTuikMatched: true,
  },
  {
    id: 'egitim_ogretmenlik',
    label: 'Eğitim Bilimleri / Öğretmenlik / Özel Eğitim',
    facultyId: 'egitim',
    employmentRate: 76.2,
    firstJobMonths: 12.4,
    academicDifficulty: 0.98,
    typicalGpa4: 3.22,
    peerCompetitivenessBase: 52,
    peerAiAdaptationBase: 40,
    exactTuikMatched: true,
  },
  {
    id: 'psikoloji_sosyal',
    label: 'Psikoloji / Sosyoloji / Uluslararası İlişkiler / Beşeri Bilimler',
    facultyId: 'fen_edebiyat',
    employmentRate: 64.5,
    firstJobMonths: 17.2,
    academicDifficulty: 0.98,
    typicalGpa4: 3.15,
    peerCompetitivenessBase: 49,
    peerAiAdaptationBase: 41,
    exactTuikMatched: true,
  },
  {
    id: 'onlisans_teknik',
    label: 'Ön Lisans Teknik (Otomasyon, Elektrik, Bilgisayar Prog., Uçak Tek.)',
    facultyId: 'myo',
    employmentRate: 81.2,
    firstJobMonths: 11.4,
    academicDifficulty: 1.04,
    typicalGpa4: 3.0,
    peerCompetitivenessBase: 53,
    peerAiAdaptationBase: 44,
    exactTuikMatched: true,
  },
  {
    id: 'diger_bolum',
    label: 'Diğer Bölüm',
    facultyId: 'diger',
    employmentRate: 73.9,
    firstJobMonths: 14.2,
    academicDifficulty: 1.0,
    typicalGpa4: 3.0,
    peerCompetitivenessBase: 52,
    peerAiAdaptationBase: 45,
    exactTuikMatched: false,
  },
];

export const INTEREST_OPTIONS = [
  'Finans ve yatırım',
  'Yazılım ve teknoloji',
  'Yapay zekâ ve veri bilimi',
  'Mühendislik',
  'Girişimcilik',
  'Pazarlama ve yönetim',
  'Ekonomi',
  'Hukuk',
  'Sağlık',
  'Tasarım ve yaratıcılık',
  'Akademik araştırma',
  'Kamu sektörü',
];

export interface DestinationMarketReference {
  id: TargetCountryId;
  label: string;
  tertiaryUnemploymentRate: number; // OECD Education at a Glance 2024/2025 (%)
  visaLanguageFriction: number; // TR vatandaşları için 0 (yok) -> 22 (yüksek vize/dil/denklik bariyeri)
  requiredEnglishMin: 'b1' | 'b2' | 'c1_c2';
  localLanguageBonus: boolean;
  sourceNote: string;
}

export const DESTINATION_MARKETS: Record<TargetCountryId, DestinationMarketReference> = {
  tr: {
    id: 'tr',
    label: 'Türkiye',
    tertiaryUnemploymentRate: 8.4,
    visaLanguageFriction: 0,
    requiredEnglishMin: 'b1',
    localLanguageBonus: false,
    sourceNote: 'TÜİK 2025 yükseköğretim işsizlik oranı: %8,4 (genel: %8,3).',
  },
  de: {
    id: 'de',
    label: 'Almanya',
    tertiaryUnemploymentRate: 3.5,
    visaLanguageFriction: 14,
    requiredEnglishMin: 'b2',
    localLanguageBonus: true,
    sourceNote: 'OECD 2024–25: 25–34 yaş yükseköğretim işsizliği ~%3,5; Almanca & Chancenkarte/Blue Card bariyeri bulunur.',
  },
  nl: {
    id: 'nl',
    label: 'Hollanda',
    tertiaryUnemploymentRate: 3.0,
    visaLanguageFriction: 12,
    requiredEnglishMin: 'c1_c2',
    localLanguageBonus: false,
    sourceNote: 'OECD 2024–25: Yükseköğretim işsizliği ~%3,0; İngilizce erişimi yüksek, sponsorluk rekabeti yoğun.',
  },
  uk: {
    id: 'uk',
    label: 'Birleşik Krallık',
    tertiaryUnemploymentRate: 2.6,
    visaLanguageFriction: 17,
    requiredEnglishMin: 'c1_c2',
    localLanguageBonus: false,
    sourceNote: 'OECD 2024–25: Yükseköğretim işsizliği ~%2,6; Skilled Worker vize maaş eşiği yeni mezunlar için yüksek bariyer oluşturur.',
  },
  us: {
    id: 'us',
    label: 'Amerika Birleşik Devletleri',
    tertiaryUnemploymentRate: 2.7,
    visaLanguageFriction: 20,
    requiredEnglishMin: 'c1_c2',
    localLanguageBonus: false,
    sourceNote: 'OECD 2024–25: Yükseköğretim işsizliği ~%2,7; ancak H-1B/OPT vize kısıtı yüksek lisans veya global uzaktan rota olmadan ciddi engeldir.',
  },
  ca: {
    id: 'ca',
    label: 'Kanada',
    tertiaryUnemploymentRate: 6.0,
    visaLanguageFriction: 15,
    requiredEnglishMin: 'c1_c2',
    localLanguageBonus: true,
    sourceNote: 'OECD 2024–25: 25–34 yaş yükseköğretim işsizliği ~%6,0; göçmenlik puanı ve yerel deneyim talebi rekabeti artırıyor.',
  },
  eu_avg: {
    id: 'eu_avg',
    label: 'Avrupa Birliği (Genel)',
    tertiaryUnemploymentRate: 3.8,
    visaLanguageFriction: 13,
    requiredEnglishMin: 'b2',
    localLanguageBonus: true,
    sourceNote: 'OECD/Eurostat: AB yükseköğretim işsizlik ortalaması ~%3,8; STEM ve sağlıkta geçiş daha hızlı.',
  },
};

export interface CityReference {
  name: string;
  unemploymentRate: number;
  jobDensity: number;
  exactTuik: boolean;
}

export const CITY_REFERENCES: CityReference[] = [
  { name: 'İstanbul', unemploymentRate: 9.0, jobDensity: 98, exactTuik: true },
  { name: 'Ankara', unemploymentRate: 8.5, jobDensity: 88, exactTuik: true },
  { name: 'İzmir', unemploymentRate: 10.6, jobDensity: 82, exactTuik: true },
  { name: 'Kocaeli', unemploymentRate: 7.4, jobDensity: 84, exactTuik: false },
  { name: 'Bursa', unemploymentRate: 6.9, jobDensity: 78, exactTuik: false },
  { name: 'Eskişehir', unemploymentRate: 7.3, jobDensity: 67, exactTuik: false },
  { name: 'Antalya', unemploymentRate: 8.2, jobDensity: 72, exactTuik: false },
  { name: 'Konya', unemploymentRate: 6.4, jobDensity: 68, exactTuik: false },
  { name: 'Kayseri', unemploymentRate: 7.8, jobDensity: 64, exactTuik: false },
  { name: 'Adana', unemploymentRate: 11.6, jobDensity: 61, exactTuik: true },
  { name: 'Gaziantep', unemploymentRate: 9.4, jobDensity: 66, exactTuik: false },
  { name: 'Mersin', unemploymentRate: 11.2, jobDensity: 59, exactTuik: false },
  { name: 'Samsun', unemploymentRate: 7.9, jobDensity: 58, exactTuik: false },
  { name: 'Trabzon', unemploymentRate: 7.4, jobDensity: 54, exactTuik: false },
  { name: 'Sakarya', unemploymentRate: 7.6, jobDensity: 67, exactTuik: false },
  { name: 'Tekirdağ', unemploymentRate: 6.8, jobDensity: 70, exactTuik: false },
  { name: 'Diyarbakır', unemploymentRate: 11.4, jobDensity: 50, exactTuik: false },
  { name: 'Erzurum', unemploymentRate: 8.4, jobDensity: 47, exactTuik: false },
  { name: 'Van', unemploymentRate: 12.7, jobDensity: 41, exactTuik: true },
  { name: 'Diğer İl (TR Ortalaması)', unemploymentRate: 8.3, jobDensity: 52, exactTuik: false },
];

export interface SectorReference {
  id: string;
  name: string;
  shortName: string;
  unemploymentRate: number;
  iskurDemandIndex: number; // 0-100
  peerCompetitivenessBase: number;
  peerAiAdaptationBase: number;
  // 5-10 yıllık yapısal alt skorlar (WEF 2025 + TÜİK/İŞKUR)
  employmentPotential5_10Y: number;
  salaryGrowth5_10Y: number;
  sectorGrowth5_10Y: number;
  newRoleCreation5_10Y: number;
  aiExposureBase: number;
  aiOpportunityBase: number;
  remoteFriendlyScore: number;
  entryInternshipAreas: string[];
}

export const SECTOR_REFERENCES: SectorReference[] = [
  {
    id: 'yazilim_ai',
    name: 'Yazılım, Yapay Zekâ ve Veri Teknolojileri',
    shortName: 'Yazılım & AI',
    unemploymentRate: 6.4,
    iskurDemandIndex: 84,
    peerCompetitivenessBase: 64,
    peerAiAdaptationBase: 68,
    employmentPotential5_10Y: 88,
    salaryGrowth5_10Y: 91,
    sectorGrowth5_10Y: 92,
    newRoleCreation5_10Y: 95,
    aiExposureBase: 68,
    aiOpportunityBase: 94,
    remoteFriendlyScore: 95,
    entryInternshipAreas: [
      'AI / ML Mühendisliği ve LLM Uygulama Ekipleri',
      'Backend / Bulut Altyapı ve Veri Mühendisliği',
      'Siber Güvenlik (SOC / AppSec) ve DevOps Stajları',
    ],
  },
  {
    id: 'finans_fintek',
    name: 'Finans, Yatırım, Bankacılık ve FinTek',
    shortName: 'Finans & FinTek',
    unemploymentRate: 7.2,
    iskurDemandIndex: 74,
    peerCompetitivenessBase: 61,
    peerAiAdaptationBase: 54,
    employmentPotential5_10Y: 74,
    salaryGrowth5_10Y: 85,
    sectorGrowth5_10Y: 78,
    newRoleCreation5_10Y: 80,
    aiExposureBase: 76,
    aiOpportunityBase: 88,
    remoteFriendlyScore: 70,
    entryInternshipAreas: [
      'Kantitatif Risk, Hazine ve Portföy Analitiği',
      'FinTek Ürün Yönetimi ve Ödeme Sistemleri',
      'Kurumsal Finansman, M&A ve Denetim (Big4)',
    ],
  },
  {
    id: 'savunma_imalat_muh',
    name: 'Savunma, Havacılık, Otomotiv ve İleri İmalat',
    shortName: 'Savunma & İmalat',
    unemploymentRate: 6.1,
    iskurDemandIndex: 90,
    peerCompetitivenessBase: 60,
    peerAiAdaptationBase: 50,
    employmentPotential5_10Y: 86,
    salaryGrowth5_10Y: 82,
    sectorGrowth5_10Y: 84,
    newRoleCreation5_10Y: 79,
    aiExposureBase: 44,
    aiOpportunityBase: 76,
    remoteFriendlyScore: 28,
    entryInternshipAreas: [
      'Gömülü Sistemler, Robotik ve Endüstriyel Otomasyon',
      'Ar-Ge, Simülasyon (CAE/CAD) ve Test Mühendisliği',
      'Üretim Planlama, Yalın Üretim ve Tedarik Analitiği',
    ],
  },
  {
    id: 'enerji_yesil',
    name: 'Enerji, İklim Teknolojileri ve Yeşil Dönüşüm',
    shortName: 'Enerji & Yeşil',
    unemploymentRate: 5.5,
    iskurDemandIndex: 82,
    peerCompetitivenessBase: 58,
    peerAiAdaptationBase: 51,
    employmentPotential5_10Y: 90,
    salaryGrowth5_10Y: 84,
    sectorGrowth5_10Y: 93,
    newRoleCreation5_10Y: 91,
    aiExposureBase: 38,
    aiOpportunityBase: 77,
    remoteFriendlyScore: 42,
    entryInternshipAreas: [
      'ESG / SKDM (CBAM) Karbon Analitiği ve Sürdürülebilirlik',
      'Yenilenebilir Enerji (GES/RES) Proje Geliştirme',
      'Enerji Depolama ve Akıllı Şebeke Optimizasyonu',
    ],
  },
  {
    id: 'saglik_biyo',
    name: 'Sağlık, İlaç ve Biyoteknoloji',
    shortName: 'Sağlık & Biyo',
    unemploymentRate: 4.5,
    iskurDemandIndex: 88,
    peerCompetitivenessBase: 65,
    peerAiAdaptationBase: 42,
    employmentPotential5_10Y: 92,
    salaryGrowth5_10Y: 83,
    sectorGrowth5_10Y: 89,
    newRoleCreation5_10Y: 84,
    aiExposureBase: 32,
    aiOpportunityBase: 74,
    remoteFriendlyScore: 22,
    entryInternshipAreas: [
      'Klinik Araştırma (CRO), Farmakovijilans ve İlaç Ar-Ge',
      'Sağlık Bilişimi ve Biyomedikal Veri Analizi',
      'Hastane Kalite, Operasyon ve Sağlık Turizmi',
    ],
  },
  {
    id: 'eticaret_pazarlama',
    name: 'E-Ticaret, Büyüme Pazarlaması ve Dijital Medya',
    shortName: 'E-Ticaret & Büyüme',
    unemploymentRate: 9.4,
    iskurDemandIndex: 75,
    peerCompetitivenessBase: 55,
    peerAiAdaptationBase: 62,
    employmentPotential5_10Y: 73,
    salaryGrowth5_10Y: 72,
    sectorGrowth5_10Y: 78,
    newRoleCreation5_10Y: 76,
    aiExposureBase: 80,
    aiOpportunityBase: 91,
    remoteFriendlyScore: 86,
    entryInternshipAreas: [
      'Performans Pazarlaması, GA4 ve Growth Analitiği',
      'Pazaryeri Yönetimi, Fiyatlama ve E-İhracat',
      'AI Destekli İçerik/Kreatif Otomasyon Ekipleri',
    ],
  },
  {
    id: 'danismanlik_hukuk',
    name: 'Yönetim Danışmanlığı, Hukuk ve Kurumsal Uyum',
    shortName: 'Danışmanlık & Hukuk',
    unemploymentRate: 8.5,
    iskurDemandIndex: 67,
    peerCompetitivenessBase: 62,
    peerAiAdaptationBase: 48,
    employmentPotential5_10Y: 70,
    salaryGrowth5_10Y: 80,
    sectorGrowth5_10Y: 71,
    newRoleCreation5_10Y: 72,
    aiExposureBase: 75,
    aiOpportunityBase: 86,
    remoteFriendlyScore: 66,
    entryInternshipAreas: [
      'Teknoloji Hukuku, KVKK/AI Regülasyon ve Uyum',
      'Strateji ve İş Geliştirme Danışmanlığı',
      'Sözleşme Analizi ve LegalTech Operasyonları',
    ],
  },
  {
    id: 'tasarim_urun',
    name: 'Ürün Tasarımı, UX/UI ve Yaratıcı Endüstriler',
    shortName: 'Ürün & Tasarım',
    unemploymentRate: 9.1,
    iskurDemandIndex: 68,
    peerCompetitivenessBase: 56,
    peerAiAdaptationBase: 60,
    employmentPotential5_10Y: 72,
    salaryGrowth5_10Y: 74,
    sectorGrowth5_10Y: 73,
    newRoleCreation5_10Y: 78,
    aiExposureBase: 71,
    aiOpportunityBase: 89,
    remoteFriendlyScore: 88,
    entryInternshipAreas: [
      'Dijital Ürün Tasarımı (UI/UX) ve Tasarım Sistemleri',
      'Kullanıcı Araştırması (UX Research) ve Prototipleme',
      'Oyun Tasarımı / Etkileşimli 3B & Hareketli Grafik',
    ],
  },
  {
    id: 'lojistik_tedarik',
    name: 'Lojistik, Dış Ticaret ve Tedarik Zinciri',
    shortName: 'Lojistik & Tedarik',
    unemploymentRate: 7.5,
    iskurDemandIndex: 80,
    peerCompetitivenessBase: 54,
    peerAiAdaptationBase: 46,
    employmentPotential5_10Y: 78,
    salaryGrowth5_10Y: 73,
    sectorGrowth5_10Y: 77,
    newRoleCreation5_10Y: 71,
    aiExposureBase: 52,
    aiOpportunityBase: 78,
    remoteFriendlyScore: 44,
    entryInternshipAreas: [
      'Tedarik Zinciri Planlama ve Talep Tahmini',
      'İhracat Operasyonu ve Gümrük Süreçleri',
      'SAP / ERP Lojistik ve Depo Optimizasyonu',
    ],
  },
  {
    id: 'akademi_kamu',
    name: 'Akademik Araştırma, Eğitim ve Kamu Politikaları',
    shortName: 'Akademi & Kamu',
    unemploymentRate: 9.2,
    iskurDemandIndex: 61,
    peerCompetitivenessBase: 54,
    peerAiAdaptationBase: 43,
    employmentPotential5_10Y: 64,
    salaryGrowth5_10Y: 58,
    sectorGrowth5_10Y: 62,
    newRoleCreation5_10Y: 63,
    aiExposureBase: 56,
    aiOpportunityBase: 76,
    remoteFriendlyScore: 48,
    entryInternshipAreas: [
      'Üniversite Ar-Ge Laboratuvarları ve TÜBİTAK Projeleri',
      'Düşünce Kuruluşları (Think-Tank) ve Politika Analizi',
      'EdTech ve Kurumsal Öğrenme Tasarımı',
    ],
  },
];

export interface ProfessionReference {
  id: string;
  label: string;
  defaultSectorId: string;
  // 3 ayrı AI göstergesi (ILO WP 140 + OECD + WEF 2025)
  automationRisk: number; // % görevlerin tam otomasyon olasılığı
  transformationRisk: number; // % mesleğin iş yapış biçiminin değişim şiddeti
  aiOpportunityScore: number; // 0-100 AI kullananların verimlilik/rekabet avantajı
  iskurHardToFill: number; // 0-100
  aiTools: { tool: string; useCase: string; targetSkill: string }[];
  projectIdeas: { title: string; scope: string; portfolioSignal: string }[];
  coreTechUpgrades: string[];
  mapped: boolean;
}

export const PROFESSION_REFERENCES: ProfessionReference[] = [
  {
    id: 'yazilim_ai_muh',
    label: 'Yazılım / Yapay Zekâ / Veri Mühendisi',
    defaultSectorId: 'yazilim_ai',
    automationRisk: 34,
    transformationRisk: 88,
    aiOpportunityScore: 95,
    iskurHardToFill: 86,
    aiTools: [
      { tool: 'Claude Code / Cursor / GitHub Copilot', useCase: 'Mimari tasarım, refaktör ve test otomasyonu hızlandırma', targetSkill: 'AI destekli mühendislik iş akışı' },
      { tool: 'LangGraph / OpenAI & Gemini API / RAG Eval', useCase: 'Üretim seviyesi ajan ve değerlendirme boru hatları kurma', targetSkill: 'Uygulamalı LLM mühendisliği' },
      { tool: 'Docker + Terraform + GitHub Actions', useCase: 'Tekrarlanabilir dağıtım ve bulut otomasyonu', targetSkill: 'Sistem ve dağıtım disiplini' },
    ],
    projectIdeas: [
      { title: 'Değerlendirme (Eval) Katmanlı Dikey AI Uygulaması', scope: 'Gerçek veri seti üzerinde RAG/agent akışı + doğruluk ve gecikme ölçüm panosu', portfolioSignal: 'Salt wrapper değil, ölçülebilir mühendislik kanıtı' },
      { title: 'Uçtan Uca Canlı Veri ve API Servisi', scope: 'PostgreSQL + Tip güvenli API + otomatik test ve CI/CD ile yayında çalışan ürün', portfolioSignal: 'Junior elemesini aşan üretim deneyimi' },
    ],
    coreTechUpgrades: ['Sistem Tasarımı ve Veri Modelleme', 'Bulut Altyapı (AWS/GCP) ve Konteynerizasyon', 'LLM Değerlendirme, Güvenlik ve Maliyet Optimizasyonu'],
    mapped: true,
  },
  {
    id: 'finans_yatirim_analisti',
    label: 'Finans / Yatırım / Kantitatif Risk Analisti',
    defaultSectorId: 'finans_fintek',
    automationRisk: 52,
    transformationRisk: 84,
    aiOpportunityScore: 90,
    iskurHardToFill: 76,
    aiTools: [
      { tool: 'Python (pandas, NumPy) + Claude/ChatGPT Code', useCase: 'KAP bilançoları, makro seriler ve portföy risk simülasyonları', targetSkill: 'Programatik finansal analiz' },
      { tool: 'SQL + Power BI / DuckDB', useCase: 'Canlı kredi/piyasa riski ve kârlılık panoları', targetSkill: 'Veri tabanlı karar desteği' },
      { tool: 'Finansal Belge AI İş Akışları (NotebookLM / LLM API)', useCase: 'Faaliyet raporu, izahname ve analist notu kıyaslaması', targetSkill: 'Hızlı temel araştırma otomasyonu' },
    ],
    projectIdeas: [
      { title: 'BIST Şirketleri Otomatik Temel Analiz ve Risk Modeli', scope: 'Python ile finansal oran, nakit akışı ve senaryo duyarlılığı üreten açık kaynak repo', portfolioSignal: 'Finans + veri analitiği kesişiminde güçlü ayrışma' },
      { title: 'Portföy VaR ve Stres Testi Simülatörü', scope: 'Tarihsel enflasyon/kur şoklarına göre portföy dayanıklılık raporu', portfolioSignal: 'Kurumsal hazine ve yatırım bankacılığı sinyali' },
    ],
    coreTechUpgrades: ['Python & SQL ile Finansal Modelleme', 'Değerleme (DCF), UFRS ve Risk Metrikleri', 'SPK / CFA Seviye 1 Teknik Hazırlık'],
    mapped: true,
  },
  {
    id: 'endustri_urun_strateji',
    label: 'İş Analisti / Ürün Yöneticisi / Operasyon Stratejisti',
    defaultSectorId: 'yazilim_ai',
    automationRisk: 38,
    transformationRisk: 79,
    aiOpportunityScore: 89,
    iskurHardToFill: 78,
    aiTools: [
      { tool: 'SQL + Amplitude / Mixpanel / Looker', useCase: 'Kullanıcı hunisi, kohort ve elde tutma analizi', targetSkill: 'Veri destekli ürün kararı' },
      { tool: 'Claude / ChatGPT + Notion AI / Linear', useCase: 'Kullanıcı görüşmesi sentezi, PRD ve hızlı prototip üretimi', targetSkill: 'Keşif hızını 3x artırma' },
      { tool: 'n8n / Make Otomasyon Akışları', useCase: 'Kod yazmadan CRM, geri bildirim ve KPI otomasyonu', targetSkill: 'No-code sistem kurma' },
    ],
    projectIdeas: [
      { title: 'Gerçek Bir Türkiye Ürünü İçin Büyüme & Metrik Vaka Analizi', scope: 'Aktivasyon/kayıp analizi, A/B deney tasarımı ve etkileşimli prototip', portfolioSignal: 'Teorik değil somut ürün yargısı kanıtı' },
      { title: 'n8n + AI Destekli Müşteri Geri Bildirim Sınıflandırıcısı', scope: 'Uygulama yorumlarını otomatik etiketleyip önceliklendiren canlı akış', portfolioSignal: 'Teknik ekiplerle aynı dili konuşma kanıtı' },
    ],
    coreTechUpgrades: ['SQL ve Ürün Analitiği (Cohort / Funnel / A/B Test)', 'AI Ürün Tasarımı ve Maliyet/Kalite Ödünleşimi', 'Finansal KPI ve Birim Ekonomi (Unit Economics)'],
    mapped: true,
  },
  {
    id: 'muhendis_donanim_otomasyon',
    label: 'Makine / Elektrik-Elektronik / Savunma / Otomasyon Mühendisi',
    defaultSectorId: 'savunma_imalat_muh',
    automationRisk: 24,
    transformationRisk: 64,
    aiOpportunityScore: 79,
    iskurHardToFill: 88,
    aiTools: [
      { tool: 'MATLAB / Simulink + Python Mühendislik Kütüphaneleri', useCase: 'Kontrol, kestirimci bakım ve sinyal analizi', targetSkill: 'Hesaplamalı mühendislik' },
      { tool: 'Generative Design CAD (Fusion / SolidWorks / Ansys)', useCase: 'Ağırlık ve mukavemet optimizasyonu', targetSkill: 'AI destekli tasarım doğrulama' },
      { tool: 'Teknik Doküman & Standart Analizi İçin LLM Akışları', useCase: 'Datasheet, ISO/MIL-STD gereksinim karşılaştırma', targetSkill: 'Mühendislik dokümantasyon hızı' },
    ],
    projectIdeas: [
      { title: 'Sensör Verisiyle Kestirimci Arıza Tespit Prototipi', scope: 'Mikrodenetleyici veya açık veri setiyle anomali tespit modeli ve rapor', portfolioSignal: 'Donanım + veri birleşimi (savunma/otomotivde çok aranan)' },
      { title: 'CAD/FEA Optimizasyon ve Maliyet Karşılaştırma Portföyü', scope: 'Gerçek bir mekanik/elektronik alt sistemin tasarım ve simülasyon raporu', portfolioSignal: 'Doğrulanmış tasarım yetkinliği' },
    ],
    coreTechUpgrades: ['Gömülü C/C++ veya PLC/SCADA Sistemleri', 'Sonlu Elemanlar (FEA) / Simülasyon ve Test Doğrulama', 'Yalın Üretim ve Kalite Standartları (Six Sigma / IATF)'],
    mapped: true,
  },
  {
    id: 'enerji_esg_surdurulebilirlik',
    label: 'Enerji Mühendisi / ESG & Yeşil Dönüşüm Uzmanı',
    defaultSectorId: 'enerji_yesil',
    automationRisk: 23,
    transformationRisk: 61,
    aiOpportunityScore: 81,
    iskurHardToFill: 87,
    aiTools: [
      { tool: 'Python + Enerji Modelleme (PVsyst / EnergyPlus)', useCase: 'Üretim tahmini ve verimlilik simülasyonu', targetSkill: 'Sayısal enerji fizibilitesi' },
      { tool: 'Power BI + Karbon Muhasebesi Şablonları', useCase: 'Kapsam 1-2-3 ve SKDM (CBAM) raporlama panosu', targetSkill: 'Regülasyon uyumlu veri raporlama' },
      { tool: 'LLM Tabanlı Mevzuat & ESG Rapor Tarayıcıları', useCase: 'AB Yeşil Mutabakat ve GRI/CSRD boşluk analizi', targetSkill: 'Hızlı uyum analizi' },
    ],
    projectIdeas: [
      { title: 'İhracatçı Bir Sanayi Firması İçin SKDM (CBAM) Maliyet Modeli', scope: 'Örnek tesis verisiyle karbon ayak izi ve azaltım yatırım geri dönüş hesabı', portfolioSignal: 'Türkiye sanayisinin en acil ihtiyacına doğrudan çözüm' },
      { title: 'Bölgesel GES/Depolama Fizibilite Panosu', scope: 'Güneşlenme verisi ve tarife senaryolarıyla IRR/NPV karşılaştırması', portfolioSignal: 'Teknik + finansal fizibilite yetkinliği' },
    ],
    coreTechUpgrades: ['ISO 14064 Sera Gazı ve SKDM (CBAM) Mevzuatı', 'Enerji Proje Finansmanı ve Fizibilite Modelleme', 'Veri Görselleştirme ve SCADA/IoT Okuryazarlığı'],
    mapped: true,
  },
  {
    id: 'dijital_pazarlama_growth',
    label: 'Dijital Pazarlama / Büyüme (Growth) / E-Ticaret Uzmanı',
    defaultSectorId: 'eticaret_pazarlama',
    automationRisk: 58,
    transformationRisk: 89,
    aiOpportunityScore: 92,
    iskurHardToFill: 64,
    aiTools: [
      { tool: 'GA4 + Looker Studio + BigQuery / SQL', useCase: 'Çok kanallı attribution ve ROAS analizi', targetSkill: 'Gelir odaklı pazarlama analitiği' },
      { tool: 'n8n / Zapier + LLM API', useCase: 'Kişiselleştirilmiş CRM, e-posta ve reklam varyasyon testleri', targetSkill: 'Pazarlama otomasyonu' },
      { tool: 'Üretken Görsel/Video İş Akışları', useCase: 'Düşük maliyetli hızlı kreatif test (A/B) üretimi', targetSkill: 'Kreatif üretim verimliliği' },
    ],
    projectIdeas: [
      { title: 'Tam Huni E-Ticaret Büyüme ve Dönüşüm (CRO) Deneyi', scope: 'Açılış sayfası, reklam metni testi ve CAC/LTV modelleme raporu', portfolioSignal: 'Sadece sosyal medya değil gelir sorumluluğu sinyali' },
      { title: 'Otomatik Rakip Fiyat & Reklam İzleme Akışı', scope: 'No-code otomasyonla haftalık özet üreten canlı sistem', portfolioSignal: 'AI kaldıraçlı pazarlamacı ayrışması' },
    ],
    coreTechUpgrades: ['Veri Analitiği (GA4, SQL, Attribution)', 'CRO ve Birim Ekonomi (CAC / LTV / ROAS)', 'CRM ve Otomasyon Sistemleri'],
    mapped: true,
  },
  {
    id: 'tasarim_ux_ui',
    label: 'UI/UX & Dijital Ürün Tasarımcısı',
    defaultSectorId: 'tasarim_urun',
    automationRisk: 46,
    transformationRisk: 85,
    aiOpportunityScore: 90,
    iskurHardToFill: 69,
    aiTools: [
      { tool: 'Figma (Variables / Design Systems) + AI Prototipleme', useCase: 'Hızlı etkileşimli akış ve bileşen sistemi üretimi', targetSkill: 'Ölçeklenebilir ürün tasarımı' },
      { tool: 'HTML/CSS + React Temelleri (AI Yardımıyla)', useCase: 'Çalışan canlı arayüz prototipleri teslim etme', targetSkill: 'Tasarım mühendisliği (Design Engineering)' },
      { tool: 'AI Destekli Kullanılabilirlik & Araştırma Sentezi', useCase: 'Kullanıcı test kayıtlarını örüntülere dönüştürme', targetSkill: 'Kanıta dayalı UX araştırması' },
    ],
    projectIdeas: [
      { title: 'Kullanıcı Araştırmasından Canlı Koda Tasarım Sistemi', scope: 'Gerçek problem, kullanılabilirlik testi, Figma token sistemi ve çalışan web prototipi', portfolioSignal: 'Görsel şablonculuktan ürün tasarımına geçiş' },
      { title: 'AI Arayüz Desenleri (Human-in-the-Loop) Vaka Çalışması', scope: 'Bir veri/finans aracında güven ve şeffaflık odaklı akış yeniden tasarımı', portfolioSignal: 'Yeni nesil AI ürün ekiplerinin aradığı portföy' },
    ],
    coreTechUpgrades: ['Tasarım Sistemleri ve Erişilebilirlik Standartları', 'Nicel UX Metrikleri ve Kullanılabilirlik Testi', 'Front-End / Etkileşimli Prototipleme Okuryazarlığı'],
    mapped: true,
  },
  {
    id: 'hukuk_uyum',
    label: 'Avukat / Teknoloji Hukuku & Kurumsal Uyum Uzmanı',
    defaultSectorId: 'danismanlik_hukuk',
    automationRisk: 54,
    transformationRisk: 82,
    aiOpportunityScore: 87,
    iskurHardToFill: 65,
    aiTools: [
      { tool: 'LegalTech & AI Sözleşme İnceleme İş Akışları', useCase: 'Riskli madde taraması, içtihat karşılaştırma ve kırmızı çizgi özeti', targetSkill: 'AI destekli hukuk pratiği' },
      { tool: 'KVKK / GDPR / EU AI Act Uyum Matrisleri', useCase: 'Veri envanteri ve yapay zekâ risk sınıflandırması', targetSkill: 'Teknoloji regülasyonu uzmanlığı' },
    ],
    projectIdeas: [
      { title: 'AI Ürünleri İçin KVKK + AB Yapay Zekâ Yasası Uyum Rehberi', scope: 'Bir SaaS girişimi üzerinden gerçek risk maddeleri ve sözleşme şablonu analizi', portfolioSignal: 'Standart mezun yığınından niş uzmanlıkla ayrışma' },
      { title: 'Açık İçtihat / Mevzuat Özetleme Bilgi Tabanı', scope: 'Belirli bir hukuk alanında yapılandırılmış karar analiz dizini', portfolioSignal: 'Analitik hukuk yaklaşımı' },
    ],
    coreTechUpgrades: ['KVKK, GDPR ve AB Yapay Zekâ Yasası (AI Act)', 'İngilizce Sözleşme Hukuku ve Hukuk İngilizcesi', 'Kurumsal Uyum (Compliance) ve RegTech Araçları'],
    mapped: true,
  },
  {
    id: 'saglik_klinik_biyo',
    label: 'Hekim / Sağlık Profesyoneli / Biyomedikal Araştırmacı',
    defaultSectorId: 'saglik_biyo',
    automationRisk: 18,
    transformationRisk: 58,
    aiOpportunityScore: 78,
    iskurHardToFill: 89,
    aiTools: [
      { tool: 'Klinik Karar Destek & Literatür Sentez AI Araçları', useCase: 'Güncel kılavuz ve klinik çalışma taraması', targetSkill: 'Kanıta dayalı hızlı klinik araştırma' },
      { tool: 'R / Python Biyoistatistik', useCase: 'Klinik veri analizi ve akademik yayın hazırlığı', targetSkill: 'Nicel klinik araştırma' },
    ],
    projectIdeas: [
      { title: 'Açık Sağlık Veri Setiyle Biyoistatistik / Epidemiyoloji Analizi', scope: 'Tekrarlanabilir kod ve görselleştirme ile mini araştırma raporu', portfolioSignal: 'Klinik + veri bilimi hibrit profili' },
      { title: 'Klinik Süreç veya Hasta Triyaj Kalite İyileştirme Raporu', scope: 'Saha gözlemi ve ölçülebilir verimlilik önerisi', portfolioSignal: 'Sağlık yönetimi ve uluslararası kurumlara uygunluk' },
    ],
    coreTechUpgrades: ['Biyoistatistik ve Klinik Araştırma Metodolojisi (GCP)', 'Tıbbi İngilizce (OET / IELTS)', 'Dijital Sağlık ve Tıbbi Bilişim Standartları'],
    mapped: true,
  },
  {
    id: 'akademi_arastirmaci',
    label: 'Akademisyen / Ar-Ge Araştırmacısı / Politika Analisti',
    defaultSectorId: 'akademi_kamu',
    automationRisk: 31,
    transformationRisk: 74,
    aiOpportunityScore: 86,
    iskurHardToFill: 66,
    aiTools: [
      { tool: 'Elicit / Consensus / NotebookLM + Zotero', useCase: 'Sistematik literatür taraması ve kaynak sentezi', targetSkill: 'Araştırma verimliliği' },
      { tool: 'Python / R / Stata + Quarto', useCase: 'Tekrarlanabilir ekonometrik veya deneysel analiz', targetSkill: 'Açık ve doğrulanabilir bilim' },
    ],
    projectIdeas: [
      { title: 'Tekrarlanabilir Açık Veri Araştırma Makalesi / Çalışma Notu', scope: 'GitHub üzerinde kod + veri + yöntem dokümanı ile yayımlanabilir rapor', portfolioSignal: 'Lisansüstü kabul ve Ar-Ge burslarında güçlü kanıt' },
      { title: 'TÜBİTAK 2209-A / Uluslararası Kongre Başvuru Dosyası', scope: 'Özgün hipotez, yöntem ve pilot bulgu seti', portfolioSignal: 'Doğrulanmış araştırma disiplini' },
    ],
    coreTechUpgrades: ['İstatistiksel Modelleme ve Programlama (R / Python)', 'Akademik İngilizce ve Hakemli Yayın Yazımı', 'Araştırma Tasarımı ve Fon/Proje Yönetimi'],
    mapped: true,
  },
  {
    id: 'diger_hedef_rol',
    label: 'Diğer Hedef Meslek / Hibrit Rol',
    defaultSectorId: 'eticaret_pazarlama',
    automationRisk: 48,
    transformationRisk: 75,
    aiOpportunityScore: 82,
    iskurHardToFill: 64,
    aiTools: [
      { tool: 'Claude / ChatGPT + Yapılandırılmış Prompt Şablonları', useCase: 'Araştırma, raporlama ve doküman üretimi', targetSkill: 'Üretken günlük AI kullanımı' },
      { tool: 'n8n / Make + Excel / Power BI', useCase: 'Tekrarlayan veri ve rapor işlerini otomatikleştirme', targetSkill: 'Süreç otomasyonu ve veri okuryazarlığı' },
    ],
    projectIdeas: [
      { title: 'Hedef Sektöre Yönelik Veri + AI Destekli Vaka Çalışması', scope: 'Gerçek bir sektör problemini veriyle tanımlayıp çalışan çözüm prototipi üretme', portfolioSignal: 'İnisiyatif ve problem çözme kanıtı' },
    ],
    coreTechUpgrades: ['Veri Analizi ve Raporlama (Excel / SQL / BI)', 'No-Code İş Akışı Otomasyonu', 'Alan İçi İş İngilizcesi'],
    mapped: false,
  },
];

export function getDepartmentRef(id: string): DepartmentReference {
  return DEPARTMENT_REFERENCES.find((d) => d.id === id) ?? DEPARTMENT_REFERENCES[DEPARTMENT_REFERENCES.length - 1];
}

export function getSectorRef(id: string): SectorReference {
  return SECTOR_REFERENCES.find((s) => s.id === id) ?? SECTOR_REFERENCES[0];
}

export function getProfessionRef(id: string): ProfessionReference {
  return PROFESSION_REFERENCES.find((p) => p.id === id) ?? PROFESSION_REFERENCES[PROFESSION_REFERENCES.length - 1];
}

export function getUniversityTierRef(id: string): UniversityTier {
  return UNIVERSITY_TIERS.find((u) => u.id === id) ?? UNIVERSITY_TIERS[2];
}

export function getCityRef(name: string): CityReference {
  return CITY_REFERENCES.find((c) => c.name === name) ?? CITY_REFERENCES[CITY_REFERENCES.length - 1];
}
