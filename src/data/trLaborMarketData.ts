import type { AcademicStage, CompanyPreferenceType, TargetCountryId } from '../types/assessment';

export const CURRENT_ANALYSIS_YEAR = 2026;

export const DATASET_META = {
  version: '3.0-TERM',
  updatedAt: 'Aralık 2026',
  trOverallUnemployment: 8.3,
  trYouthUnemployment: 15.3,
  trBachelorEmploymentRate: 73.9,
  trBachelorFirstJobMonths: 14.2,
  iloGlobalGenAiExposure: 25.0,
  iloHighRiskAutomationShare: 3.3,
  wefEmployersExpectingAiTransform: 86,
  // Türkiye gerçek ücret büyüme varsayımı (nominal enflasyon değil, reel 2026 TL bazında yıllık verimlilik farkı)
  annualRealWageGrowthBase: 0.015,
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
    scope: 'Bölüm bazlı kayıtlı istihdam oranları, mezun arz yoğunluğu ve ortalama ilk iş bulma süreleri (Survival tabanı)',
    layer: 'İstatistiksel Motor',
  },
  {
    id: 'iskur_ipa',
    organization: 'İŞKUR',
    publication: 'İşgücü Piyasası Araştırması (İPA)',
    period: '2024–2025',
    scope: 'Sektörel açık iş hacmi, temininde güçlük çekilen meslekler ve beceri açıkları',
    layer: 'İstatistiksel Motor',
  },
  {
    id: 'oecd_eag',
    organization: 'OECD',
    publication: 'Education at a Glance & AI Exposure Measure',
    period: '2024–2025',
    scope: 'Yurt dışı yükseköğretim işsizlik oranları (DE, NL, UK, US, CA, EU) ve görev bazlı AI maruziyeti',
    layer: 'Uluslararası Kalibrasyon',
  },
  {
    id: 'wef_foj',
    organization: 'World Economic Forum (WEF)',
    publication: 'Future of Jobs Report 2025',
    period: '2025–2030 Projeksiyonu',
    scope: 'Mezuniyet yılına uzanan sektörel istihdam büyümesi, dönüşüm şiddeti (%86) ve yeni rol üretimi',
    layer: 'AI Etki Modeli',
  },
  {
    id: 'ilo_wp140',
    organization: 'ILO',
    publication: 'Working Paper 140: Generative AI and Jobs',
    period: '2024–2025',
    scope: 'Tam görev otomasyon riski ile mesleki dönüşüm / verimlilik artışı (augmentation) ayrımı',
    layer: 'AI Etki Modeli',
  },
  {
    id: 'linkedin_ws',
    organization: 'LinkedIn Economic Graph',
    publication: 'Skills on the Rise & Graduate Hiring Insights',
    period: '2025',
    scope: 'Staj, portföy/GitHub, proje kanıtı ve erken kariyer işe alım hızı sinyalleri',
    layer: 'Yorumlama & Beceri Eşleştirme',
  },
];

export const ACADEMIC_STAGE_META: Record<
  AcademicStage,
  {
    label: string;
    shortLabel: string;
    isStudent: boolean;
    yearsToGraduation: number;
    expectedInternshipWeight: number;
    expectedProjectWeight: number;
    peerCompetitivenessBase: number;
    peerAiAdaptationBase: number;
  }
