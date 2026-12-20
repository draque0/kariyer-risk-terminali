export type AcademicStage =
  | 'hazirlik'
  | 'sinif_1'
  | 'sinif_2'
  | 'sinif_3'
  | 'sinif_4'
  | 'yuksek_lisans'
  | 'yeni_mezun'
  | 'calisan';

export type GpaScale = '4' | '100' | 'diger';

export type EducationContinuation = 'aktif_ogrenci' | 'mezun' | 'donduruldu_veya_terk';

export type WorkGeography = 'turkiye' | 'yurt_disi' | 'her_ikisi';

export type TargetCountryId =
  | 'tr'
  | 'de'
  | 'nl'
  | 'uk'
  | 'us'
  | 'ca'
  | 'eu_avg';

export type EntrepreneurshipIntent = 'hayir' | 'belki_ileride' | 'aktif_planliyorum' | 'girisimim_var';

export type AcademicCareerIntent = 'hayir' | 'yuksek_lisans' | 'doktora_akademi';

export type RemoteOpenness = 'ofis_saha' | 'hibrit' | 'uzaktan_tr' | 'uzaktan_global';

export type LanguageLevel = 'yok' | 'a1_a2' | 'b1' | 'b2' | 'c1_c2';

export type ProgrammingLevel = 'yok' | 'temel_syntax' | 'proje_gelistirme' | 'uretim_seviyesi';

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

export type AiEffectBelief = 'buyuk_tehdit' | 'hizli_donusum' | 'verimlilik_firsati' | 'sinirli_etki';

export type AiLearningHoursWeekly = '0' | '1_2' | '3_5' | '6_plus';

export interface UserProfile {
  // Meta
  profileLabel: string;

  // A. Eğitim Bilgileri
  academicStage: AcademicStage;
  universityName: string;
  universityTierId: string;
  facultyId: string;
  departmentId: string;
  customDepartment: string;
  gpaScale: GpaScale;
  gpaValue: number;
  yksRank: number | null; // İsteğe bağlı YKS başarı sırası
  educationStatus: EducationContinuation;
  city: string;

  // B. İlgi Alanları ve Kariyer Hedefleri
  interests: string[];
  customInterests: string[];
  targetSectorId: string;
  targetProfessionId: string;
  entrepreneurshipIntent: EntrepreneurshipIntent;
  workGeography: WorkGeography;
  targetCountryId: TargetCountryId;
  academicCareerIntent: AcademicCareerIntent;
  remoteOpenness: RemoteOpenness;

  // C. Yetkinlikler
  englishLevel: LanguageLevel;
  secondLanguageLevel: LanguageLevel;
  programmingLevel: ProgrammingLevel;
  technicalSkillLevel: number; // 1 - 5
  analyticalThinkingLevel: number; // 1 - 5
  communicationLevel: number; // 1 - 5
  problemSolvingLevel: number; // 1 - 5
  projectExperience: ProjectExperience;
  internshipExperience: InternshipExperience;
  clubActivity: ClubActivityLevel;
  certificationDepth: CertificationDepth;
  portfolioLevel: PortfolioLevel;

  // Dinamik: Yeni mezun veya çalışanlar için ek piyasa sinyalleri
  experienceYears: number;
  isCurrentlyEmployed: boolean;
  leaveLikelihood: 'dusuk' | 'orta' | 'yuksek' | 'yok';
  applicationsLast3Months: number;
  interviewsLast3Months: number;

  // D. Yapay Zekâ Kullanımı ve Adaptasyon
  aiFrequency: AiUsageFrequency;
  aiPurpose: AiUsagePurpose;
  aiAutomationSkill: AiAutomationSkill;
  aiDomainApplication: AiDomainApplication;
  aiProjectBuilt: AiProjectBuilt;
  aiEffectBelief: AiEffectBelief;
  aiLearningHoursWeekly: AiLearningHoursWeekly;
}

export interface FactorAttribution {
  id: string;
  label: string;
  category: 'Eğitim' | 'Yetkinlik' | 'AI Adaptasyon' | 'Piyasa & Hedef' | 'Deneyim';
  delta: number; // pozitif: puanı iyileştirir (veya riski artırır bağlama göre)
  displayDelta: string;
  explanation: string;
  sourceTag: string;
}

export interface ConfidenceMetadata {
  score: number; // 0 - 100
  level: 'Yüksek' | 'Orta' | 'Sınırlı';
  marginOfError: number; // ± puan/yüzde belirsizlik bandı
  isSufficientForExactEstimate: boolean;
  dataDate: string;
  coverageNotes: string[];
  limitations: string[];
}

