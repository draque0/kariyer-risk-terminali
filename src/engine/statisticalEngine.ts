import {
  ACADEMIC_STAGE_META,
  DATASET_META,
  DESTINATION_MARKETS,
  getCityRef,
  getDepartmentRef,
  getProfessionRef,
  getSectorRef,
  getUniversityTierRef,
  inferUniversityTier,
} from '../data/trLaborMarketData';
import type {
  ConfidenceMetadata,
  FactorAttribution,
  FutureOutlookSubscores,
  GpaScale,
  LanguageLevel,
  PeerComparisonGroup,
  StatisticalAnalysisOutput,
  UserProfile,
} from '../types/assessment';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function formatSigned(val: number, unit = 'puan'): string {
  const rounded = Math.round(val);
  if (rounded > 0) return `+${rounded} ${unit}`;
  if (rounded < 0) return `${rounded} ${unit}`;
  return `0 ${unit}`;
}

/**
 * YÖK 100'lük -> 4'lük standart dönüşüm yaklaşımı.
 * 'diger' ölçekte sahte kesinlik üretmemek için null döner.
 */
export function normalizeGpaTo4(value: number, scale: GpaScale): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  if (scale === '4') {
    return Number(clamp(value, 0, 4).toFixed(2));
  }
  if (scale === '100') {
    const safe = clamp(value, 0, 100);
    if (safe < 50) return Number(((safe / 50) * 1.0).toFixed(2));
    // YÖK tablosu: 50 -> 1.00, 76.66 -> 3.00, 100 -> 4.00
    const converted = 1.0 + ((safe - 50) / 50) * 3.0;
    return Number(clamp(converted, 0, 4).toFixed(2));
  }
  return null;
}

const LANG_RANK: Record<LanguageLevel, number> = {
  yok: 0,
  a1_a2: 1,
  b1: 2,
  b2: 3,
  c1_c2: 4,
};