> = {
  hazirlik: {
    label: 'Hazırlık',
    shortLabel: 'Hazırlık',
    isStudent: true,
    yearsToGraduation: 5,
    expectedInternshipWeight: 0,
    expectedProjectWeight: 0.2,
    peerCompetitivenessBase: 36,
    peerAiAdaptationBase: 34,
  },
  sinif_1: {
    label: '1. Sınıf',
    shortLabel: '1. Sınıf',
    isStudent: true,
    yearsToGraduation: 4,
    expectedInternshipWeight: 0,
    expectedProjectWeight: 0.3,
    peerCompetitivenessBase: 41,
    peerAiAdaptationBase: 38,
  },
  sinif_2: {
    label: '2. Sınıf',
    shortLabel: '2. Sınıf',
    isStudent: true,
    yearsToGraduation: 3,
    expectedInternshipWeight: 0.25,
    expectedProjectWeight: 0.55,
    peerCompetitivenessBase: 48,
    peerAiAdaptationBase: 43,
  },
  sinif_3: {
    label: '3. Sınıf',
    shortLabel: '3. Sınıf',
    isStudent: true,
    yearsToGraduation: 2,
    expectedInternshipWeight: 0.7,
    expectedProjectWeight: 0.8,
    peerCompetitivenessBase: 55,
    peerAiAdaptationBase: 47,
  },
  sinif_4: {
    label: '4. Sınıf',
    shortLabel: '4. Sınıf',
    isStudent: true,
    yearsToGraduation: 1,
    expectedInternshipWeight: 1.0,
    expectedProjectWeight: 0.95,
    peerCompetitivenessBase: 60,
    peerAiAdaptationBase: 50,
  },
  sinif_5_plus: {
    label: '5. Sınıf ve Üzeri (Tıp / Diş / Uzatmalı)',
    shortLabel: '5+ Sınıf',
    isStudent: true,
    yearsToGraduation: 1,
    expectedInternshipWeight: 1.0,
    expectedProjectWeight: 1.0,
    peerCompetitivenessBase: 64,
    peerAiAdaptationBase: 48,
  },
  yuksek_lisans: {
    label: 'Yüksek Lisans',
    shortLabel: 'Y. Lisans',
    isStudent: true,
    yearsToGraduation: 2,
    expectedInternshipWeight: 0.85,
    expectedProjectWeight: 1.0,
    peerCompetitivenessBase: 66,
    peerAiAdaptationBase: 55,
  },
  doktora: {
    label: 'Doktora',
    shortLabel: 'Doktora',
    isStudent: true,
    yearsToGraduation: 3,
    expectedInternshipWeight: 0.8,
    expectedProjectWeight: 1.0,
    peerCompetitivenessBase: 71,
    peerAiAdaptationBase: 58,
  },
  mezun: {
    label: 'Mezun (İş Arayan / Çalışan)',
    shortLabel: 'Mezun',
    isStudent: false,
    yearsToGraduation: 0,
    expectedInternshipWeight: 1.0,
    expectedProjectWeight: 1.0,
    peerCompetitivenessBase: 61,
    peerAiAdaptationBase: 51,
  },
};

export interface UniversityTier {
  id: string;
  label: string;
  employerSignalBonus: number; // Kontrollü tavan: prestijli üniversite otomatik başarı vermez!
  gradingStrictnessFactor: number;
}

export const UNIVERSITY_TIERS: UniversityTier[] = [
  { id: 'top_research', label: 'Üst Düzey Araştırma / Teknik Üniversite (ODTÜ, İTÜ, Boğaziçi, Koç, Bilkent, Sabancı, Hacettepe, YTÜ)', employerSignalBonus: 6, gradingStrictnessFactor: 1.12 },
  { id: 'established_public_foundation', label: 'Köklü Devlet / Seçici Vakıf (Ankara, Ege, DEÜ, Marmara, İÜ, Gazi, TOBB, Özyeğin, GTÜ, İYTE)', employerSignalBonus: 3.5, gradingStrictnessFactor: 1.05 },
  { id: 'standard_public_foundation', label: 'Diğer Devlet veya Vakıf Üniversitesi', employerSignalBonus: 0, gradingStrictnessFactor: 0.98 },
  { id: 'abroad_university', label: 'Yurt Dışı Üniversitesi', employerSignalBonus: 6, gradingStrictnessFactor: 1.06 },
];

const TOP_UNI_KW = ['odtü', 'odtu', 'orta doğu', 'itü', 'itu', 'istanbul teknik', 'boğaziçi', 'bogazici', 'koç', 'koc', 'bilkent', 'sabancı', 'sabanci', 'hacettepe', 'ytü', 'yıldız teknik', 'cerrahpaşa'];
const EST_UNI_KW = ['ankara', 'ege', 'dokuz eylül', 'marmara', 'gazi', 'istanbul üniversitesi', 'tobb', 'özyeğin', 'ozyegin', 'galatasaray', 'gebze teknik', 'gtü', 'iyte', 'çukurova', 'uludağ', 'akdeniz', 'ktü', 'eskişehir'];

export function inferUniversityTier(name: string, fallbackId: string): string {
  const lower = name.trim().toLowerCase();
  if (!lower) return fallbackId;
  if (TOP_UNI_KW.some((k) => lower.includes(k))) return 'top_research';
  if (EST_UNI_KW.some((k) => lower.includes(k))) return 'established_public_foundation';
  return fallbackId;
}

export function getUniversityTierRef(id: string): UniversityTier {
  return UNIVERSITY_TIERS.find((u) => u.id === id) ?? UNIVERSITY_TIERS[2];
}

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
  'Danışmanlık',
  'Araştırma ve geliştirme',
];

