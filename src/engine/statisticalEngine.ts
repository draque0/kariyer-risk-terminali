import { resolveDepartmentEntry } from '../data/catalogs/departments';
import { resolveDynamicQuestions, STAGE_ORDER } from '../data/catalogs/domainQuestions';
import { resolveProfessionEntry } from '../data/catalogs/professions';
import { getSectorEntry } from '../data/catalogs/sectors';
import {
  ACADEMIC_STAGE_META,
  COMPANY_PREFERENCE_CATALOG,
  CURRENT_ANALYSIS_YEAR,
  DATASET_META,
  DESTINATION_MARKETS,
  getCityRef,
  getUniversityTierRef,
  inferUniversityTier,
} from '../data/trLaborMarketData';
import type {
  ConfidenceMetadata,
  FactorAttribution,
  LanguageLevel,
  PeerComparisonGroup,
  ScenarioProjection,
  StatisticalAnalysisOutput,
  UserProfile,
} from '../types/assessment';
import { parseGpaInput, parseOptionalNumberInput } from './gpaParser';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtSigned(val: number, unit = 'puan'): string {
  const r = Math.round(val);
  if (r > 0) return `+${r} ${unit}`;
  if (r < 0) return `${r} ${unit}`;
  return `0 ${unit}`;
}

const LANG_RANK: Record<LanguageLevel, number> = {
  yok: 0,
  a1_a2: 1,
  b1: 2,
  b2: 3,
  c1_c2: 4,
};

/**
 * Survival Analysis (Exponential Hazard Model):
 * Medyan iş arama süresi M için aylık işe yerleşme hızı lambda = ln(2) / M.
 * 6 ay içinde işe girme olasılığı: P(T <= 6) = 1 - exp(-6 * lambda).
 */
function survivalProbWithinMonths(medianMonths: number, horizonMonths: number): number {
  const safeMedian = clamp(medianMonths, 0.8, 42);
  const lambda = Math.LN2 / safeMedian;
  return 1 - Math.exp(-lambda * horizonMonths);
}