export function runStatisticalAnalysis(profile: UserProfile): StatisticalAnalysisOutput {
  const stageMeta = ACADEMIC_STAGE_META[profile.academicStage];
  const dept = getDepartmentRef(profile.departmentId);
  const sector = getSectorRef(profile.targetSectorId);
  const prof = getProfessionRef(profile.targetProfessionId);
  const effectiveUniTierId = inferUniversityTier(profile.universityName, profile.universityTierId);
  const uniTier = getUniversityTierRef(effectiveUniTierId);
  const city = getCityRef(profile.city);

  const effectiveCountryId =
    profile.workGeography === 'turkiye' ? 'tr' : profile.targetCountryId;
  const destMarket = DESTINATION_MARKETS[effectiveCountryId];

  // =========================================================================
  // 1. AKADEMİK BAŞARI KALİBRASYONU (GPA + Bölüm Zorluğu + Üniversite + YKS)
  // =========================================================================
  const normalizedGpa4 = normalizeGpaTo4(profile.gpaValue, profile.gpaScale);
  let difficultyAdjustedGpaScore = 58; // varsayılan orta taban (ölçek 'diger' veya girilmemişse)

  if (normalizedGpa4 !== null) {
    // Zor bölüm ve sert çan üniversitesinde aynı GPA daha yüksek göreceli başarı taşır
    const effectiveNorm = dept.typicalGpa4 / uniTier.gradingStrictnessFactor;
    const relativeDelta = normalizedGpa4 - effectiveNorm; // örn. +0.40 -> ortalamanın çok üstü
    const rawAcademic = 62 + relativeDelta * 30 + (dept.academicDifficulty - 1.0) * 18;
    difficultyAdjustedGpaScore = Math.round(clamp(rawAcademic, 18, 98));
  }

  let yksBonus = 0;
  if (profile.yksRank !== null && profile.yksRank > 0) {
    if (profile.yksRank <= 5000) yksBonus = 8;
    else if (profile.yksRank <= 25000) yksBonus = 5;
    else if (profile.yksRank <= 75000) yksBonus = 3;
    else if (profile.yksRank <= 150000) yksBonus = 1;
  }

  // =========================================================================
  // 2. GERÇEK YAPAY ZEKÂ ADAPTASYON KAPASİTESİ (0 - 100)
  // Pasif kullanım (her gün soru sormak ama üretmemek) ile üretken adaptasyonu ayırır!
  // =========================================================================
  const aiAttributions: FactorAttribution[] = [];

  const freqPointsMap: Record<UserProfile['aiFrequency'], number> = {
    hic: 0,
    ayda_birkac: 3,
    haftada_birkac: 6,
    her_gun: 10, // Sıklık tek başına en fazla 10/100 taşır!
  };
  const purposePointsMap: Record<UserProfile['aiPurpose'], number> = {
    kullanmiyorum: 0,
    sadece_bilgi_ozet: 10,
    karma_taslak: 20,
    aktif_is_uretimi: 30,
  };
  const automationPointsMap: Record<UserProfile['aiAutomationSkill'], number> = {
    hayir: 0,
    hazir_araclar: 8,
    no_code_api: 16,
    ozel_sistem_kodlama: 22,
  };
  const domainPointsMap: Record<UserProfile['aiDomainApplication'], number> = {
    hayir: 0,
    deneme_asamasinda: 6,
    duzenli_uyguluyorum: 13,
    is_akisi_tasarliyorum: 18,
  };
  const aiProjectPointsMap: Record<UserProfile['aiProjectBuilt'], number> = {
    hayir: 0,
    kucuk_deneme: 5,
    tamamlanmis_1_proje: 10,
    coklu_veya_canli_proje: 14,
  };
  const learningPointsMap: Record<UserProfile['aiLearningHoursWeekly'], number> = {
    '0': 0,
    '1_2': 2,
    '3_5': 4,
    '6_plus': 6,
  };

  const pFreq = freqPointsMap[profile.aiFrequency];
  const pPurpose = purposePointsMap[profile.aiPurpose];
  const pAuto = automationPointsMap[profile.aiAutomationSkill];
  const pDomain = domainPointsMap[profile.aiDomainApplication];
  const pProj = aiProjectPointsMap[profile.aiProjectBuilt];
  const pLearn = learningPointsMap[profile.aiLearningHoursWeekly];

  let rawAiAdaptation = pFreq + pPurpose + pAuto + pDomain + pProj + pLearn;

  // KRİTİK KURAL: Pasif tavanı — sadece bilgi almak için kullanan ve proje/otomasyon üretmeyen kişi yüksek puan alamaz
  const isPurePassiveUser =
    profile.aiPurpose === 'sadece_bilgi_ozet' &&
    profile.aiAutomationSkill === 'hayir' &&
    profile.aiProjectBuilt === 'hayir';

  if (isPurePassiveUser) {
    rawAiAdaptation = Math.min(rawAiAdaptation, 34);
  }

  const aiAdaptationScore = Math.round(clamp(rawAiAdaptation, 0, 100));
  const aiAdaptationTier: StatisticalAnalysisOutput['aiAdaptationTier'] =
    aiAdaptationScore >= 76
      ? 'Üretken Öncü'
      : aiAdaptationScore >= 52
        ? 'Uygulayıcı'
        : isPurePassiveUser && profile.aiFrequency !== 'hic'
          ? 'Pasif Kullanıcı'
          : aiAdaptationScore >= 18
            ? 'Pasif Kullanıcı'
            : 'Başlangıç';

  aiAttributions.push(
    {
      id: 'ai_purpose',
      label: 'Kullanım Derinliği (Bilgi vs. İş Üretimi)',
      category: 'AI Adaptasyon',
      delta: pPurpose - 15,
      displayDelta: `${pPurpose}/30`,
      explanation:
        profile.aiPurpose === 'aktif_is_uretimi'
          ? 'AI araçlarını doğrudan çıktı üretimi için kullanmanız en yüksek adaptasyon sinyalidir.'
          : profile.aiPurpose === 'sadece_bilgi_ozet'
            ? 'Yalnızca bilgi/özet amaçlı pasif kullanım gerçek üretim kapasitesi oluşturmadığı için puan tavanıyla sınırlandırıldı.'
            : 'Taslak ve karma kullanım orta seviye adaptasyon sağlar; tam üretim iş akışına geçmek büyük fark yaratır.',
      sourceTag: 'Adaptasyon Modeli',
    },
    {
      id: 'ai_automation',
      label: 'AI Otomasyon & Sistem Kurma',
      category: 'AI Adaptasyon',
      delta: pAuto - 10,
      displayDelta: `${pAuto}/22`,
      explanation:
        pAuto >= 16
          ? 'API/no-code veya özel kodla otomasyon kurabilmeniz işverenlerin aradığı üst %15 AI profiline girer.'
          : 'Otomasyon ve tekrarlayan iş akışı kurma becerisi geliştirildiğinde rekabet gücünüz hızla sıçrar.',
      sourceTag: 'WEF 2025 / LinkedIn',
    },
    {
      id: 'ai_domain',
      label: 'Kendi Alanında AI Uygulama',
      category: 'AI Adaptasyon',
      delta: pDomain - 8,
      displayDelta: `${pDomain}/18`,
      explanation: `${prof.label} alanında AI entegrasyon seviyeniz mesleki dönüşüm baskısını doğrudan dengeler.`,
      sourceTag: 'ILO WP 140',
    },
    {
      id: 'ai_project',
      label: 'AI Proje Kanıtı',
      category: 'AI Adaptasyon',
      delta: pProj - 6,
      displayDelta: `${pProj}/14`,
      explanation:
        pProj >= 10
          ? 'Tamamlanmış AI projesi, "AI biliyorum" beyanından çok daha güçlü ve doğrulanabilir bir mülakat kanıtıdır.'
          : 'Portföyde gösterilebilir bir AI projesi henüz yok; ilk somut proje skoru doğrudan yükseltir.',
      sourceTag: 'LinkedIn 2025',
    },
  );

  // =========================================================================
  // 3. ÜÇ AYRI YAPAY ZEKÂ ETKİ GÖSTERGESİ (ILO + OECD + WEF)
  // =========================================================================
  const aiAutomationRiskPercent = Math.round(
    clamp(prof.automationRisk * 0.72 + sector.aiExposureBase * 0.28, 10, 88),
  );
  const aiTransformationRiskPercent = Math.round(
    clamp(prof.transformationRisk * 0.7 + sector.aiExposureBase * 0.3, 25, 95),
  );
  // AI Fırsat Skoru: Meslek/sektör augmentation potansiyeli + kullanıcının adaptasyon kaldıraç uyumu
  const aiOpportunityScore = Math.round(
    clamp(
      prof.aiOpportunityScore * 0.55 +
        sector.aiOpportunityBase * 0.25 +
        aiAdaptationScore * 0.2,
      25,
      98,
    ),
  );

  // =========================================================================
  // 4. REKABET GÜCÜ SKORU (0 - 100) — SINIF SEVİYESİNE GÖRE KALİBRE
  // =========================================================================
  const compAttributions: FactorAttribution[] = [];

  // 4a. Akademik temel (max ~22 puan)
  const academicComponent = (difficultyAdjustedGpaScore / 100) * 16 + uniTier.employerSignalBonus * 0.55 + yksBonus * 0.5;
  const academicDeltaVsMid = academicComponent - 13;
  compAttributions.push({
    id: 'comp_academic',
    label: 'Kalibre Akademik Profil (GPA × Bölüm Zorluğu × Üniversite)',
    category: 'Eğitim',
    delta: Number(academicDeltaVsMid.toFixed(1)),
    displayDelta: formatSigned(academicDeltaVsMid),
    explanation:
      normalizedGpa4 !== null
        ? `Normalize GPA ${normalizedGpa4.toFixed(2)}/4,00; ${dept.label} zorluk katsayısı (${dept.academicDifficulty.toFixed(2)}x) ve üniversite çan faktörüyle değerlendirildi.`
        : 'Not sistemi "Diğer" seçildiği için akademik bileşen bölüm tabanından nötr kalibre edildi.',
    sourceTag: 'YÖK / TÜİK',
  });

  // 4b. Dil yetkinliği (max ~15 puan)
  const engScoreMap: Record<LanguageLevel, number> = { yok: 0, a1_a2: 3, b1: 6.5, b2: 11, c1_c2: 14.5 };
  const secLangBonusMap: Record<LanguageLevel, number> = { yok: 0, a1_a2: 0.5, b1: 1.5, b2: 2.5, c1_c2: 3.5 };
  const langComponent = engScoreMap[profile.englishLevel] + secLangBonusMap[profile.secondLanguageLevel];
  const langDelta = langComponent - 8;
  compAttributions.push({
    id: 'comp_lang',
    label: 'Yabancı Dil Rekabetçiliği',
    category: 'Yetkinlik',
    delta: Number(langDelta.toFixed(1)),
    displayDelta: formatSigned(langDelta),
    explanation:
      LANG_RANK[profile.englishLevel] >= 3
        ? `İngilizce (${profile.englishLevel.toUpperCase().replace('_', '–')}) kurumsal ve uluslararası işveren eşiğini karşılıyor.`
        : 'B2 altı İngilizce seviyesi kurumsal staj ve çok uluslu işe alım havuzunun önemli bölümünü daraltıyor.',
    sourceTag: 'İŞKUR / OECD',
  });

  // 4c. Teknik, Programlama & Bilişsel Yetkinlikler (max ~22 puan)
  const progMap: Record<UserProfile['programmingLevel'], number> = {
    yok: 0,
    temel_syntax: 3,
    proje_gelistirme: 6.5,
    uretim_seviyesi: 9,
  };
  const isTechHeavySector =
    profile.targetSectorId === 'yazilim_ai' ||
    profile.targetSectorId === 'savunma_imalat_muh' ||
    profile.targetSectorId === 'finans_fintek';
  const progWeight = isTechHeavySector ? 1.0 : 0.55;
  const cognitiveAvg =
    (profile.technicalSkillLevel +
      profile.analyticalThinkingLevel +
      profile.communicationLevel +
      profile.problemSolvingLevel) /
    4;
  const techComponent = progMap[profile.programmingLevel] * progWeight + cognitiveAvg * 2.7;
  const techDelta = techComponent - 12.5;
  compAttributions.push({
    id: 'comp_tech',
    label: 'Teknik, Programlama ve Analitik Donanım',
    category: 'Yetkinlik',
    delta: Number(techDelta.toFixed(1)),
    displayDelta: formatSigned(techDelta),
    explanation: `Teknik/analitik/iletişim ortalamanız ${cognitiveAvg.toFixed(1)}/5; programlama düzeyi hedef sektör ağırlığıyla (${isTechHeavySector ? 'yüksek' : 'destekleyici'}) skorlandı.`,
    sourceTag: 'İŞKUR İPA 2025',
  });

  // 4d. Projeler, Portföy/GitHub, Sertifika ve Kulüp (sınıf seviyesine uyarlı)
  const projMap: Record<UserProfile['projectExperience'], number> = {
    yok: 0,
    ders_projesi: 3.5,
    kisisel_1_2: 7.5,
    uretim_veya_yarisma_3_plus: 11,
  };
  const portMap: Record<UserProfile['portfolioLevel'], number> = {
    yok: 0,
    baslangic: 2,
    aktif_guncel: 5,
    guclu_referansli: 7.5,
  };
  const certMap: Record<UserProfile['certificationDepth'], number> = {
    yok: 0,
    online_kurs: 1.5,
    sektorel_belge: 3.5,
    uluslararasi_sinav: 5.5,
  };
  const clubMap: Record<UserProfile['clubActivity'], number> = {
    yok: 0,
    uye: 1,
    aktif_ekip: 2.5,
    yonetim_liderlik: 4,
  };
  const portfolioEvidenceScore =
    projMap[profile.projectExperience] +
    portMap[profile.portfolioLevel] +
    certMap[profile.certificationDepth] +
    clubMap[profile.clubActivity];
  // 1. sınıftan 4. sınıf kadar proje/portföy beklenmez; beklenti tabanı sınıf katsayısıyla ölçeklenir
  const expectedPortfolioBaseline = 5 + stageMeta.expectedProjectWeight * 8;
  const portfolioDelta = (portfolioEvidenceScore - expectedPortfolioBaseline) * 0.85;
  compAttributions.push({
    id: 'comp_portfolio',
    label: 'Proje, Portföy/GitHub ve Topluluk Kanıtı',
    category: 'Deneyim',
    delta: Number(portfolioDelta.toFixed(1)),
    displayDelta: formatSigned(portfolioDelta),
    explanation:
      stageMeta.isStudent
        ? `${stageMeta.shortLabel} beklenti bandına göre proje, portföy ve topluluk çıktılarınız değerlendirildi.`
        : 'Somut proje, sertifika ve doğrulanabilir portföy kanıtları işveren elemesinde belirleyici ağırlık taşır.',
    sourceTag: 'LinkedIn 2025',
  });

  // 4e. Staj & İş Deneyimi — ÖĞRENCİ ADALET KURALI!
  // Hazırlık / 1. / 2. sınıfta staj olmaması ceza DEĞİL, erken staj büyük bonustur!
  const internRawMap: Record<UserProfile['internshipExperience'], number> = {
    yok: 0,
    kisa_donem_1: 6,
    uzun_donem_veya_2_plus: 11,
    calisma_deneyimi_var: 13,
  };
  const internRaw = internRawMap[profile.internshipExperience];
  const expectedInternBaseline = stageMeta.expectedInternshipWeight * 7.5;
  let internDelta = internRaw - expectedInternBaseline;
  if (stageMeta.isStudent && stageMeta.expectedInternshipWeight <= 0.35 && internRaw === 0) {
    // 1. ve 2. sınıfta staj yokluğunu cezalandırma (0 nötr tut)
    internDelta = 0;
  }
  if (!stageMeta.isStudent && profile.experienceYears >= 2) {
    internDelta += Math.min(7, profile.experienceYears * 1.1);
  }
  compAttributions.push({
    id: 'comp_intern',
    label: stageMeta.isStudent ? 'Staj Deneyimi (Sınıf Seviyesine Göre)' : 'Saha ve İş Deneyimi',
    category: 'Deneyim',
    delta: Number(internDelta.toFixed(1)),
    displayDelta: formatSigned(internDelta),
    explanation:
      stageMeta.isStudent && internRaw === 0 && stageMeta.expectedInternshipWeight <= 0.35
        ? `${stageMeta.shortLabel} düzeyinde henüz staj/iş deneyimi olmaması olumsuz bir kriter olarak cezalandırılmadı.`
        : stageMeta.isStudent && internRaw === 0
          ? `${stageMeta.shortLabel} seviyesinde mezuniyet yaklaştığı için staj eksikliği rakiplere göre dezavantaj oluşturuyor.`
          : 'Doğrulanmış staj / saha deneyimi işe alım dönüşümünü en hızlı artıran faktörlerden biridir.',
    sourceTag: 'İŞKUR / LinkedIn',
  });

  // 4f. AI Adaptasyon & Sektörel Talep Katkısı
  const aiCompDelta = (aiAdaptationScore - 45) * 0.24;
  compAttributions.push({
    id: 'comp_ai',
    label: 'Üretken Yapay Zekâ Adaptasyonu',
    category: 'AI Adaptasyon',
    delta: Number(aiCompDelta.toFixed(1)),
    displayDelta: formatSigned(aiCompDelta),
    explanation: `AI Adaptasyon skorunuz (${aiAdaptationScore}/100 — ${aiAdaptationTier}) aday havuzundaki üretkenlik konumunuzu doğrudan etkiler.`,
    sourceTag: 'WEF 2025 / OECD',
  });

  const demandCompDelta = ((sector.iskurDemandIndex + prof.iskurHardToFill) / 2 - 70) * 0.2;
  compAttributions.push({
    id: 'comp_demand',
    label: 'Hedef Sektör ve Meslek Talebi',
    category: 'Piyasa & Hedef',
    delta: Number(demandCompDelta.toFixed(1)),
    displayDelta: formatSigned(demandCompDelta),
    explanation: `${sector.shortName} İŞKUR talep endeksi (${sector.iskurDemandIndex}/100) ve mesleki temin güçlüğü (${prof.iskurHardToFill}/100).`,
    sourceTag: 'İŞKUR İPA 2025',
  });

  const competitivenessScore = Math.round(
    clamp(
      50 +
        academicDeltaVsMid +
        langDelta +
        techDelta +
        portfolioDelta +
        internDelta +
        aiCompDelta +
        demandCompDelta,
      14,
      97,
    ),
  );

  const competitivenessBand: StatisticalAnalysisOutput['competitivenessBand'] =
    competitivenessScore >= 78
      ? 'Üst Dilim'
      : competitivenessScore >= 62
        ? 'Güçlü'
        : competitivenessScore >= 45
          ? 'Orta'
          : 'Gelişim Gerekli';

  // =========================================================================
  // 5. İŞ BULMA OLASILIĞI: 6 AY & MEZUNİYET SONRASI (ÖĞRENCİLER İÇİN AYRI)
  // =========================================================================
  const placementAttributions: FactorAttribution[] = [];

  // Taban piyasa emilim gücü (TÜİK bölüm istihdam + hedef ülke OECD + İŞKUR talep)
  const baseAbsorption =
    dept.employmentRate * 0.34 +
    sector.iskurDemandIndex * 0.28 +
    (100 - destMarket.tertiaryUnemploymentRate * 2.8) * 0.2 +
    (profile.remoteOpenness === 'uzaktan_global'
      ? 92
      : profile.remoteOpenness === 'uzaktan_tr'
        ? Math.max(city.jobDensity, 84)
        : city.jobDensity) *
      0.18;

  // Bireysel rekabet sapması
  const compLift = (competitivenessScore - 55) * 0.62;
  placementAttributions.push({
    id: 'pl_comp',
    label: 'Bireysel Rekabet Gücü Sapması',
    category: 'Yetkinlik',
    delta: Number(compLift.toFixed(1)),
    displayDelta: formatSigned(compLift, '%'),
    explanation: `Rekabet gücü skorunuz (${competitivenessScore}/100) hedef piyasadaki temel yerleşme olasılığını yukarı/aşağı taşır.`,
    sourceTag: 'Çok Faktörlü Model',
  });

  // Yurt dışı hedefi: OECD düşük işsizlik avantajı vs. vize/dil sürtünmesi
  let abroadDelta = 0;
  const abroadFrictionApplied = profile.workGeography !== 'turkiye';
  if (abroadFrictionApplied) {
    const meetsEnglish = LANG_RANK[profile.englishLevel] >= LANG_RANK[destMarket.requiredEnglishMin];
    const hasSecondLang = LANG_RANK[profile.secondLanguageLevel] >= 2;
    const rawFriction = destMarket.visaLanguageFriction;
    const mitigatedFriction =
      rawFriction -
      (meetsEnglish ? 5 : -8) -
      (destMarket.localLanguageBonus && hasSecondLang ? 5 : 0) -
      (profile.remoteOpenness === 'uzaktan_global' && sector.remoteFriendlyScore >= 70 ? 4 : 0) -
      (profile.academicStage === 'yuksek_lisans' ? 4 : 0);

    // 'her_ikisi' seçilirse Türkiye B planı sürtünmeyi yarı yarıya yumuşatır
    const effectiveFriction =
      profile.workGeography === 'her_ikisi' ? Math.max(0, mitigatedFriction * 0.35) : Math.max(2, mitigatedFriction);

    abroadDelta = -effectiveFriction;
    placementAttributions.push({
      id: 'pl_abroad',
      label: `${destMarket.label} Hedefi (Vize, Dil ve Denklik Sürtünmesi)`,
      category: 'Piyasa & Hedef',
      delta: Number(abroadDelta.toFixed(1)),
      displayDelta: formatSigned(abroadDelta, '%'),
      explanation: `${destMarket.label} yükseköğretim işsizliği %${destMarket.tertiaryUnemploymentRate} ile düşük olsa da Türk adaylar için vize sponsorluğu ve ${destMarket.requiredEnglishMin.toUpperCase()} dil eşiği geçiş sürtünmesi yaratır.`,
      sourceTag: 'OECD 2024–25',
    });
  } else {
    const cityDelta = (city.jobDensity - 70) * 0.14;
    if (Math.abs(cityDelta) >= 1.5) {
      placementAttributions.push({
        id: 'pl_city',
        label: `${city.name} Yerel Piyasa Yoğunluğu`,
        category: 'Piyasa & Hedef',
        delta: Number(cityDelta.toFixed(1)),
        displayDelta: formatSigned(cityDelta, '%'),
        explanation: `${city.name} açık iş yoğunluğu (${city.jobDensity}/100) ve TÜİK işsizlik oranı (%${city.unemploymentRate}).`,
        sourceTag: city.exactTuik ? 'TÜİK İl Verisi' : 'TÜİK İBBS-2',
      });
    }
  }

  // Eğitim durumu & mezuniyet yakınlığı
  let educationStatusDelta = 0;
  if (profile.educationStatus === 'donduruldu_veya_terk') {
    educationStatusDelta = -10;
    placementAttributions.push({
      id: 'pl_edu_pause',
      label: 'Eğitim Sürekliliği Kesintisi',
      category: 'Eğitim',
      delta: educationStatusDelta,
      displayDelta: formatSigned(educationStatusDelta, '%'),
      explanation: 'Diplomanın henüz tamamlanmamış/dondurulmuş olması kurumsal filtrelerde sürtünme yaratabilir; güçlü portföy ile dengelenebilir.',
      sourceTag: 'YÖK / İŞKUR',
    });
  }

  // Aktif başvuru hunisi sinyali (özellikle 4. sınıf, yeni mezun ve çalışanlar için)
  let funnelDelta = 0;
  if (profile.applicationsLast3Months >= 8) {
    const conv = (profile.interviewsLast3Months / profile.applicationsLast3Months) * 100;
    if (conv < 6) funnelDelta = -11;
    else if (conv >= 18) funnelDelta = 8;
    else if (conv >= 10) funnelDelta = 3;

    placementAttributions.push({
      id: 'pl_funnel',
      label: 'Son 3 Ay Başvuru → Mülakat Sinyali',
      category: 'Deneyim',
      delta: funnelDelta,
      displayDelta: formatSigned(funnelDelta, '%'),
      explanation: `${profile.applicationsLast3Months} başvurudan ${profile.interviewsLast3Months} mülakat (%${conv.toFixed(1)} dönüşüm) canlı piyasa tepkisini yansıtır.`,
      sourceTag: 'Canlı Başvuru Verisi',
    });
  }

  // AI otomasyon kırılganlığına karşı kişisel AI adaptasyon dengesi
  const aiPlacementBalance = (aiAdaptationScore - aiAutomationRiskPercent) * 0.16;
  placementAttributions.push({
    id: 'pl_ai_net',
    label: 'AI Otomasyon Baskısı vs. Kişisel Adaptasyon',
    category: 'AI Adaptasyon',
    delta: Number(aiPlacementBalance.toFixed(1)),
    displayDelta: formatSigned(aiPlacementBalance, '%'),
    explanation: `Görev otomasyon riski (%${aiAutomationRiskPercent}) ile kişisel AI adaptasyonunuz (${aiAdaptationScore}/100) arasındaki net denge.`,
    sourceTag: 'ILO / OECD',
  });

  // Mezuniyet sonrası temel olasılık (tüm öğrenciler için anlamlı hedef metrik)
  const rawGraduationPlacement =
    baseAbsorption * 0.85 + compLift + abroadDelta + educationStatusDelta + funnelDelta + aiPlacementBalance;

  // Öğrenciyse: 6 aylık iş bulma olasılığı (staj/yarı zamanlı/erken iş) sınıf seviyesine göre ayrışır!
  let jobPlacement6MonthPercent: number;
  let postGraduationPlacementPercent: number | null = null;

  if (stageMeta.isStudent) {
    // 4. sınıf veya yüksek lisans: 6 ay içinde tam zamanlı işe geçiş mümkün
    // Hazırlık / 1. / 2. sınıf: 6 ayda tam zamanlı iş olasılığı sınıf kısıtı nedeniyle doğal olarak daha sınırlı
    const stage6MonthFactor: Record<UserProfile['academicStage'], number> = {
      hazirlik: 0.42,
      sinif_1: 0.52,
      sinif_2: 0.66,
      sinif_3: 0.82,
      sinif_4: 0.96,
      yuksek_lisans: 0.98,
      yeni_mezun: 1.0,
      calisan: 1.0,
    };
    const stagePenalty = (1 - stage6MonthFactor[profile.academicStage]) * 38;
    jobPlacement6MonthPercent = Math.round(clamp(rawGraduationPlacement - stagePenalty, 12, 92));

    // Mezuniyet sonrası olasılık: kalan dönem sayısında doğal gelişim payı + mevcut profil trendi
    const runwayBonus = stageMeta.expectedMonthsToGrad >= 24 ? 5 : stageMeta.expectedMonthsToGrad >= 12 ? 3 : 0;
    postGraduationPlacementPercent = Math.round(clamp(rawGraduationPlacement + runwayBonus, 18, 95));

    placementAttributions.push({
      id: 'pl_stage_window',
      label: `Sınıf Kısıtı (${stageMeta.shortLabel} → 6 Aylık Pencere)`,
      category: 'Eğitim',
      delta: Number((-stagePenalty).toFixed(1)),
      displayDelta: formatSigned(-stagePenalty, '%'),
      explanation: `Aktif ${stageMeta.shortLabel} öğrencisi olarak 6 aylık pencerede tam zamanlı işe giriş doğal olarak sınırlıdır; mezuniyet sonrası olasılığınız ayrı olarak %${postGraduationPlacementPercent} hesaplandı.`,
      sourceTag: 'Akademik Takvim',
    });
  } else {
    // Yeni mezun / çalışan
    const employedBonus = profile.isCurrentlyEmployed ? 6 : -4;
    jobPlacement6MonthPercent = Math.round(clamp(rawGraduationPlacement + employedBonus, 14, 94));
  }

  // =========================================================================
  // 6. MESLEKİ GELECEK SKORU (0 - 100, 5–10 YIL)
  // =========================================================================
  const aiResilience5_10Y = Math.round(
    clamp(
      (100 - aiAutomationRiskPercent) * 0.55 +
        aiOpportunityScore * 0.3 +
        aiAdaptationScore * 0.15,
      18,
      96,
    ),
  );

  const futureSubscores: FutureOutlookSubscores = {
    employmentPotential: Math.round(
      clamp(sector.employmentPotential5_10Y * 0.65 + prof.iskurHardToFill * 0.35, 25, 97),
    ),
    salaryGrowthPotential: Math.round(
      clamp(
        sector.salaryGrowth5_10Y * 0.8 +
          (profile.workGeography !== 'turkiye' || profile.remoteOpenness === 'uzaktan_global' ? 8 : 0),
        25,
        98,
      ),
    ),
    aiResilience: aiResilience5_10Y,
    sectorGrowth: sector.sectorGrowth5_10Y,
    newRoleCreationPotential: sector.newRoleCreation5_10Y,
  };

  const careerFutureScore = Math.round(
    clamp(
      futureSubscores.employmentPotential * 0.24 +
        futureSubscores.salaryGrowthPotential * 0.18 +
        futureSubscores.aiResilience * 0.24 +
        futureSubscores.sectorGrowth * 0.18 +
        futureSubscores.newRoleCreationPotential * 0.16,
      18,
      97,
    ),
  );

  const careerFutureBand: StatisticalAnalysisOutput['careerFutureBand'] =
    careerFutureScore >= 78
      ? 'Yüksek Dayanıklılık'
      : careerFutureScore >= 64
        ? 'Dönüşerek Büyüyen'
        : careerFutureScore >= 48
          ? 'Orta Riskli'
          : 'Yapısal Baskı';

  const futureAttributions: FactorAttribution[] = [
    {
      id: 'fut_emp',
      label: '5–10 Yıllık İstihdam Potansiyeli',
      category: 'Piyasa & Hedef',
      delta: futureSubscores.employmentPotential - 65,
      displayDelta: `${futureSubscores.employmentPotential}/100`,
      explanation: `${sector.shortName} sektörünün orta-uzun vadeli iş gücü emilim kapasitesi ve işveren talep sürekliliği.`,
      sourceTag: 'WEF 2025 / İŞKUR',
    },
    {
      id: 'fut_sal',
      label: 'Maaş Gelişim Potansiyeli',
      category: 'Piyasa & Hedef',
      delta: futureSubscores.salaryGrowthPotential - 65,
      displayDelta: `${futureSubscores.salaryGrowthPotential}/100`,
      explanation: 'Kıdem ve uzmanlaşma arttıkça reel gelir büyümesi ve global ücret yakınsama potansiyeli.',
      sourceTag: 'OECD / Piyasa Verisi',
    },
    {
      id: 'fut_ai',
      label: 'AI Karşısında Yapısal Dayanıklılık',
      category: 'AI Adaptasyon',
      delta: futureSubscores.aiResilience - 65,
      displayDelta: `${futureSubscores.aiResilience}/100`,
      explanation: `Otomasyon riski (%${aiAutomationRiskPercent}) ile AI fırsat skoru (${aiOpportunityScore}/100) ve kişisel adaptasyonunuzun bileşik dengesi.`,
      sourceTag: 'ILO WP 140 / OECD',
    },
    {
      id: 'fut_new',
      label: 'Yeni İş Alanı Oluşturma İhtimali',
      category: 'Piyasa & Hedef',
      delta: futureSubscores.newRoleCreationPotential - 65,
      displayDelta: `${futureSubscores.newRoleCreationPotential}/100`,
      explanation: 'WEF 2025 projeksiyonlarına göre sektörün hibrit ve yeni uzmanlık rolleri üretme hızı.',
      sourceTag: 'WEF Future of Jobs 2025',
    },
  ];

  // =========================================================================
  // 7. KARŞILAŞTIRMA SİSTEMİ (4 KOHORT — TAHMİNİ / SINIRLI VERİ ŞEFFAFLIĞIYLA)
  // =========================================================================
  const effectiveUserPlacementForCompare = postGraduationPlacementPercent ?? jobPlacement6MonthPercent;

  const estimatePercentile = (userVal: number, peerVal: number): number => {
    // Normal dağılım yaklaşık CDF (std ~15)
    const z = (userVal - peerVal) / 15;
    const pct = Math.round(100 / (1 + Math.exp(-1.7 * z)));
    return clamp(pct, 5, 96);
  };

  const peerComparisons: PeerComparisonGroup[] = [
    {
      id: 'department',
      label: 'Aynı Bölümdeki Öğrenciler',
      description: dept.label,
      dataSufficiency: dept.exactTuikMatched ? 'Tahmini Referans' : 'Sınırlı Veri',
      basisNote: dept.exactTuikMatched
        ? `TÜİK/YÖK 2025 bölüm istihdam (%${dept.employmentRate}) ve bölüm GPA normu (${dept.typicalGpa4.toFixed(2)}) üzerinden türetilmiş referans kohort.`
        : 'Bölüm katalogda "Diğer" seçildiği için temsil edici bölüm kohortu sınırlıdır; yüzdelik dilim üretilmedi.',
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: dept.peerCompetitivenessBase,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: dept.peerAiAdaptationBase,
      userPlacement: effectiveUserPlacementForCompare,
      peerPlacement: Math.round(dept.employmentRate * 0.88),
      percentileEstimate: dept.exactTuikMatched
        ? estimatePercentile(competitivenessScore, dept.peerCompetitivenessBase)
        : null,
    },
    {
      id: 'class_year',
      label: 'Aynı Sınıftaki Öğrenciler',
      description: stageMeta.label,
      dataSufficiency: 'Tahmini Referans',
      basisNote: `${stageMeta.shortLabel} seviyesindeki tipik staj, proje ve AI kullanım normlarından türetilmiş tahmini referans.`,
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: stageMeta.peerCompetitivenessBase,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: stageMeta.peerAiAdaptationBase,
      userPlacement: jobPlacement6MonthPercent,
      peerPlacement: Math.round(stageMeta.peerCompetitivenessBase * 0.85),
      percentileEstimate: estimatePercentile(competitivenessScore, stageMeta.peerCompetitivenessBase),
    },
    {
      id: 'sector',
      label: 'Aynı Sektöre Yönelen Adaylar',
      description: sector.shortName,
      dataSufficiency: prof.mapped ? 'Tahmini Referans' : 'Sınırlı Veri',
      basisNote: prof.mapped
        ? `İŞKUR talep endeksi (${sector.iskurDemandIndex}/100) ve LinkedIn erken kariyer beceri yoğunluğuna göre tahmini aday havuzu.`
        : 'Hedef meslek "Diğer" seçildiği için sektörel aday havuzu karşılaştırması sınırlı doğruluktadır.',
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: sector.peerCompetitivenessBase,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: sector.peerAiAdaptationBase,
      userPlacement: effectiveUserPlacementForCompare,
      peerPlacement: Math.round(sector.iskurDemandIndex * 0.8),
      percentileEstimate: prof.mapped
        ? estimatePercentile(competitivenessScore, sector.peerCompetitivenessBase)
        : null,
    },
    {
      id: 'general_student',
      label: 'Genel Üniversite Öğrencisi Profili',
      description: 'Türkiye Yükseköğretim Geneli',
      dataSufficiency: 'Tahmini Referans',
      basisNote: `TÜİK 2025 lisans istihdam ortalaması (%${DATASET_META.trBachelorEmploymentRate}) ve genel öğrenci yetkinlik medyanı baz alınmıştır.`,
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: 52,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: 44,
      userPlacement: effectiveUserPlacementForCompare,
      peerPlacement: 64,
      percentileEstimate: estimatePercentile(competitivenessScore, 52),
    },
  ];

  // =========================================================================
  // 8. VERİ GÜVENİLİRLİĞİ & BELİRSİZLİK BANDI (± MARJ)
  // =========================================================================
  let confidenceScore = 86;
  const coverageNotes: string[] = [];
  const limitations: string[] = [];

  if (dept.exactTuikMatched) {
    coverageNotes.push(`TÜİK/YÖK 2025 bölüm istihdam oranı (%${dept.employmentRate}) ve akademik zorluk katsayısı (${dept.academicDifficulty.toFixed(2)}x) eşleşti.`);
  } else {
    confidenceScore -= 14;
    limitations.push('Bölüm "Diğer" seçildiği için genel lisans ortalaması (%73,9) uygulandı.');
  }

  if (prof.mapped) {
    coverageNotes.push(`ILO WP 140 & OECD AI görev katsayıları "${prof.label}" için birebir eşleşti.`);
  } else {
    confidenceScore -= 14;
    limitations.push('Hedef meslek katalogda "Diğer" olduğu için sektör ortalaması AI katsayıları kullanıldı.');
  }

  if (normalizedGpa4 !== null) {
    coverageNotes.push(`GPA (${profile.gpaValue} / ${profile.gpaScale}'lük sistem) 4,00 ölçeğine normalize edildi (${normalizedGpa4.toFixed(2)}).`);
  } else {
    confidenceScore -= 10;
    limitations.push('Not ortalaması "Diğer" ölçekte veya boş olduğu için akademik başarı nötr kabul edildi.');
  }

  if (abroadFrictionApplied) {
    coverageNotes.push(`${destMarket.label} için OECD Education at a Glance yükseköğretim işsizlik oranı (%${destMarket.tertiaryUnemploymentRate}) dahil edildi.`);
    confidenceScore -= 5;
    limitations.push('Yurt dışı vize/sponsorluk koşulları dönemlik göç politikalarına bağlı olduğundan ek belirsizlik payı içerir.');
  } else if (!city.exactTuik) {
    confidenceScore -= 4;
    limitations.push(`${city.name} için TÜİK İBBS-2 bölgesel işsizlik referansı kullanıldı.`);
  }

  if (profile.universityName.trim().length === 0) {
    confidenceScore -= 4;
    limitations.push('Üniversite adı girilmediği için seçilen üniversite grubu üzerinden genel katsayı kullanıldı.');
  }

  limitations.push('Grup karşılaştırmaları (aynı bölüm/sınıf/sektör) resmi makro dağılımlardan türetilen tahmini benchmark değerleridir; canlı mikro anket veri tabanı değildir.');

  confidenceScore = clamp(confidenceScore, 44, 92);
  const confidenceLevel: ConfidenceMetadata['level'] =
    confidenceScore >= 76 ? 'Yüksek' : confidenceScore >= 60 ? 'Orta' : 'Sınırlı';
  const marginOfError = confidenceScore >= 78 ? 5 : confidenceScore >= 62 ? 8 : 12;

  const overallConfidence: ConfidenceMetadata = {
    score: confidenceScore,
    level: confidenceLevel,
    marginOfError,
    isSufficientForExactEstimate: confidenceScore >= 62,
    dataDate: DATASET_META.updatedAt,
    coverageNotes,
    limitations,
  };

  return {
    generatedAt: new Date().toISOString(),
    isStudent: stageMeta.isStudent,
    normalizedGpa4,
    difficultyAdjustedGpaScore,

    jobPlacement6MonthPercent,
    postGraduationPlacementPercent,
    placementConfidence: overallConfidence,

    aiAutomationRiskPercent,
    aiTransformationRiskPercent,
    aiOpportunityScore,
    aiAdaptationScore,
    aiAdaptationTier,

    competitivenessScore,
    competitivenessBand,

    careerFutureScore,
    careerFutureBand,
    futureSubscores,

    macroContext: {
      targetMarketLabel: destMarket.label,
      targetMarketUnemploymentPercent: destMarket.tertiaryUnemploymentRate,
      departmentEmploymentRate: dept.employmentRate,
      departmentFirstJobMonths: dept.firstJobMonths,
      sectorDemandIndex: sector.iskurDemandIndex,
      abroadFrictionApplied,
    },

    attributions: {
      placement: placementAttributions.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)),
      competitiveness: compAttributions.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)),
      aiAdaptation: aiAttributions,
      careerFuture: futureAttributions,
    },

    peerComparisons,
    overallConfidence,
  };
}
