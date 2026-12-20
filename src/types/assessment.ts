export type AcademicStage =
  | 'hazirlik'
  | 'sinif_1'
  | 'sinif_2'
  | 'sinif_3'
  | 'sinif_4'
  | 'sinif_5_plus'
  | 'yuksek_lisans'
  | 'doktora'
  | 'mezun';

export type GpaScale = '4' | '100';

export type EducationContinuation = 'aktif_ogrenci' | 'mezun' | 'donduruldu_veya_terk';

export type WorkGeography = 'turkiye' | 'yurt_disi' | 'her_ikisi';

export type TargetCountryId = 'tr' | 'de' | 'nl' | 'uk' | 'us' | 'ca' | 'eu_avg';

export type DomainPoolId =
  | 'medicine_health'
  | 'cs_software'
  | 'industrial_ops'
  | 'electrical_electronics'
  | 'finance_econ'
  | 'law'
  | 'mechanical_aero_energy'
  | 'business_design_social';

export type LanguageLevel = 'yok' | 'a1_a2' | 'b1' | 'b2' | 'c1_c2';
export type ProjectExperience = 'yok' | 'ders_projesi' | 'kisisel_1_2' | 'uretim_veya_yarisma_3_plus';
export type InternshipExperience = 'yok' | 'kisa_donem_1' | 'uzun_donem_veya_2_plus' | 'calisma_deneyimi_var';
export type ClubActivityLevel = 'yok' | 'uye' | 'aktif_ekip' | 'yonetim_liderlik';
export type CertificationDepth = 'yok' | 'online_kurs' | 'sektorel_belge' | 'uluslararasi_sinav';
export type PortfolioLevel = 'yok' | 'baslangic' | 'aktif_guncel' | 'guclu_referansli';

export type AiUsageFrequency = 'hic' | 'ayda_birkac' | 'haftada_birkac' | 'her_gun';
export type AiUsagePurpose = 'kullanmiyorum' | 'sadece_bilgi_ozet' | 'karma_taslak' | 'aktif_is_uretimi';
export type AiAutomationSkill = 'hayir' | 'hazir_araclar' | 'no_code_api' | 'ozel_sistem_kodlama';
export type AiDomainApplication = 'hayir' | 'deneme_asamasinda' | 'duzenli_uyguluyorum' | 'is_akisi_tasarliyorum';
export type AiProjectBuilt = 'hayir' | 'kucuk_deneme' | 'tamamlanmis_1_proje' | 'coklu_veya_canli_proje';
export type AiLearningHoursWeekly = '0' | '1_2' | '3_5' | '6_plus';

export type CompanyPreferenceType =
  | 'buyuk_uluslararasi'
  | 'buyuk_yerli'
  | 'cok_uluslu'
  | 'orta_olcekli'
  | 'kucuk_isletme'
  | 'startup'
  | 'hizli_buyuyen_teknoloji'
  | 'kamu'
  | 'freelance'
  | 'kendi_sirketi';

export type StrictnessLevel = 'cok_kati' | 'orta' | 'esnek';

export interface DomainQuestionDef {
  id: string;
  poolId: DomainPoolId;
  label: string;
  helper?: string;
  minStageOrder: number; // 0: hazırlık, 1: 1. sınıf ... 4: 4. sınıf, 8: mezun
  weight: number; // relative weight in domain readiness
  options: { value: number; label: string }[]; // normalized 0..100 score per answer
}

export interface UserProfile {
  profileLabel: string;

  // A. Demografik Bilgiler
  age: number;
  city: string;
  preferredWorkCities: string[];
  workGeography: WorkGeography;
  targetCountryId: TargetCountryId;

  // B. Üniversite ve Eğitim Bilgileri
  academicStage: AcademicStage;
  universityName: string;
  universityTierId: string;
  facultyName: string;
  departmentId: string;
  customDepartmentName: string; // Manuel girilen bölüm
  gpaScale: GpaScale;
  gpaRaw: string; // Yazım sırasında string olarak saklanır (boş vs 0 ayrımı!)
  yksRankRaw: string; // İsteğe bağlı string input
  educationStatus: EducationContinuation;

  // C. İlgi Alanları, Hedef Meslek ve Sektör (birbirinden bağımsız!)
  interests: string[];
  customInterests: string[];
  targetProfessionId: string;
  customProfessionName: string;
  targetSectorIds: string[]; // Öncelik sırasına göre birden fazla sektör
  customSectorName: string;
  entrepreneurshipIntent: 'hayir' | 'belki_ileride' | 'aktif_planliyorum' | 'girisimim_var';
  academicCareerIntent: 'hayir' | 'yuksek_lisans' | 'doktora_akademi';
  remoteOpenness: 'ofis_saha' | 'hibrit' | 'uzaktan_tr' | 'uzaktan_global';

