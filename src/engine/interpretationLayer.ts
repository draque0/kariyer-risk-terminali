import { resolveDepartmentEntry } from '../data/catalogs/departments';
import { resolveProfessionEntry } from '../data/catalogs/professions';
import { getSectorEntry } from '../data/catalogs/sectors';
import { ACADEMIC_STAGE_META, DESTINATION_MARKETS } from '../data/trLaborMarketData';
import type {
  CareerInterpretationReport,
  FullAssessmentReport,
  RoadmapActionItem,
  StatisticalAnalysisOutput,
  UserProfile,
} from '../types/assessment';
import { runStatisticalAnalysis } from './statisticalEngine';

/**
 * Ayrı Yorumlama ve Kişisel Gelişim Tavsiye Motoru.
 * Motivasyon klişeleri üretmez; istatistiksel motorun nicel çıktılarından
 * doğrudan eksikleri, beklenti uyumsuzluklarını ve somut adımları türetir.
 */
export function buildInterpretationReport(
  profile: UserProfile,
  stats: StatisticalAnalysisOutput,
): CareerInterpretationReport {
  const stage = ACADEMIC_STAGE_META[profile.academicStage];
  const dept = resolveDepartmentEntry(profile.departmentId, profile.customDepartmentName).entry;
  const prof = resolveProfessionEntry(profile.targetProfessionId, profile.customProfessionName).entry;
  const primarySector = getSectorEntry(profile.targetSectorIds[0] ?? prof.defaultSectorId);
  const dest = DESTINATION_MARKETS[profile.workGeography === 'turkiye' ? 'tr' : profile.targetCountryId];

  // 1. Doğrudan Gerçekçi Durum Değerlendirmesi
  const horizonPhrase = stats.isStudent
    ? `${stats.estimatedGraduationYear} mezuniyet döneminde`
    : 'önümüzdeki 6 aylık iş arama penceresinde';

  const directRealityAssessment =
    `${dept.name} (${stage.label}) profiliyle ${primarySector.name} sektöründe ${prof.name} hedefinde ` +
    `${horizonPhrase} genel iş bulma olasılığın %${stats.generalPlacementProbPercent}, ` +
    `doğrudan hedef pozisyonda işe girme olasılığın %${stats.targetRolePlacementProbPercent} ` +
    `(±${stats.confidence.marginOfError} puan) ve mevcut maaş/şirket beklentilerini tam karşılayan teklif olasılığın ` +
    `%${stats.expectationMetProbPercent}. Survival modeline göre hedef rolde tahmini iş arama süresi ` +
    `${stats.estimatedSearchMonthsRange[0]}–${stats.estimatedSearchMonthsRange[1]} ay aralığında.`;

  // 2. Mesleğe Özgü AI Anlatısı
  const aiDomainNarrative =
    `${prof.name} rolünde görev otomasyon riski %${stats.aiAutomationRiskPercent}, ` +
    `mesleki dönüşüm şiddeti %${stats.aiTransformationRiskPercent}, AI verimlilik fırsatı ise ${stats.aiOpportunityScore}/100. ` +
    `Bu rol için AI adaptasyonu şu anlama gelir: ${prof.aiDomainFrame}`;

  // 3. Pasif AI veya Düşük Teknik Temel Uyarısı
  let passiveAiWarning: string | null = null;
  if (
    (profile.aiFrequency === 'her_gun' || profile.aiFrequency === 'haftada_birkac') &&
    profile.aiPurpose === 'sadece_bilgi_ozet' &&
    profile.aiProjectBuilt === 'hayir'
  ) {
    passiveAiWarning = `Pasif AI Kullanımı Tespiti: AI araçlarını düzenli kullansan da yalnızca bilgi/özet düzeyinde kaldığın ve üretim/otomasyon gerçekleştirmediğin için AI Adaptasyon skorun ${stats.aiAdaptationScore}/100 (Pasif Kullanıcı) seviyesinde sınırlandı.`;
  } else if (profile.technicalSkillLevel <= 2 && stats.aiAdaptationScore >= 50) {
    passiveAiWarning = `AI–Temel Yetkinlik Dengesizliği: AI araçlarına ilgin yüksek olsa da temel teknik/alan yetkinliğin (${profile.technicalSkillLevel}/5) zayıf. Temel alan bilgisi olmadan AI çıktısını doğrulayamamak işe alımda elenme riskini artırır.`;
  }

  // 4. Çapraz Bölüm-Meslek Geçiş Notu (Örn. Endüstri Müh. -> Quantitative Analyst)
  let crossFieldBridgeNote: string | null = null;
  if (dept.domainPoolId !== prof.domainPoolId) {
    crossFieldBridgeNote =
      `Bölüm–Rol Köprüsü (${dept.name} → ${prof.name}): Seçtiğin hedef rol kendi bölümünden farklı bir uzmanlık havuzuna (${prof.category}) uzanıyor. ` +
      `Bölümünün güçlü yönlerini koruyarak "${prof.coreSkills[0]}" ve "${prof.coreSkills[1]}" açıklarını projelerle kapatman gerekir.`;
  }

  // 5. Beklenti Gerçekçiliği Bulguları & Revizyon Önerileri
  const expectationRealityFindings: string[] = [];
  const expectationAdjustments: string[] = [];

  if (stats.userSalaryRatioToMarket !== null && stats.userSalaryRatioToMarket > 1.25) {
    const pctOver = Math.round((stats.userSalaryRatioToMarket - 1) * 100);
    expectationRealityFindings.push(
      `Başlangıç maaş beklentin, ${prof.name} / ${primarySector.shortName} ${stats.estimatedGraduationYear} reel medyanının (${stats.projectedGraduationSalaryTry.toLocaleString('tr-TR')} TL) %${pctOver} üzerinde.`,
    );
    expectationAdjustments.push(
      `İlk iş maaş beklentini ${stats.projectedGraduationSalaryTry.toLocaleString('tr-TR')} TL reel bandına yaklaştırman veya öğrenme hızı yüksek rollerde başlangıç esnekliği tanıman teklif alma olasılığını belirgin biçimde yükseltir.`,
    );
  }

  if (stats.companyPoolCoveragePercent < 35) {
    expectationRealityFindings.push(
      `Şirket tercihin piyasadaki açık pozisyon havuzunun yalnızca %${stats.companyPoolCoveragePercent}’ini kapsıyor (${profile.companyPreferenceStrictness === 'cok_kati' ? 'çok katı tercih' : 'dar kapsam'}).`,
    );
    expectationAdjustments.push(
      `Yalnızca büyük/çok uluslu şirketlere başvurmak yerine hızlı büyüyen teknoloji firmaları, orta ölçekli uzman şirketler ve butik ekiplere de açık olman hedef rolde ilk deneyimi kazanma süreni kısaltır.`,
    );
  }

  if (profile.preferredWorkMode === 'uzaktan' && primarySector.remoteShare < 35) {
    expectationRealityFindings.push(
      `${primarySector.name} sektöründe uzaktan çalışma payı düşük (%${primarySector.remoteShare}); yalnızca uzaktan arama seçeneği uygun ilanların çoğunu eliyor.`,
    );
    expectationAdjustments.push(
      `${primarySector.shortName} için ilk 1–2 yılda hibrit veya saha/ofis esnekliği göstermen erişilebilir pozisyon sayısını 3 katın üzerine çıkarır.`,
    );
  }

  if (!profile.openToEntryLevel && stats.isStudent) {
    expectationAdjustments.push(
      'Başlangıç (entry-level) ve aday programlarına kapalı olmak mezuniyet sonrası ilk 6 ayda yerleşme olasılığını düşürür; hızlı sorumluluk veren giriş rollerini değerlendir.',
    );
  }

  if (profile.workGeography === 'yurt_disi' && (profile.englishLevel === 'yok' || profile.englishLevel === 'a1_a2' || profile.englishLevel === 'b1')) {
    expectationRealityFindings.push(
      `${dest.label} hedefi için İngilizce seviyen (${profile.englishLevel.toUpperCase()}) minimum sponsorluk/mülakat eşiğinin (${dest.requiredEnglishMin.toUpperCase()}) altında.`,
    );
    expectationAdjustments.push(
      `${dest.label} doğrudan geçişi yerine önce İngilizceyi ${dest.requiredEnglishMin.toUpperCase()} düzeyine çıkarıp Türkiye’de çok uluslu firmalarda 1–2 yıl deneyim veya hedef ülkede yüksek lisans köprüsü kur.`,
    );
  }

  if (expectationAdjustments.length === 0) {
    expectationAdjustments.push(
      'Maaş, şirket ölçeği ve çalışma esnekliği beklentilerin hedef piyasa koşullarıyla genel olarak uyumlu; ana kaldıraç teknik ve alan yetkinliği derinliği.',
    );
  }

  // 6. KİŞİSEL GELİŞİM YOL HARİTASI (7 Başlık)
  const first3MonthsSkills: RoadmapActionItem[] = [];

  if (stats.domainReadinessScore < 68) {
    first3MonthsSkills.push({
      title: `${prof.name} Çekirdek Alan Eksiklerini Kapatma`,
      priority: 'P1 · Kritik',
      rationale: `Bölüm/meslek özelindeki alan hazırlık skorun ${stats.domainReadinessScore}/100. Teorik derslerin ötesinde uygulamalı beceri açığını kapatmalısın.`,
      measurableOutput: `${prof.coreSkills[0]} konusunda doğrulanabilir 1 uygulamalı çıktı`,
    });
  }

  if (stats.aiAdaptationScore < 60) {
    first3MonthsSkills.push({
      title: `Pasif Kullanımdan ${prof.category} Odaklı Üretken AI’ya Geçiş`,
      priority: 'P1 · Kritik',
      rationale: `AI Adaptasyon skorun ${stats.aiAdaptationScore}/100 (${stats.aiAdaptationTier}). ${prof.aiDomainFrame}`,
      measurableOutput: 'Kendi alanına özgü 2 tekrarlanabilir AI iş akışı veya analiz çalışması',
    });
  }

  if (profile.englishLevel === 'yok' || profile.englishLevel === 'a1_a2' || profile.englishLevel === 'b1') {
    first3MonthsSkills.push({
      title: 'Mesleki İngilizceyi B2+ Seviyesine Taşıma',
      priority: 'P1 · Kritik',
      rationale: 'B2 altı İngilizce seçici pozisyonların ve güncel uluslararası teknik literatürün önünü kapatıyor.',
      measurableOutput: 'Alan içi İngilizce teknik metin/vaka sunumu + B2 seviye ölçümü',
    });
  }

  if (first3MonthsSkills.length < 3) {
    first3MonthsSkills.push({
      title: `${primarySector.shortName} İçin Fark Yaratan Uzmanlık Derinliği`,
      priority: 'P2 · Yüksek',
      rationale: `${prof.name} rolünde giriş seçiciliği ${prof.selectivityIndex}/100. Standart mezun profilinden somut çıktı kalitesiyle ayrışmalısın.`,
      measurableOutput: 'Kamuya açık 1 teknik vaka analizi veya proje raporu',
    });
  }

  const technicalTopics: RoadmapActionItem[] = prof.coreSkills.map((sk, idx) => ({
    title: sk,
    priority: idx === 0 ? 'P1 · Kritik' : idx === 1 ? 'P2 · Yüksek' : 'P3 · Destekleyici',
    rationale: `${prof.name} pozisyonu için işveren mülakatlarında doğrudan ölçülen çekirdek teknik başlık.`,
    measurableOutput: 'Uygulamalı proje veya bağımsız değerlendirme/sertifika kanıtı',
  }));

  const internshipTiming =
    stats.yearsToGraduation >= 4
      ? 'Önümüzdeki Yaz: Temel Alan Stajı / Lab / Proje Takımı'
      : stats.yearsToGraduation === 3
        ? '2. Sınıf Yazı: İlk Hedef Sektör Stajı'
        : stats.yearsToGraduation === 2
          ? 'Acil: Yaz Stajı + Uzun Dönem Aday Programı Hazırlığı'
          : stats.yearsToGraduation === 1
            ? 'Hemen: Uzun Dönem Staj → Tam Zamanlı Dönüşüm / New Grad'
            : 'Doğrudan Junior/Uzman Başvurusu + Referans Kanalı';

  const internshipAreas = primarySector.internshipAreas.map((area) => ({
    area,
    timing: internshipTiming,
    rationale: `${dept.name} → ${prof.name} rotasında en yüksek tam zamanlı dönüşüm sağlayan alan.`,
  }));

  const preGraduationGoals: CareerInterpretationReport['roadmap']['preGraduationGoals'] = [];
  if (stats.isStudent) {
    if (stats.yearsToGraduation >= 2) {
      preGraduationGoals.push({
        horizon: `Önümüzdeki 12 Ay (${stats.currentYear}–${stats.currentYear + 1})`,
        goal: `${prof.coreSkills[0]} odağında en az 2 ölçülebilir proje ve güncel portföy oluştur`,
        impact: 'Alan yetkinliğini ve mülakat davet oranını somut olarak yukarı çeker.',
      });
    }
    if (profile.internshipExperience === 'yok' && dept.domainPoolId !== 'medicine_health') {
      preGraduationGoals.push({
        horizon: stats.yearsToGraduation <= 2 ? 'En Yakın Dönem' : '2.–3. Sınıf Yazı',
        goal: `${primarySector.shortName} veya komşu sektörde en az 1 uzun dönem / 2 kısa dönem staj tamamla`,
        impact: `Mezuniyet (${stats.estimatedGraduationYear}) sonrası 6 ayda hedef role yerleşme olasılığını +10 ila +18 puan artırır.`,
      });
    }
    if (dept.domainPoolId === 'medicine_health') {
      preGraduationGoals.push({
        horizon: 'Klinik Sınıflar & Mezuniyet Öncesi',
        goal: 'İngilizce tıbbi literatür rutini + en az 1 kongre/araştırma projesi + TUS/USMLE branş stratejisi',
        impact: 'Hem klinik uzmanlık hem akademik/uluslararası kariyer opsiyonlarını açık tutar.',
      });
    }
    preGraduationGoals.push({
      horizon: `Mezuniyet Öncesi (${stats.estimatedGraduationYear})`,
      goal: `${prof.name} rolüne özel referans ağı, hedef şirket listesi (yalnız tek ölçek değil) ve mülakat simülasyonları`,
      impact: `Tahmini iş arama süresini (${stats.estimatedSearchMonthsRange[0]}–${stats.estimatedSearchMonthsRange[1]} ay) alt banda çeker.`,
    });
  } else {
    preGraduationGoals.push(
      {
        horizon: 'İlk 30 Gün',
        goal: 'CV/Portföyü hedef rol anahtar kelimeleri ve ölçülebilir çıktılarla yenile, başvuru hunisini haftalık ölç',
        impact: 'Düşük başvuru–mülakat dönüşümünü hızlıca düzeltir.',
      },
      {
        horizon: '30–90 Gün',
        goal: `${prof.coreSkills[0]} ve alan içi AI iş akışında 1 somut vaka çalışması yayınla`,
        impact: 'Aktif aday havuzunda teknik ve üretkenlik farkı yaratır.',
      },
    );
  }

  return {
    directRealityAssessment,
    aiDomainNarrative,
    expectationRealityFindings,
    passiveAiWarning,
    crossFieldBridgeNote,
    roadmap: {
      first3MonthsSkills: first3MonthsSkills.slice(0, 4),
      technicalTopics,
      aiToolsForRole: prof.aiTools,
      concreteProjects: prof.projectIdeas,
      internshipAreas,
      preGraduationGoals: preGraduationGoals.slice(0, 4),
      expectationAdjustments,
    },
  };
}

export function evaluateCareerProfile(profile: UserProfile): FullAssessmentReport {
  const statistical = runStatisticalAnalysis(profile);
  const interpretation = buildInterpretationReport(profile, statistical);
  return { statistical, interpretation };
}