export interface PeerComparisonGroup {
  id: 'department' | 'class_year' | 'sector' | 'general_student';
  label: string;
  description: string;
  dataSufficiency: 'Tahmini Referans' | 'Sınırlı Veri';
  basisNote: string;
  userCompetitiveness: number;
  peerCompetitiveness: number;
  userAiAdaptation: number;
  peerAiAdaptation: number;
  userPlacement: number;
  peerPlacement: number;
  percentileEstimate: number | null; // null if insufficient
}

export interface FutureOutlookSubscores {
  employmentPotential: number; // 0 - 100
  salaryGrowthPotential: number; // 0 - 100
  aiResilience: number; // 0 - 100
  sectorGrowth: number; // 0 - 100
  newRoleCreationPotential: number; // 0 - 100
}

export interface StatisticalAnalysisOutput {
  generatedAt: string;
  isStudent: boolean;
  normalizedGpa4: number | null;
  difficultyAdjustedGpaScore: number; // 0 - 100

  // A. İş Bulma Olasılığı
  jobPlacement6MonthPercent: number;
  postGraduationPlacementPercent: number | null; // Öğrenciler için ayrıca hesaplanır
  placementConfidence: ConfidenceMetadata;

  // B. Yapay Zekâ Etki ve Adaptasyon
  aiAutomationRiskPercent: number; // Görev otomasyon riski
  aiTransformationRiskPercent: number; // Mesleki dönüşüm riski
  aiOpportunityScore: number; // AI ile verimlilik & rekabet fırsatı (0-100)
  aiAdaptationScore: number; // Kullanıcının gerçek üretken AI adaptasyonu (0-100)
  aiAdaptationTier: 'Üretken Öncü' | 'Uygulayıcı' | 'Pasif Kullanıcı' | 'Başlangıç';

  // C. Rekabet Gücü Skoru (0 - 100)
  competitivenessScore: number;
  competitivenessBand: 'Üst Dilim' | 'Güçlü' | 'Orta' | 'Gelişim Gerekli';

  // D. Mesleki Gelecek Skoru (0 - 100, 5-10 Yıl)
  careerFutureScore: number;
  careerFutureBand: 'Yüksek Dayanıklılık' | 'Dönüşerek Büyüyen' | 'Orta Riskli' | 'Yapısal Baskı';
  futureSubscores: FutureOutlookSubscores;

  // Referans makro metrikler
  macroContext: {
    targetMarketLabel: string;
    targetMarketUnemploymentPercent: number;
    departmentEmploymentRate: number;
    departmentFirstJobMonths: number;
    sectorDemandIndex: number;
    abroadFrictionApplied: boolean;
  };

  // Açıklanabilir faktör kırılımları
  attributions: {
    placement: FactorAttribution[];
    competitiveness: FactorAttribution[];
    aiAdaptation: FactorAttribution[];
    careerFuture: FactorAttribution[];
  };

  // Karşılaştırma sistemi
  peerComparisons: PeerComparisonGroup[];

  // Genel veri güvenilirliği
  overallConfidence: ConfidenceMetadata;
}

export interface RoadmapItem {
  title: string;
  priority: 'P1 · Kritik' | 'P2 · Yüksek' | 'P3 · Destekleyici';
  rationale: string;
  measurableOutput: string;
}

export interface CareerInterpretationReport {
  executiveSummary: string;
  aiStrategicVerdict: string;
  passiveAiWarning: string | null;
  gpaCalibrationNote: string;
  abroadReadinessNote: string | null;
  roadmap: {
    first3MonthsSkills: RoadmapItem[];
    technicalUpgrades: RoadmapItem[];
    recommendedAiTools: {
      tool: string;
      useCase: string;
      targetSkill: string;
    }[];
    concreteProjects: {
      title: string;
      scope: string;
      portfolioSignal: string;
    }[];
    internshipTracks: {
      area: string;
      timing: string;
      whyFit: string;
    }[];
    preGraduationMilestones: {
      stage: string;
      goal: string;
      impact: string;
    }[];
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
  departmentLabel: string;
  targetSectorLabel: string;
  jobPlacement6MonthPercent: number;
  postGraduationPlacementPercent: number | null;
  aiAutomationRiskPercent: number;
  aiAdaptationScore: number;
  competitivenessScore: number;
  careerFutureScore: number;
  profile: UserProfile;
}