  // D. Bölüme/Mesleğe Göre Dinamik Alan Soruları Cevapları (questionId -> 0..100)
  domainAnswers: Record<string, number>;
  domainSpecializationNote: string;

  // E. Genel Yetkinlikler ve Deneyim
  englishLevel: LanguageLevel;
  secondLanguageLevel: LanguageLevel;
  technicalSkillLevel: number; // 1 - 5
  digitalSkillLevel: number; // 1 - 5
  analyticalThinkingLevel: number; // 1 - 5
  communicationLevel: number; // 1 - 5
  problemSolvingLevel: number; // 1 - 5
  projectExperience: ProjectExperience;
  internshipExperience: InternshipExperience;
  clubActivity: ClubActivityLevel;
  certificationDepth: CertificationDepth;
  portfolioLevel: PortfolioLevel;

  // Mezun/çalışan sinyalleri
  experienceYears: number;
  isCurrentlyEmployed: boolean;
  isActivelySearching: boolean;
  applicationsLast3Months: number;
  interviewsLast3Months: number;

  // F. Yapay Zekâ Kullanımı ve Adaptasyon
  aiFrequency: AiUsageFrequency;
  aiPurpose: AiUsagePurpose;
  aiAutomationSkill: AiAutomationSkill;
  aiDomainApplication: AiDomainApplication;
  aiProjectBuilt: AiProjectBuilt;
  aiLearningHoursWeekly: AiLearningHoursWeekly;

  // G. İş Beklentileri ve Kariyer Tercihleri
  expectedStartSalaryRaw: string; // TL net aylık (string input)
  target5YearSalaryRaw: string;
  salaryFlexibility: StrictnessLevel;
  acceptsBelowMarketForExp: boolean;
  careerPriority: 'maas' | 'gelisim' | 'guvence' | 'denge';
  companyPreferences: CompanyPreferenceType[];
  companyPreferenceStrictness: StrictnessLevel;
  fastPromotionImportance: 'dusuk' | 'orta' | 'yuksek';
  careerTrackPreference: 'uzmanlik' | 'yoneticilik' | 'hibrit';
  openToInternalSwitch: boolean;
  openToHorizontalPivot: boolean;
  jobTenurePreference: 'uzun_sure' | 'rotasyon_deneyim';
  preferredWorkMode: 'uzaktan' | 'hibrit' | 'ofis' | 'fark_etmez';
  willingToRelocateCity: boolean;
  willingToRelocateAbroad: boolean;
  highIntensityTolerance: 'dusuk' | 'orta' | 'yuksek';
  travelWillingness: boolean;
  onlySpecificCities: boolean;
  openToEntryLevel: boolean;
  acceptsInternToFullTime: boolean;
}

export interface GpaParseResult {
  isEmpty: boolean;
  isValid: boolean;
  rawNumeric: number | null;
  normalized4: number | null;
  error: string | null;
}

export interface FactorAttribution {
  id: string;
  label: string;
  category: 'Eğitim' | 'Alan Yetkinliği' | 'Genel Yetkinlik' | 'AI Adaptasyon' | 'Beklenti & Esneklik' | 'Piyasa & Arz';
  delta: number;
  displayDelta: string;
  explanation: string;
  sourceTag: string;
}

export interface ScenarioProjection {
  id: 'iyimser' | 'baz' | 'kotumser';
  label: string;
  todayGeneralProb: number;
  graduationGeneralProb: number;
  graduationTargetRoleProb: number;
  graduationExpectationMetProb: number;
  postGrad3to5YScore: number;
  estimatedSearchMonthsMin: number;
  estimatedSearchMonthsMax: number;
  assumptions: string[];
}

export interface ConfidenceMetadata {
  score: number;
  level: 'Yüksek' | 'Orta' | 'Sınırlı';
  marginOfError: number;
  dataDate: string;
  modelCalibrationNote: string;
  coverageNotes: string[];
  limitations: string[];
}

export interface PeerComparisonGroup {
  id: 'department' | 'class_year' | 'sector' | 'general_student';
  label: string;
  description: string;
  dataSufficiency: 'Tahmini Makro Referans' | 'Sınırlı Veri';
  basisNote: string;
  userCompetitiveness: number;
  peerCompetitiveness: number;
  userAiAdaptation: number;
  peerAiAdaptation: number;
  userTargetProb: number;
  peerTargetProb: number;
  percentileEstimate: number | null;
}