export function runStatisticalAnalysis(profile: UserProfile): StatisticalAnalysisOutput {
  const stageMeta = ACADEMIC_STAGE_META[profile.academicStage];
  const stageOrder = STAGE_ORDER[profile.academicStage];
  const yearsToGrad = stageMeta.yearsToGraduation;
  const estimatedGraduationYear = CURRENT_ANALYSIS_YEAR + yearsToGrad;

  const resolvedDept = resolveDepartmentEntry(profile.departmentId, profile.customDepartmentName);
  const dept = resolvedDept.entry;
  const resolvedProf = resolveProfessionEntry(profile.targetProfessionId, profile.customProfessionName);
  const prof = resolvedProf.entry;

  const selectedSectorIds =
    profile.targetSectorIds.length > 0 ? profile.targetSectorIds : [prof.defaultSectorId];
  const primarySector = getSectorEntry(selectedSectorIds[0]);
  const allSelectedSectors = selectedSectorIds.map((id) => getSectorEntry(id));

  // Önceliklendirilmiş çoklu sektör bileşimi (#1 %55, #2 %30, #3+ %15)
  const sectorBlendDemand =
    allSelectedSectors.length === 1
      ? primarySector.iskurDemandIndex
      : Math.round(
          primarySector.iskurDemandIndex * 0.55 +
            (allSelectedSectors[1]?.iskurDemandIndex ?? primarySector.iskurDemandIndex) * 0.3 +
            (allSelectedSectors[2]?.iskurDemandIndex ?? primarySector.iskurDemandIndex) * 0.15,
        );

  const sectorBlendGrowth =
    allSelectedSectors.length === 1
      ? primarySector.annualEmploymentGrowthRate
      : primarySector.annualEmploymentGrowthRate * 0.55 +
        (allSelectedSectors[1]?.annualEmploymentGrowthRate ?? primarySector.annualEmploymentGrowthRate) * 0.3 +
        (allSelectedSectors[2]?.annualEmploymentGrowthRate ?? primarySector.annualEmploymentGrowthRate) * 0.15;

  const effectiveUniTierId = inferUniversityTier(profile.universityName, profile.universityTierId);
  const uniTier = getUniversityTierRef(effectiveUniTierId);
  const city = getCityRef(profile.city);

  const effectiveCountryId =
    profile.workGeography === 'turkiye' ? 'tr' : profile.targetCountryId;
  const destMarket = DESTINATION_MARKETS[effectiveCountryId];

  // =========================================================================
  // 1. GPA AYRIŞTIRMA & ZORLUK KALİBRASYONU (Bug #13: boş != 0)
  // =========================================================================
  const gpaParsed = parseGpaInput(profile.gpaRaw, profile.gpaScale);
  let difficultyAdjustedGpaScore = 54; // Eksikse nötr taban

  if (!gpaParsed.isEmpty && gpaParsed.isValid && gpaParsed.normalized4 !== null) {
    const effectiveNorm = dept.typicalGpa4 / uniTier.gradingStrictnessFactor;
    const relDelta = gpaParsed.normalized4 - effectiveNorm;
    // Kural 1: Yalnızca GPA tek başına olağanüstü iş bulma garantisi vermez, makul tavan uygulanır
    difficultyAdjustedGpaScore = Math.round(
      clamp(58 + relDelta * 26 + (dept.academicDifficulty - 1.0) * 16, 12, 92),
    );
  }

  const yksRank = parseOptionalNumberInput(profile.yksRankRaw);
  const yksBonus =
    yksRank !== null && yksRank > 0
      ? yksRank <= 5000
        ? 5
        : yksRank <= 25000
          ? 3
          : yksRank <= 75000
            ? 1.5
            : 0
      : 0;

  // =========================================================================
  // 2. DİNAMİK ALAN YETKİNLİĞİ SKORU (Bölüm + Hedef Meslek + Sınıf)
  // =========================================================================
  const dynamicQ = resolveDynamicQuestions(dept.domainPoolId, prof.domainPoolId, profile.academicStage);
  const domainAttributions: FactorAttribution[] = [];

  let weightedDomainSum = 0;
  let totalDomainWeight = 0;
  let answeredDomainCount = 0;

  for (const q of dynamicQ.questions) {
    const rawAns = profile.domainAnswers[q.id];
    const hasAnswer = typeof rawAns === 'number' && Number.isFinite(rawAns);
    // Cevaplanmadıysa sınıf seviyesine uygun muhafazakâr varsayılan (şişirme yok!)
    const score = hasAnswer ? clamp(rawAns, 0, 100) : stageOrder <= 1 ? 42 : 35;
    if (hasAnswer) answeredDomainCount++;

    weightedDomainSum += score * q.weight;
    totalDomainWeight += q.weight;

    domainAttributions.push({
      id: `dom_${q.id}`,
      label: q.label.length > 68 ? `${q.label.slice(0, 65)}...` : q.label,
      category: 'Alan Yetkinliği',
      delta: Number(((score - 55) * 0.25).toFixed(1)),
      displayDelta: `${Math.round(score)}/100`,
      explanation: hasAnswer
        ? 'Bölüm/meslek özelinde verdiğiniz yanıttan doğrudan ağırlıklandırıldı.'
        : 'Bu dinamik soru henüz yanıtlanmadığı için muhafazakâr taban değer kullanıldı.',
      sourceTag: 'Dinamik Alan Havuzu',
    });
  }

  const domainReadinessScore =
    totalDomainWeight > 0 ? Math.round(clamp(weightedDomainSum / totalDomainWeight, 12, 98)) : 50;

  // Bölüm-Meslek geçiş uyumu (ör. Endüstri Müh. -> Quant Analyst)
  const isNaturalMajorFit = prof.preferredDomainPools.includes(dept.domainPoolId);
  const crossFieldGapPenalty = isNaturalMajorFit ? 0 : -8;

  // =========================================================================
  // 3. GERÇEK YAPAY ZEKÂ ADAPTASYON KAPASİTESİ & 3'LÜ AI ETKİ GÖSTERGESİ
  // Kural 3: Sık AI kullanımı tek başına yüksek yetkinlik değildir!
  // =========================================================================
  const aiAttributions: FactorAttribution[] = [];

  const freqPts: Record<UserProfile['aiFrequency'], number> = { hic: 0, ayda_birkac: 3, haftada_birkac: 6, her_gun: 9 };
  const purposePts: Record<UserProfile['aiPurpose'], number> = { kullanmiyorum: 0, sadece_bilgi_ozet: 9, karma_taslak: 19, aktif_is_uretimi: 30 };
  const autoPts: Record<UserProfile['aiAutomationSkill'], number> = { hayir: 0, hazir_araclar: 8, no_code_api: 16, ozel_sistem_kodlama: 23 };
  const domAiPts: Record<UserProfile['aiDomainApplication'], number> = { hayir: 0, deneme_asamasinda: 6, duzenli_uyguluyorum: 13, is_akisi_tasarliyorum: 18 };
  const projAiPts: Record<UserProfile['aiProjectBuilt'], number> = { hayir: 0, kucuk_deneme: 5, tamamlanmis_1_proje: 10, coklu_veya_canli_proje: 14 };
  const learnPts: Record<UserProfile['aiLearningHoursWeekly'], number> = { '0': 0, '1_2': 2, '3_5': 4, '6_plus': 6 };

  const pFreq = freqPts[profile.aiFrequency];
  const pPurp = purposePts[profile.aiPurpose];
  const pAuto = autoPts[profile.aiAutomationSkill];
  const pDomAi = domAiPts[profile.aiDomainApplication];
  const pProjAi = projAiPts[profile.aiProjectBuilt];
  const pLearn = learnPts[profile.aiLearningHoursWeekly];

  let rawAiAdaptation = pFreq + pPurp + pAuto + pDomAi + pProjAi + pLearn;

  const isPurePassiveAi =
    profile.aiPurpose === 'sadece_bilgi_ozet' &&
    profile.aiAutomationSkill === 'hayir' &&
    profile.aiProjectBuilt === 'hayir';

  if (isPurePassiveAi) {
    rawAiAdaptation = Math.min(rawAiAdaptation, 32);
  }

  // Senaryo 10 kuralı: Teknik/alan yetkinliği çok düşükken yüksek AI kullanımı tek başına "Üretken Öncü" yanılsaması yaratmasın!
  const technicalFloor = (profile.technicalSkillLevel * 20 + domainReadinessScore) / 2;
  if (technicalFloor < 42 && rawAiAdaptation > 68) {
    rawAiAdaptation = Math.round(rawAiAdaptation * 0.82);
  }

  const aiAdaptationScore = Math.round(clamp(rawAiAdaptation, 0, 100));
  const aiAdaptationTier: StatisticalAnalysisOutput['aiAdaptationTier'] =
    aiAdaptationScore >= 76
      ? 'Üretken Öncü'
      : aiAdaptationScore >= 52
        ? 'Uygulayıcı'
        : isPurePassiveAi && profile.aiFrequency !== 'hic'
          ? 'Pasif Kullanıcı'
          : aiAdaptationScore >= 18
            ? 'Pasif Kullanıcı'
            : 'Başlangıç';

  aiAttributions.push(
    {
      id: 'ai_purpose',
      label: 'Kullanım Derinliği (Bilgi Tüketimi vs. Üretim)',
      category: 'AI Adaptasyon',
      delta: pPurp - 15,
      displayDelta: `${pPurp}/30`,
      explanation: isPurePassiveAi
        ? 'Yalnızca bilgi alma/özet düzeyinde kullanım üretken kapasite oluşturmadığı için tavan puanla (<=32) sınırlandı.'
        : 'AI araçlarını doğrudan iş/çıktı üretimi için kullanma yoğunluğu.',
      sourceTag: 'AI Adaptasyon Çerçevesi',
    },
    {
      id: 'ai_auto',
      label: 'AI Otomasyon & İş Akışı Kurma',
      category: 'AI Adaptasyon',
      delta: pAuto - 10,
      displayDelta: `${pAuto}/23`,
      explanation: `Mesleğe özgü çerçeve: ${prof.aiDomainFrame}`,
      sourceTag: 'WEF 2025',
    },
    {
      id: 'ai_domain_app',
      label: 'Kendi Alanında Uygulama + AI Proje Kanıtı',
      category: 'AI Adaptasyon',
      delta: pDomAi + pProjAi - 14,
      displayDelta: `${pDomAi + pProjAi}/32`,
      explanation: 'Alan içi uygulamalı AI deneyimi ve doğrulanabilir proje çıktısı.',
      sourceTag: 'ILO WP 140 / LinkedIn',
    },
  );

  // 3 ayrı AI etki göstergesi
  const aiAutomationRiskPercent = Math.round(
    clamp(prof.automationRisk * 0.75 + primarySector.aiDisruptionPace * 0.25, 10, 86),
  );
  const aiTransformationRiskPercent = Math.round(
    clamp(prof.transformationRisk * 0.72 + primarySector.aiDisruptionPace * 0.28, 28, 96),
  );
  const aiOpportunityScore = Math.round(
    clamp(prof.aiOpportunityScore * 0.6 + primarySector.newRoleCreationScore * 0.2 + aiAdaptationScore * 0.2, 24, 98),
  );

  // =========================================================================
  // 4. REKABET GÜCÜ SKORU (0 - 100) — GERÇEKÇİ & SINIF-DUYARLI
  // =========================================================================
  const compAttributions: FactorAttribution[] = [];

  // Akademik katkı (Kural 1 & 2: GPA + Prestij kontrollü ağırlık taşır, tek başına uçurmaz!)
  const academicPoints = (difficultyAdjustedGpaScore / 100) * 12 + uniTier.employerSignalBonus * 0.65 + yksBonus * 0.4;
  const academicDelta = academicPoints - 10;
  compAttributions.push({
    id: 'comp_acad',
    label: 'Akademik Profil (GPA × Bölüm Zorluğu × Üniversite)',
    category: 'Eğitim',
    delta: Number(academicDelta.toFixed(1)),
    displayDelta: fmtSigned(academicDelta),
    explanation: gpaParsed.isEmpty
      ? 'Not ortalaması boş bırakıldığı için nötr taban uygulandı (sıfır kabul edilmedi).'
      : `Normalize GPA ${gpaParsed.normalized4?.toFixed(2)}/4,00 (${dept.academicDifficulty.toFixed(2)}x bölüm zorluğu). Prestij veya GPA tek başına iş garantisi vermez.`,
    sourceTag: 'YÖK / TÜİK',
  });

  // Dinamik alan yetkinliği katkısı (en güçlü ayırt edici!)
  const domainDelta = (domainReadinessScore - 52) * 0.34 + crossFieldGapPenalty * 0.4;
  compAttributions.push({
    id: 'comp_domain',
    label: `Alan Yetkinliği (${prof.name})`,
    category: 'Alan Yetkinliği',
    delta: Number(domainDelta.toFixed(1)),
    displayDelta: fmtSigned(domainDelta),
    explanation: isNaturalMajorFit
      ? `${dept.name} bölümünün ${prof.name} rolüyle alan uyumu güçlü; dinamik alan skorunuz ${domainReadinessScore}/100.`
      : `${dept.name} bölümünden ${prof.name} hedefine çapraz geçiş yapıyorsunuz; köprü teknik yetkinlikleri kritik ağırlık taşıyor.`,
    sourceTag: 'Dinamik Alan Modeli',
  });

  // Genel teknik, dijital, analitik, iletişim
  const genSkillAvg =
    (profile.technicalSkillLevel * 1.3 +
      profile.digitalSkillLevel * 0.9 +
      profile.analyticalThinkingLevel * 1.1 +
      profile.communicationLevel * 0.8 +
      profile.problemSolvingLevel * 1.1) /
    5.2;
  const genSkillDelta = (genSkillAvg - 3.1) * 5.8;
  compAttributions.push({
    id: 'comp_gen_skills',
    label: 'Teknik, Dijital ve Analitik Yetkinlikler',
    category: 'Genel Yetkinlik',
    delta: Number(genSkillDelta.toFixed(1)),
    displayDelta: fmtSigned(genSkillDelta),
    explanation: `Ağırlıklı genel yetkinlik ortalamanız ${genSkillAvg.toFixed(1)}/5,0.`,
    sourceTag: 'İŞKUR Beceri Profili',
  });

  // Yabancı dil
  const engPts: Record<LanguageLevel, number> = { yok: 0, a1_a2: 2.5, b1: 6, b2: 10.5, c1_c2: 14 };
  const secPts: Record<LanguageLevel, number> = { yok: 0, a1_a2: 0.5, b1: 1.5, b2: 2.5, c1_c2: 3 };
  const langDelta = engPts[profile.englishLevel] + secPts[profile.secondLanguageLevel] - 7.5;
  compAttributions.push({
    id: 'comp_lang',
    label: 'Yabancı Dil Yeterliliği',
    category: 'Genel Yetkinlik',
    delta: Number(langDelta.toFixed(1)),
    displayDelta: fmtSigned(langDelta),
    explanation: `İngilizce (${profile.englishLevel.toUpperCase().replace('_', '–')}) seçici kurumsal ve uluslararası rollerde doğrudan eleme kriteridir.`,
    sourceTag: 'İŞKUR / OECD',
  });

  // Staj & Deneyim (Kural 4: 1. sınıf & hazırlık staj yokluğundan ASLA cezalandırılmaz!)
  const internPts: Record<UserProfile['internshipExperience'], number> = {
    yok: 0,
    kisa_donem_1: 5.5,
    uzun_donem_veya_2_plus: 10.5,
    calisma_deneyimi_var: 12.5,
  };
  const internRaw = internPts[profile.internshipExperience];
  let internDelta = internRaw - stageMeta.expectedInternshipWeight * 7.5;
  if (stageMeta.expectedInternshipWeight === 0 && internRaw === 0) {
    internDelta = 0; // 1. sınıf & Hazırlık sıfır ceza!
  }
  if (!stageMeta.isStudent && profile.experienceYears >= 1) {
    internDelta += Math.min(8, profile.experienceYears * 1.4);
  }
  compAttributions.push({
    id: 'comp_intern',
    label: stageMeta.isStudent ? `Staj / Saha Deneyimi (${stageMeta.shortLabel})` : 'Saha & İş Deneyimi',
    category: 'Genel Yetkinlik',
    delta: Number(internDelta.toFixed(1)),
    displayDelta: fmtSigned(internDelta),
    explanation:
      stageMeta.expectedInternshipWeight === 0 && internRaw === 0
        ? `${stageMeta.label} düzeyinde staj/iş deneyimi olmaması olumsuz puanlanmadı (0 nötr).`
        : internRaw === 0
          ? `${stageMeta.label} seviyesinde staj eksikliği rakiplere karşı dezavantaj yaratıyor.`
          : 'Doğrulanmış saha/staj deneyimi aday profilini somut biçimde güçlendiriyor.',
    sourceTag: 'LinkedIn / İŞKUR',
  });

  // Proje, Portföy, Sertifika, Kulüp
  const projPts: Record<UserProfile['projectExperience'], number> = { yok: 0, ders_projesi: 2.5, kisisel_1_2: 6.5, uretim_veya_yarisma_3_plus: 10 };
  const portPts: Record<UserProfile['portfolioLevel'], number> = { yok: 0, baslangic: 1.5, aktif_guncel: 4.5, guclu_referansli: 7 };
  const certPts: Record<UserProfile['certificationDepth'], number> = { yok: 0, online_kurs: 1, sektorel_belge: 3, uluslararasi_sinav: 5 };
  const clubPts: Record<UserProfile['clubActivity'], number> = { yok: 0, uye: 0.8, aktif_ekip: 2, yonetim_liderlik: 3.5 };
  const evidenceScore = projPts[profile.projectExperience] + portPts[profile.portfolioLevel] + certPts[profile.certificationDepth] + clubPts[profile.clubActivity];
  const evidenceDelta = (evidenceScore - (3.5 + stageMeta.expectedProjectWeight * 7.5)) * 0.75;
  compAttributions.push({
    id: 'comp_evidence',
    label: 'Proje, Portföy/GitHub, Sertifika ve Topluluk',
    category: 'Genel Yetkinlik',
    delta: Number(evidenceDelta.toFixed(1)),
    displayDelta: fmtSigned(evidenceDelta),
    explanation: 'Sınıf seviyenize göre beklenen somut çıktı ve kanıt düzeyiyle karşılaştırıldı.',
    sourceTag: 'LinkedIn 2025',
  });

  // AI Adaptasyon katkısı (Senaryo 10 korumalı: düşük teknik temelde AI tek başına rekabeti şişirmez)
  const aiWeightInComp = profile.technicalSkillLevel <= 2 ? 0.12 : 0.2;
  const aiCompDelta = (aiAdaptationScore - 46) * aiWeightInComp;
  compAttributions.push({
    id: 'comp_ai',
    label: 'Üretken AI Adaptasyon Kaldıracı',
    category: 'AI Adaptasyon',
    delta: Number(aiCompDelta.toFixed(1)),
    displayDelta: fmtSigned(aiCompDelta),
    explanation:
      profile.technicalSkillLevel <= 2 && aiAdaptationScore >= 55
        ? 'AI kullanımınız yüksek olsa da temel teknik/alan yetkinliği zayıf olduğundan AI katkısı gerçekçi biçimde sınırlandı.'
        : `AI Adaptasyon (${aiAdaptationScore}/100 — ${aiAdaptationTier}) mesleki dönüşümde rekabet farkı yaratır.`,
    sourceTag: 'WEF / ILO',
  });

  const competitivenessScore = Math.round(
    clamp(
      48 + academicDelta + domainDelta + genSkillDelta + langDelta + internDelta + evidenceDelta + aiCompDelta,
      12,
      95,
    ),
  );

  const competitivenessBand: StatisticalAnalysisOutput['competitivenessBand'] =
    competitivenessScore >= 76
      ? 'Üst Dilim'
      : competitivenessScore >= 60
        ? 'Güçlü'
        : competitivenessScore >= 44
          ? 'Orta'
          : 'Gelişim Gerekli';

  // =========================================================================
  // 5. İŞ BEKLENTİLERİ & GERÇEKÇİLİK ANALİZİ (BÖLÜM 6)
  // =========================================================================
  const expectationAttributions: FactorAttribution[] = [];

  // 5a. Reel Maaş Beklentisi vs. Mezuniyet Yılı Piyasa Medyanı
  const marketEntrySalaryTry2026 = Math.round(
    prof.entrySalaryTry2026 * primarySector.salaryMultiplier * (profile.workGeography === 'yurt_disi' ? destMarket.salaryMultiplierVsTr : 1),
  );
  // 2026 reel TL cinsinden mezuniyet yılı tahmini reel ücret bandı
  const projectedGraduationSalaryTry = Math.round(
    marketEntrySalaryTry2026 * Math.pow(1 + DATASET_META.annualRealWageGrowthBase, yearsToGrad),
  );
  const expectedSalaryNum = parseOptionalNumberInput(profile.expectedStartSalaryRaw);
  const userSalaryRatioToMarket =
    expectedSalaryNum !== null && expectedSalaryNum > 0
      ? Number((expectedSalaryNum / projectedGraduationSalaryTry).toFixed(2))
      : null;

  let salaryExpectationDelta = 0;
  if (userSalaryRatioToMarket !== null) {
    if (userSalaryRatioToMarket > 1.7) {
      salaryExpectationDelta = profile.salaryFlexibility === 'cok_kati' ? -24 : profile.salaryFlexibility === 'orta' ? -17 : -11;
    } else if (userSalaryRatioToMarket > 1.35) {
      salaryExpectationDelta = profile.salaryFlexibility === 'cok_kati' ? -16 : profile.salaryFlexibility === 'orta' ? -11 : -6;
    } else if (userSalaryRatioToMarket > 1.15) {
      salaryExpectationDelta = profile.salaryFlexibility === 'cok_kati' ? -8 : -4;
    } else if (userSalaryRatioToMarket <= 1.0 && profile.acceptsBelowMarketForExp) {
      salaryExpectationDelta = 5;
    }

    if (profile.acceptsBelowMarketForExp && salaryExpectationDelta < 0) {
      salaryExpectationDelta = Math.round(salaryExpectationDelta * 0.72);
    }

    expectationAttributions.push({
      id: 'exp_salary',
      label: 'Başlangıç Maaş Beklentisi Uyumu (2026 Reel TL)',
      category: 'Beklenti & Esneklik',
      delta: salaryExpectationDelta,
      displayDelta: fmtSigned(salaryExpectationDelta, '%'),
      explanation: `Beklentiniz (${expectedSalaryNum!.toLocaleString('tr-TR')} TL) hedef rol/sektör reel medyanının (${projectedGraduationSalaryTry.toLocaleString('tr-TR')} TL) ${userSalaryRatioToMarket}x katı.`,
      sourceTag: 'Reel Ücret Kalibrasyonu',
    });
  }

  // 5b. Şirket Büyüklüğü Tercihi ve Katılığı (Senaryo 8!)
  const chosenCompanyMetas = COMPANY_PREFERENCE_CATALOG.filter((c) =>
    profile.companyPreferences.includes(c.id),
  );
  const rawPoolSum = chosenCompanyMetas.reduce((acc, c) => acc + c.marketShareWeight, 0);
  const companyPoolCoveragePercent = clamp(Math.round((rawPoolSum / 85) * 100), 10, 100);
  const avgCompanySelectivity =
    chosenCompanyMetas.length > 0
      ? chosenCompanyMetas.reduce((acc, c) => acc + c.selectivityPenalty, 0) / chosenCompanyMetas.length
      : 6;

  let companyRestrictionDelta = 0;
  if (companyPoolCoveragePercent < 25) {
    companyRestrictionDelta =
      profile.companyPreferenceStrictness === 'cok_kati'
        ? -20
        : profile.companyPreferenceStrictness === 'orta'
          ? -12
          : -6;
  } else if (companyPoolCoveragePercent < 45) {
    companyRestrictionDelta =
      profile.companyPreferenceStrictness === 'cok_kati'
        ? -12
        : profile.companyPreferenceStrictness === 'orta'
          ? -6
          : -2;
  } else if (companyPoolCoveragePercent >= 70) {
    companyRestrictionDelta = 4;
  }
  if (avgCompanySelectivity >= 12 && profile.companyPreferenceStrictness !== 'esnek') {
    companyRestrictionDelta -= 5;
  }

  expectationAttributions.push({
    id: 'exp_company',
    label: 'Şirket Ölçeği Havuzu ve Tercih Katılığı',
    category: 'Beklenti & Esneklik',
    delta: companyRestrictionDelta,
    displayDelta: fmtSigned(companyRestrictionDelta, '%'),
    explanation: `Seçtiğiniz şirket tipleri piyasadaki açık pozisyon havuzunun yaklaşık %${companyPoolCoveragePercent}’ini kapsıyor (katılık: ${profile.companyPreferenceStrictness === 'cok_kati' ? 'çok katı' : profile.companyPreferenceStrictness}).`,
    sourceTag: 'Fırsat Havuzu Modeli',
  });

  // 5c. Lokasyon, Çalışma Koşulu ve Giriş Esnekliği
  let flexibilityDelta = 0;
  if (profile.onlySpecificCities && !profile.willingToRelocateCity && city.jobDensity < 75 && profile.preferredWorkMode !== 'uzaktan') {
    flexibilityDelta -= 8;
  }
  if (profile.preferredWorkMode === 'uzaktan' && primarySector.remoteShare < 35) {
    flexibilityDelta -= 9;
  }
  if (!profile.openToEntryLevel && stageMeta.isStudent) {
    flexibilityDelta -= 10;
  }
  if (profile.acceptsInternToFullTime && stageMeta.isStudent) {
    flexibilityDelta += 5;
  }
  if (profile.openToHorizontalPivot || profile.openToInternalSwitch) {
    flexibilityDelta += 3;
  }
  if (selectedSectorIds.length >= 2) {
    flexibilityDelta += 4;
  }

  expectationAttributions.push({
    id: 'exp_flex',
    label: 'Lokasyon, Çalışma Modeli ve Giriş Esnekliği',
    category: 'Beklenti & Esneklik',
    delta: flexibilityDelta,
    displayDelta: fmtSigned(flexibilityDelta, '%'),
    explanation:
      flexibilityDelta < 0
        ? 'Şehir, yalnızca uzaktan çalışma veya başlangıç pozisyonu kısıtları sektör yapısıyla sürtünme oluşturuyor.'
        : 'Stajdan geçiş, yatay geçiş veya çoklu sektör açıklığı fırsat havuzunuzu genişletiyor.',
    sourceTag: 'Piyasa Uyum Modeli',
  });

  const expectationRealismScore = Math.round(
    clamp(74 + salaryExpectationDelta * 1.4 + companyRestrictionDelta * 1.2 + flexibilityDelta * 1.1, 15, 96),
  );

  // =========================================================================
  // 6. SURVIVAL ANALYSIS + 3 ZAMAN UFKU + 3 SENARYO + 3 AYRI OLASILIK
  // =========================================================================
  const targetPlacementAttributions: FactorAttribution[] = [];

  // Bölüm mezun arz baskısı (yüksek arz = rekabet sertleşir)
  const supplyPressure = (dept.annualGraduateSupplyIndex - 62) * 0.16;
  targetPlacementAttributions.push({
    id: 'tp_supply',
    label: `${dept.name} Mezun Arzı & TÜİK İstihdam Tabanı`,
    category: 'Piyasa & Arz',
    delta: Number((-supplyPressure + (dept.tuikEmploymentRate - 74) * 0.35).toFixed(1)),
    displayDelta: fmtSigned(-supplyPressure + (dept.tuikEmploymentRate - 74) * 0.35, '%'),
    explanation: `TÜİK kayıtlı istihdam %${dept.tuikEmploymentRate}, ortalama ilk iş süresi ${dept.firstJobMonths} ay, yıllık mezun arz yoğunluğu ${dept.annualGraduateSupplyIndex}/100.`,
    sourceTag: 'TÜİK / YÖK 2025',
  });

  // Meslek seçiciliği ve talep
  const roleMarketDelta = (prof.demandIndex - 72) * 0.32 - (prof.selectivityIndex - 68) * 0.38;
  targetPlacementAttributions.push({
    id: 'tp_role',
    label: `Hedef Rol Talebi ve Seçicilik (${prof.name})`,
    category: 'Piyasa & Arz',
    delta: Number(roleMarketDelta.toFixed(1)),
    displayDelta: fmtSigned(roleMarketDelta, '%'),
    explanation: `Talep endeksi ${prof.demandIndex}/100, giriş seçiciliği ${prof.selectivityIndex}/100 (yüksek seçicilik giriş barajını zorlaştırır).`,
    sourceTag: 'İŞKUR / WEF 2025',
  });

  // Bireysel rekabet & alan yetkinliği
  const compHazardShift = (competitivenessScore - 54) * 0.55;
  targetPlacementAttributions.push({
    id: 'tp_comp',
    label: 'Bireysel Rekabet & Alan Hazırlığı',
    category: 'Genel Yetkinlik',
    delta: Number(compHazardShift.toFixed(1)),
    displayDelta: fmtSigned(compHazardShift, '%'),
    explanation: `Rekabet gücü (${competitivenessScore}/100) ve alan yetkinliği (${domainReadinessScore}/100) mezuniyet sonrası işe yerleşme hızını belirler.`,
    sourceTag: 'Çok Faktörlü Model',
  });

  // Mezuniyet yılı zaman serisi etkisi (Kural 5 & Bölüm 7: geleceğin arz/talep/AI kayması)
  const netAnnualDemandDrift =
    sectorBlendGrowth * 0.65 -
    (aiAutomationRiskPercent > 48 && aiAdaptationScore < 50 ? 2.4 : 0.4) -
    (dept.annualGraduateSupplyIndex > 78 ? 0.9 : 0);
  const graduationHorizonShift = Number(clamp(netAnnualDemandDrift * yearsToGrad, -12, 12).toFixed(1));

  if (yearsToGrad > 0) {
    targetPlacementAttributions.push({
      id: 'tp_grad_year',
      label: `${estimatedGraduationYear} Mezuniyet Yılı Makro Projeksiyonu`,
      category: 'Piyasa & Arz',
      delta: graduationHorizonShift,
      displayDelta: fmtSigned(graduationHorizonShift, '%'),
      explanation: `${yearsToGrad} yıl sonraki mezuniyet döneminizde sektör büyümesi (%${sectorBlendGrowth.toFixed(1)}/yıl), mezun arzı ve AI dönüşümü birleştirildi. Henüz kazanmadığınız beceriler mevcut sayılmadı.`,
      sourceTag: 'Zaman Serisi / WEF',
    });
  }

  // Yurt dışı hedefi (OECD + Vize/Dil)
  let abroadShift = 0;
  if (profile.workGeography !== 'turkiye') {
    const meetsEng = LANG_RANK[profile.englishLevel] >= LANG_RANK[destMarket.requiredEnglishMin];
    const hasLocal = LANG_RANK[profile.secondLanguageLevel] >= 2;
    const rawFric =
      destMarket.visaLanguageFriction -
      (meetsEng ? 4 : -8) -
      (destMarket.localLanguageBonus && hasLocal ? 4 : 0) -
      (profile.academicStage === 'yuksek_lisans' || profile.academicStage === 'doktora' ? 4 : 0);
    abroadShift = -(profile.workGeography === 'her_ikisi' ? Math.max(0, rawFric * 0.35) : Math.max(3, rawFric));

    targetPlacementAttributions.push({
      id: 'tp_abroad',
      label: `${destMarket.label} Piyasa & Vize/Dil Dengesi`,
      category: 'Piyasa & Arz',
      delta: Number(abroadShift.toFixed(1)),
      displayDelta: fmtSigned(abroadShift, '%'),
      explanation: `${destMarket.label} yükseköğretim işsizliği %${destMarket.tertiaryUnemploymentRate} (OECD) olsa da vize sponsorluğu ve ${destMarket.requiredEnglishMin.toUpperCase()} dil şartı net erişimi etkiler.`,
      sourceTag: 'OECD 2024–25',
    });
  }

  // Mezun aktif iş arama hunisi (Senaryo 7!)
  let activeSearchFunnelShift = 0;
  if (!stageMeta.isStudent && profile.isActivelySearching && profile.applicationsLast3Months >= 8) {
    const conv = (profile.interviewsLast3Months / profile.applicationsLast3Months) * 100;
    if (conv < 6) activeSearchFunnelShift = -13;
    else if (conv < 10) activeSearchFunnelShift = -5;
    else if (conv >= 18) activeSearchFunnelShift = 8;

    targetPlacementAttributions.push({
      id: 'tp_funnel',
      label: 'Canlı Başvuru → Mülakat Hunisi (Son 3 Ay)',
      category: 'Piyasa & Arz',
      delta: activeSearchFunnelShift,
      displayDelta: fmtSigned(activeSearchFunnelShift, '%'),
      explanation: `${profile.applicationsLast3Months} başvuruda ${profile.interviewsLast3Months} mülakat (%${conv.toFixed(1)} dönüşüm) aktif piyasa tepkisini doğrudan yansıtır.`,
      sourceTag: 'Canlı Başvuru Verisi',
    });
  }

  // --- SURVIVAL MEDYAN SÜRE HESABI (AY) ---
  // Taban süre: TÜİK bölüm ortalama ilk iş süresi, hedef rol seçiciliği ve bireysel hazard ile ölçeklenir
  const baseMedianMonths = dept.firstJobMonths * 0.72; // 6 aylık aktif arama eşleşmesi için kayıtlı istihdam lag düzeltmesi
  const individualHazardExponent =
    (competitivenessScore - 54) * 0.022 +
    (domainReadinessScore - 54) * 0.01 +
    (sectorBlendDemand - 72) * 0.012 -
    (prof.selectivityIndex - 68) * 0.016 +
    (graduationHorizonShift + abroadShift + activeSearchFunnelShift + crossFieldGapPenalty) * 0.018;

  // Genel iş (herhangi bir uygun rol) vs Hedef pozisyon vs Beklentiyi karşılayan iş için medyan aylar
  const medianMonthsGeneral = clamp(
    baseMedianMonths * Math.exp(-individualHazardExponent * 0.85) * 0.78,
    1.5,
    28,
  );
  const medianMonthsTarget = clamp(
    baseMedianMonths * Math.exp(-individualHazardExponent) * (0.95 + (prof.selectivityIndex - 60) * 0.008),
    2.0,
    34,
  );
  const expectationPenaltyExp =
    (salaryExpectationDelta + companyRestrictionDelta + flexibilityDelta) * 0.024;
  const medianMonthsExpectationMet = clamp(
    medianMonthsTarget * Math.exp(-expectationPenaltyExp),
    2.2,
    40,
  );

  // Survival olasılıkları (6 ay içinde işe girme)
  // Kural: Genel >= Hedef Pozisyon >= Beklentileri Karşılayan!
  const bazGeneralProb = Math.round(clamp(survivalProbWithinMonths(medianMonthsGeneral, 6) * 100, 12, 92));
  const bazTargetProb = Math.round(
    clamp(Math.min(bazGeneralProb - 2, survivalProbWithinMonths(medianMonthsTarget, 6) * 100), 8, 88),
  );
  const bazExpectationProb = Math.round(
    clamp(
      Math.min(bazTargetProb, survivalProbWithinMonths(medianMonthsExpectationMet, 6) * 100),
      5,
      85,
    ),
  );

  // Bugünkü durum (aktif öğrenci henüz mezun olmadığı için bugünkü tam zamanlı konum daha düşüktür)
  const todayPenalty = stageMeta.isStudent ? yearsToGrad * 8 + 6 : 0;
  const todayGeneralBaz = Math.round(clamp(bazGeneralProb - todayPenalty, 8, 90));

  // Mesleki Gelecek Skoru (5–10 yıl)
  const aiResilience = Math.round(
    clamp((100 - aiAutomationRiskPercent) * 0.52 + aiOpportunityScore * 0.3 + aiAdaptationScore * 0.18, 18, 96),
  );
  const futureSubscores = {
    employmentPotential: Math.round(clamp(sectorBlendDemand * 0.5 + prof.demandIndex * 0.5, 25, 96)),
    salaryGrowthPotential: Math.round(
      clamp(58 + (primarySector.salaryMultiplier - 0.9) * 58 + (profile.workGeography !== 'turkiye' ? 8 : 0), 30, 96),
    ),
    aiResilience,
    sectorGrowth: Math.round(clamp(55 + sectorBlendGrowth * 5.2, 28, 96)),
    newRoleCreationPotential: primarySector.newRoleCreationScore,
  };
  const careerFutureScore = Math.round(
    clamp(
      futureSubscores.employmentPotential * 0.24 +
        futureSubscores.salaryGrowthPotential * 0.18 +
        futureSubscores.aiResilience * 0.24 +
        futureSubscores.sectorGrowth * 0.18 +
        futureSubscores.newRoleCreationPotential * 0.16,
      18,
      96,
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

  // --- 3 SENARYO (İYİMSER / BAZ / KÖTÜMSER) ---
  // Belirsizlik ufku arttıkça (mezuniyete kalan yıl + sektör döngüselliği) senaryo makası genişler!
  const horizonSpread = Math.round(6 + yearsToGrad * 2.5 + primarySector.cyclicality * 4);
  const pessimisticExtraAiHit = aiAutomationRiskPercent >= 50 && aiAdaptationScore < 55 ? 6 : 2;

  const medianRangeLow = Number(Math.max(1.0, medianMonthsTarget * 0.72).toFixed(1));
  const medianRangeHigh = Number(Math.min(36, medianMonthsTarget * 1.38).toFixed(1));

  const scenarios: ScenarioProjection[] = [
    {
      id: 'iyimser',
      label: 'İyimser Senaryo',
      todayGeneralProb: Math.round(clamp(todayGeneralBaz + 7, 10, 95)),
      graduationGeneralProb: Math.round(clamp(bazGeneralProb + horizonSpread, 15, 96)),
      graduationTargetRoleProb: Math.round(clamp(bazTargetProb + horizonSpread, 12, 94)),
      graduationExpectationMetProb: Math.round(clamp(bazExpectationProb + horizonSpread - 1, 8, 92)),
      postGrad3to5YScore: Math.round(clamp(careerFutureScore + 10, 25, 98)),
      estimatedSearchMonthsMin: Number(Math.max(1.0, medianMonthsTarget * 0.55).toFixed(1)),
      estimatedSearchMonthsMax: Number(Math.max(2.0, medianMonthsTarget * 0.95).toFixed(1)),
      assumptions: [
        `Türkiye ve hedef piyasada güçlü büyüme (${primarySector.shortName} istihdamı +%${(sectorBlendGrowth + 2.5).toFixed(1)}/yıl).`,
        'AI dönüşümü yeni hibrit uzmanlık rolleri açarak işe alım hacmini genişletir.',
        'Mezuniyet dönemine kadar mevcut temel yetkinliklerin sektörel taleple uyumlu kalması.',
      ],
    },
    {
      id: 'baz',
      label: 'Baz Senaryo (Ana Tahmin)',
      todayGeneralProb: todayGeneralBaz,
      graduationGeneralProb: bazGeneralProb,
      graduationTargetRoleProb: bazTargetProb,
      graduationExpectationMetProb: bazExpectationProb,
      postGrad3to5YScore: careerFutureScore,
      estimatedSearchMonthsMin: medianRangeLow,
      estimatedSearchMonthsMax: medianRangeHigh,
      assumptions: [
        `TÜİK (%${DATASET_META.trOverallUnemployment}) ve ${dept.name} (%${dept.tuikEmploymentRate}) tarihsel istihdam trendlerinin sürmesi.`,
        `${primarySector.shortName} sektöründe yıllık %${sectorBlendGrowth.toFixed(1)} baz istihdam büyümesi ve mevcut mezun arzı (${dept.annualGraduateSupplyIndex}/100).`,
        'Mevcut profiliniz baz alınır; henüz edinmediğiniz beceriler varmış gibi kabul edilmez.',
      ],
    },
    {
      id: 'kotumser',
      label: 'Kötümser Senaryo',
      todayGeneralProb: Math.round(clamp(todayGeneralBaz - 8, 5, 85)),
      graduationGeneralProb: Math.round(clamp(bazGeneralProb - horizonSpread - 2, 6, 86)),
      graduationTargetRoleProb: Math.round(
        clamp(bazTargetProb - horizonSpread - pessimisticExtraAiHit, 4, 82),
      ),
      graduationExpectationMetProb: Math.round(
        clamp(bazExpectationProb - horizonSpread - pessimisticExtraAiHit - 2, 3, 78),
      ),
      postGrad3to5YScore: Math.round(clamp(careerFutureScore - 14 - (pessimisticExtraAiHit > 2 ? 5 : 0), 12, 86)),
      estimatedSearchMonthsMin: Number(Math.min(30, medianMonthsTarget * 1.15).toFixed(1)),
      estimatedSearchMonthsMax: Number(Math.min(42, medianMonthsTarget * 1.95).toFixed(1)),
      assumptions: [
        `Ekonomik durgunluk / sıkı finansman koşulları (${primarySector.shortName} döngüsellik katsayısı: ${primarySector.cyclicality.toFixed(2)}x).`,
        'AI otomasyonu nedeniyle giriş seviyesi (junior) kadrolarda daralma ve artan mezun rekabeti.',
        'Katı maaş/şirket beklentilerinde işe yerleşme süresinin belirgin biçimde uzaması.',
      ],
    },
  ];

  // =========================================================================
  // 7. 4 GRUPLU ÖĞRENCİ KARŞILAŞTIRMASI (SAHTE KESİNLİK YOK!)
  // =========================================================================
  const estimatePercentile = (userVal: number, peerVal: number): number => {
    const z = (userVal - peerVal) / 15;
    return clamp(Math.round(100 / (1 + Math.exp(-1.7 * z))), 5, 95);
  };

  const peerComparisons: PeerComparisonGroup[] = [
    {
      id: 'department',
      label: 'Aynı Bölümdeki Öğrenciler',
      description: resolvedDept.displayLabel,
      dataSufficiency: !resolvedDept.isApproximate && dept.exactTuikMatched ? 'Tahmini Makro Referans' : 'Sınırlı Veri',
      basisNote: !resolvedDept.isApproximate
        ? `TÜİK/YÖK 2025 bölüm istihdam (%${dept.tuikEmploymentRate}) ve bölüm GPA normu (${dept.typicalGpa4.toFixed(2)}) üzerinden türetilmiş makro referans; canlı mikro öğrenci anketi değildir.`
        : 'Manuel/yaklaşık bölüm eşleşmesi nedeniyle temsil edici bölüm dağılımı sınırlıdır; yüzdelik dilim üretilmedi.',
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: dept.peerCompetitivenessBase,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: dept.peerAiAdaptationBase,
      userTargetProb: bazTargetProb,
      peerTargetProb: Math.round(dept.tuikEmploymentRate * 0.72),
      percentileEstimate:
        !resolvedDept.isApproximate && dept.exactTuikMatched
          ? estimatePercentile(competitivenessScore, dept.peerCompetitivenessBase)
          : null,
    },
    {
      id: 'class_year',
      label: 'Aynı Sınıftaki Öğrenciler',
      description: `${stageMeta.label} (${estimatedGraduationYear} Mezuniyet Kohortu)`,
      dataSufficiency: 'Tahmini Makro Referans',
      basisNote: `${stageMeta.label} düzeyindeki staj, proje ve AI adaptasyon normlarına göre kalibre edilmiş tahmini referans.`,
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: stageMeta.peerCompetitivenessBase,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: stageMeta.peerAiAdaptationBase,
      userTargetProb: bazTargetProb,
      peerTargetProb: Math.round(stageMeta.peerCompetitivenessBase * 0.8),
      percentileEstimate: estimatePercentile(competitivenessScore, stageMeta.peerCompetitivenessBase),
    },
    {
      id: 'sector',
      label: 'Aynı Sektöre Yönelen Adaylar',
      description: primarySector.name,
      dataSufficiency: !resolvedProf.isApproximate ? 'Tahmini Makro Referans' : 'Sınırlı Veri',
      basisNote: !resolvedProf.isApproximate
        ? `İŞKUR sektörel talep (${primarySector.iskurDemandIndex}/100) ve LinkedIn beceri profili referanslı tahmini aday medyanı.`
        : 'Serbest metin hedef rol nedeniyle sektörel aday havuzu karşılaştırması sınırlı veri içerir; yüzdelik üretilmedi.',
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: primarySector.peerCompetitivenessBase,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: primarySector.peerAiAdaptationBase,
      userTargetProb: bazTargetProb,
      peerTargetProb: Math.round(primarySector.iskurDemandIndex * 0.68),
      percentileEstimate: !resolvedProf.isApproximate
        ? estimatePercentile(competitivenessScore, primarySector.peerCompetitivenessBase)
        : null,
    },
    {
      id: 'general_student',
      label: 'Genel Üniversite Öğrencisi Profili',
      description: 'Türkiye Yükseköğretim Geneli',
      dataSufficiency: 'Tahmini Makro Referans',
      basisNote: `TÜİK 2025 lisans istihdam (%${DATASET_META.trBachelorEmploymentRate}) ve genel öğrenci yetkinlik dağılımı baz alınmıştır.`,
      userCompetitiveness: competitivenessScore,
      peerCompetitiveness: 52,
      userAiAdaptation: aiAdaptationScore,
      peerAiAdaptation: 44,
      userTargetProb: bazTargetProb,
      peerTargetProb: 54,
      percentileEstimate: estimatePercentile(competitivenessScore, 52),
    },
  ];

  // =========================================================================
  // 8. GÜVEN DÜZEYİ & GELECEK UFUK BELİRSİZLİĞİ (Kural 9 & 10)
  // =========================================================================
  let confScore = 84;
  const coverageNotes: string[] = [];
  const limitations: string[] = [];

  if (!resolvedDept.isApproximate) {
    coverageNotes.push(`TÜİK/YÖK 2025 "${dept.name}" verisi (%${dept.tuikEmploymentRate} istihdam, ${dept.firstJobMonths} ay ilk iş) doğrudan eşleşti.`);
  } else {
    confScore -= 13;
    limitations.push(`Manuel bölüm girişi en yakın kategoriye ("${dept.name}") eşlendi; bölüm özelinde ek belirsizlik bulunur.`);
  }

  if (!resolvedProf.isApproximate) {
    coverageNotes.push(`ILO WP 140 / OECD / WEF 2025 katsayıları "${prof.name}" rolüyle eşleşti.`);
  } else {
    confScore -= 12;
    limitations.push(`Serbest metin hedef meslek en yakın rol kategorisine ("${prof.name}") eşlendi.`);
  }

  if (gpaParsed.isEmpty) {
    confScore -= 8;
    limitations.push('Not ortalaması girilmediği için akademik bileşen nötr kabul edildi (eksik veri sıfır sayılmadı).');
  } else if (!gpaParsed.isValid) {
    confScore -= 10;
    limitations.push('Not ortalaması geçerli aralık dışında olduğu için nötr taban kullanıldı.');
  } else {
    coverageNotes.push(`GPA (${gpaParsed.normalized4?.toFixed(2)}/4,00) bölüm zorluk katsayısı (${dept.academicDifficulty.toFixed(2)}x) ile kalibre edildi.`);
  }

  if (answeredDomainCount < dynamicQ.questions.length) {
    confScore -= 6;
    limitations.push(`Dinamik alan sorularının ${dynamicQ.questions.length - answeredDomainCount} tanesi boş bırakıldığı için muhafazakâr taban uygulandı.`);
  } else {
    coverageNotes.push(`${dynamicQ.questions.length} adet bölüme/mesleğe özgü dinamik alan sorusu modele işlendi.`);
  }

  // Kural 10: Mezuniyete kalan yıl uzadıkça belirsizlik artar ve tahmin aralığı genişler!
  if (yearsToGrad >= 3) {
    confScore -= yearsToGrad * 3;
    limitations.push(`Mezuniyet yılınız (${estimatedGraduationYear}) ${yearsToGrad} yıl ileride olduğu için makroekonomi ve AI hızı kaynaklı tahmin aralığı bilinçli olarak genişletildi.`);
  }

  if (profile.workGeography !== 'turkiye') {
    confScore -= 5;
    limitations.push(`${destMarket.label} hedefi için OECD verisi kullanıldı ancak vize/sponsorluk koşulları dönemsel politika riski taşır.`);
  }

  limitations.push('Model, bireysel etiketli mikro veriyle eğitilmiş bir kara kutu ML değil; TÜİK/YÖK/İŞKUR/OECD/WEF/ILO makro istatistikleriyle kalibre edilmiş açıklanabilir Survival & Çok Faktörlü Senaryo modelidir.');

  confScore = clamp(confScore, 38, 90);
  const marginOfError = Math.round(clamp(5 + yearsToGrad * 2 + (100 - confScore) * 0.14, 5, 18));
  const confLevel: ConfidenceMetadata['level'] =
    confScore >= 74 ? 'Yüksek' : confScore >= 56 ? 'Orta' : 'Sınırlı';

  const confidence: ConfidenceMetadata = {
    score: confScore,
    level: confLevel,
    marginOfError,
    dataDate: DATASET_META.updatedAt,
    modelCalibrationNote:
      'Geçici/Makro-Kalibre Tahmin Modeli: Gerçek bireysel mikro eğitim veri seti olmadan sahte ML kesinliği üretilmez; resmi makro istatistikler Survival (Exponential Hazard) ve 3 senaryolu projeksiyonla birleştirilir.',
    coverageNotes,
    limitations,
  };

  return {
    generatedAt: new Date().toISOString(),
    isStudent: stageMeta.isStudent,
    currentYear: CURRENT_ANALYSIS_YEAR,
    estimatedGraduationYear,
    yearsToGraduation: yearsToGrad,

    matchedDepartmentName: resolvedDept.displayLabel,
    departmentMatchIsApproximate: resolvedDept.isApproximate,
    matchedProfessionName: resolvedProf.displayLabel,
    professionMatchIsApproximate: resolvedProf.isApproximate,
    primarySectorName: primarySector.name,
    activeDomainPoolId: dynamicQ.primaryPool,
    activeDomainQuestionsCount: dynamicQ.questions.length,

    gpaParsed,
    difficultyAdjustedGpaScore,
    domainReadinessScore,

    generalPlacementProbPercent: bazGeneralProb,
    targetRolePlacementProbPercent: bazTargetProb,
    expectationMetProbPercent: bazExpectationProb,
    estimatedSearchMonthsMedian: Number(medianMonthsTarget.toFixed(1)),
    estimatedSearchMonthsRange: [medianRangeLow, medianRangeHigh],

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

    expectationRealismScore,
    marketEntrySalaryTry2026,
    projectedGraduationSalaryTry,
    userSalaryRatioToMarket,
    companyPoolCoveragePercent,

    scenarios,
    attributions: {
      targetPlacement: targetPlacementAttributions.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)),
      expectationAlignment: expectationAttributions,
      competitiveness: compAttributions.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)),
      aiAdaptation: aiAttributions,
      domainReadiness: domainAttributions,
    },

    peerComparisons,
    confidence,
  };
}