export interface CompanyTypeMeta {
  id: CompanyPreferenceType;
  label: string;
  marketShareWeight: number; // Türkiye açık iş havuzundaki göreceli payı
  selectivityPenalty: number; // Giriş rekabeti zorluğu
}

export const COMPANY_PREFERENCE_CATALOG: CompanyTypeMeta[] = [
  { id: 'buyuk_uluslararasi', label: 'Büyük Ölçekli Uluslararası Şirketler', marketShareWeight: 12, selectivityPenalty: 14 },
  { id: 'cok_uluslu', label: 'Çok Uluslu Şirketler (MNC)', marketShareWeight: 12, selectivityPenalty: 12 },
  { id: 'buyuk_yerli', label: 'Büyük Ölçekli Yerli Kurumsal Şirketler', marketShareWeight: 18, selectivityPenalty: 7 },
  { id: 'hizli_buyuyen_teknoloji', label: 'Hızlı Büyüyen Teknoloji Şirketleri (Scale-up)', marketShareWeight: 11, selectivityPenalty: 9 },
  { id: 'orta_olcekli', label: 'Orta Ölçekli Şirketler (KOBİ+)', marketShareWeight: 22, selectivityPenalty: 2 },
  { id: 'startup', label: 'Startuplar', marketShareWeight: 10, selectivityPenalty: 4 },
  { id: 'kucuk_isletme', label: 'Küçük İşletmeler / Butik Ofisler', marketShareWeight: 14, selectivityPenalty: 1 },
  { id: 'kamu', label: 'Kamu Kurumları', marketShareWeight: 10, selectivityPenalty: 11 },
  { id: 'freelance', label: 'Freelance / Bağımsız Çalışma', marketShareWeight: 8, selectivityPenalty: 6 },
  { id: 'kendi_sirketi', label: 'Kendi Şirketini Kurma', marketShareWeight: 4, selectivityPenalty: 15 },
];

export interface DestinationMarketReference {
  id: TargetCountryId;
  label: string;
  tertiaryUnemploymentRate: number;
  visaLanguageFriction: number;
  requiredEnglishMin: 'b1' | 'b2' | 'c1_c2';
  localLanguageBonus: boolean;
  salaryMultiplierVsTr: number;
}

export const DESTINATION_MARKETS: Record<TargetCountryId, DestinationMarketReference> = {
  tr: { id: 'tr', label: 'Türkiye', tertiaryUnemploymentRate: 8.4, visaLanguageFriction: 0, requiredEnglishMin: 'b1', localLanguageBonus: false, salaryMultiplierVsTr: 1.0 },
  de: { id: 'de', label: 'Almanya', tertiaryUnemploymentRate: 3.5, visaLanguageFriction: 15, requiredEnglishMin: 'b2', localLanguageBonus: true, salaryMultiplierVsTr: 2.3 },
  nl: { id: 'nl', label: 'Hollanda', tertiaryUnemploymentRate: 3.0, visaLanguageFriction: 13, requiredEnglishMin: 'c1_c2', localLanguageBonus: false, salaryMultiplierVsTr: 2.4 },
  uk: { id: 'uk', label: 'Birleşik Krallık', tertiaryUnemploymentRate: 2.6, visaLanguageFriction: 18, requiredEnglishMin: 'c1_c2', localLanguageBonus: false, salaryMultiplierVsTr: 2.5 },
  us: { id: 'us', label: 'Amerika Birleşik Devletleri', tertiaryUnemploymentRate: 2.7, visaLanguageFriction: 22, requiredEnglishMin: 'c1_c2', localLanguageBonus: false, salaryMultiplierVsTr: 3.4 },
  ca: { id: 'ca', label: 'Kanada', tertiaryUnemploymentRate: 6.0, visaLanguageFriction: 16, requiredEnglishMin: 'c1_c2', localLanguageBonus: true, salaryMultiplierVsTr: 2.3 },
  eu_avg: { id: 'eu_avg', label: 'Avrupa Birliği (Genel)', tertiaryUnemploymentRate: 3.8, visaLanguageFriction: 14, requiredEnglishMin: 'b2', localLanguageBonus: true, salaryMultiplierVsTr: 2.1 },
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

export function getCityRef(name: string): CityReference {
  return CITY_REFERENCES.find((c) => c.name === name) ?? CITY_REFERENCES[CITY_REFERENCES.length - 1];
}