export interface StatisticalAnalysisOutput {
  generatedAt: string;
  isStudent: boolean;
  currentYear: number;
  estimatedGraduationYear: number;
  yearsToGraduation: number;

  // Eşleştirme şeffaflığı (manuel girilen bölüm/meslek/sektör için)
  matchedDepartmentName: string;
  departmentMatchIsApproximate: boolean;
  matchedProfessionName: string;
  professionMatchIsApproximate: boolean;
  primarySectorName: string;
  activeDomainPoolId: DomainPoolId;
  activeDomainQuestionsCount: number;

  // GPA & Alan Yetkinliği
  gpaParsed: GpaParseResult;
  difficultyAdjustedGpaScore: number;
  domainReadinessScore: number; // 0 - 100

  // 8 ANA GÖSTERGE (Baz senaryo, mezuniyet dönemi / aktif dönem)
  generalPlacementProbPercent: number; // Herhangi bir uygun iş
  targetRolePlacementProbPercent: number; // Hedeflediği spesifik pozisyon
  expectationMetProbPercent: number; // Maaş + şirket + lokasyon beklentilerini karşılayan iş
  estimatedSearchMonthsMedian: number;
  estimatedSearchMonthsRange: [number, number];

  aiAutomationRiskPercent: number;
  aiTransformationRiskPercent: number;
  aiOpportunityScore: number;
  aiAdaptationScore: number;
  aiAdaptationTier: 'Üretken Öncü' | 'Uygulayıcı' | 'Pasif Kullanıcı' | 'Başlangıç';

  competitivenessScore: number;
  competitivenessBand: 'Üst Dilim' | 'Güçlü' | 'Orta' | 'Gelişim Gerekli';

  careerFutureScore: number; // 5-10 yıl
  careerFutureBand: 'Yüksek Dayanıklılık' | 'Dönüşerek Büyüyen' | 'Orta Riskli' | 'Yapısal Baskı';
  futureSubscores: {
    employmentPotential: number;
    salaryGrowthPotential: number;
    aiResilience: number;
    sectorGrowth: number;
    newRoleCreationPotential: number;
  };

  // Beklenti & Maaş Gerçekçiliği
  expectationRealismScore: number; // 0 - 100
  marketEntrySalaryTry2026: number;
  projectedGraduationSalaryTry: number;
  userSalaryRatioToMarket: number | null;
  companyPoolCoveragePercent: number; // Seçtiği şirket tipleri piyasanın % kaçını kapsıyor

  // 3 Zaman Ufku × 3 Senaryo
  scenarios: ScenarioProjection[];

  // Açıklanabilir Faktör Kırılımları
  attributions: {
    targetPlacement: FactorAttribution[];
    expectationAlignment: FactorAttribution[];
    competitiveness: FactorAttribution[];
    aiAdaptation: FactorAttribution[];
    domainReadiness: FactorAttribution[];
  };

  peerComparisons: PeerComparisonGroup[];
  confidence: ConfidenceMetadata;
}

export interface RoadmapActionItem {
  title: string;
  priority: 'P1 · Kritik' | 'P2 · Yüksek' | 'P3 · Destekleyici';
  rationale: string;
  measurableOutput: string;
}

export interface CareerInterpretationReport {
  directRealityAssessment: string;
  aiDomainNarrative: string;
  expectationRealityFindings: string[];
  passiveAiWarning: string | null;
  crossFieldBridgeNote: string | null;
  roadmap: {
    first3MonthsSkills: RoadmapActionItem[];
    technicalTopics: RoadmapActionItem[];
    aiToolsForRole: { tool: string; useCase: string; domainRelevance: string }[];
    concreteProjects: { title: string; scope: string; portfolioSignal: string }[];
    internshipAreas: { area: string; timing: string; rationale: string }[];
    preGraduationGoals: { horizon: string; goal: string; impact: string }[];
    expectationAdjustments: string[];
  };
}

export interface FullAssessmentReport {
  statistical: StatisticalAnalysisOutput;
  interpretation: CareerInterpretationReport;
}

export interface AnalysisSnapshot {
  id: string;
  timestamp: string;
  label: string;
  academicStage: AcademicStage;
  graduationYear: number;
  departmentName: string;
  professionName: string;
  generalPlacementProbPercent: number;
  targetRolePlacementProbPercent: number;
  expectationMetProbPercent: number;
  estimatedSearchMonthsMedian: number;
  aiAutomationRiskPercent: number;
  aiAdaptationScore: number;
  competitivenessScore: number;
  careerFutureScore: number;
  profile: UserProfile;
}
