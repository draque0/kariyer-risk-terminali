import {
  ACADEMIC_STAGE_META,
  DESTINATION_MARKETS,
  getDepartmentRef,
  getProfessionRef,
  getSectorRef,
} from '../data/trLaborMarketData';
import type {
  CareerInterpretationReport,
  FullAssessmentReport,
  RoadmapItem,
  StatisticalAnalysisOutput,
  UserProfile,
} from '../types/assessment';
import { runStatisticalAnalysis } from './statisticalEngine';

/**
 * Yorumlama ve Kişisel Gelişim Yol Haritası Katmanı.
 * İstatistiksel motordan (statisticalEngine.ts) tamamen ayrı çalışır;
 * yalnızca motorun nicel çıktılarını ve kullanıcı hedeflerini işleyerek açıklanabilir strateji üretir.
 */
export function buildInterpretationReport(
  profile: UserProfile,
  stats: StatisticalAnalysisOutput,
): CareerInterpretationReport {
  const stage = ACADEMIC_STAGE_META[profile.academicStage];
  const dept = getDepartmentRef(profile.departmentId);
  const sector = getSectorRef(profile.targetSectorId);
  const prof = getProfessionRef(profile.targetProfessionId);
  const effectiveCountry =
    profile.workGeography === 'turkiye' ? 'tr' : profile.targetCountryId;
  const dest = DESTINATION_MARKETS[effectiveCountry];

  const allInterests = [...profile.interests, ...profile.customInterests].filter(Boolean);
  const interestFocus = allInterests.length > 0 ? allInterests.slice(0, 3).join(', ') : sector.shortName;

  // 1. Yönetici Özeti
  const placementPhrase = stats.isStudent
    ? `mezuniyet sonrası iş bulma olasılığınız %${stats.postGraduationPlacementPercent} (±${stats.overallConfidence.marginOfError} puan), mevcut ${stage.shortLabel} penceresinde 6 aylık yerleşme olasılığınız %${stats.jobPlacement6MonthPercent}`
    : `önümüzdeki 6 ay içinde iş bulma olasılığınız %${stats.jobPlacement6MonthPercent} (±${stats.overallConfidence.marginOfError} puan)`;

  const executiveSummary = `${dept.label} / ${prof.label} rotasında ${placementPhrase} olarak hesaplandı. Rekabet gücünüz ${stats.competitivenessScore}/100 (${stats.competitivenessBand}), 5–10 yıllık mesleki gelecek dayanıklılığınız ${stats.careerFutureScore}/100 (${stats.careerFutureBand}) düzeyinde.`;

  // 2. AI Stratejik Değerlendirmesi (Otomasyon vs. Dönüşüm vs. Fırsat ayrımı)
  let aiStrategicVerdict = '';
  if (stats.aiAutomationRiskPercent < 35 && stats.aiTransformationRiskPercent >= 60) {
    aiStrategicVerdict = `Hedef rolünüzde tam görev otomasyon riski sınırlı (%${stats.aiAutomationRiskPercent}), ancak mesleki dönüşüm şiddeti yüksek (%${stats.aiTransformationRiskPercent}). Meslek ortadan kalkmıyor; AI araçlarını entegre edenler ile etmeyenler arasında verimlilik makası açılıyor (AI Fırsat Skoru: ${stats.aiOpportunityScore}/100).`;
  } else if (stats.aiAutomationRiskPercent >= 50) {
    aiStrategicVerdict = `Meslekteki rutin görevlerin %${stats.aiAutomationRiskPercent}’i otomasyona açık ve dönüşüm riski %${stats.aiTransformationRiskPercent}. Buna karşılık AI Fırsat Skoru (${stats.aiOpportunityScore}/100) yüksek: rutin üretim yerine veri analitiği, otomasyon kurulumu ve karar sorumluluğu üstlenen adaylar yeni rollerde avantaj yakalıyor.`;
  } else {
    aiStrategicVerdict = `Otomasyon riski (%${stats.aiAutomationRiskPercent}) yönetilebilir düzeyde; mesleki dönüşüm (%${stats.aiTransformationRiskPercent}) ve AI Fırsat Skoru (${stats.aiOpportunityScore}/100) erken adaptasyon sağlayan adaylar için güçlü bir hızlandırıcı sunuyor.`;
  }

  // Pasif AI kullanım uyarısı
  let passiveAiWarning: string | null = null;
  if (
    (profile.aiFrequency === 'her_gun' || profile.aiFrequency === 'haftada_birkac') &&
    profile.aiPurpose === 'sadece_bilgi_ozet' &&
    profile.aiProjectBuilt === 'hayir'
  ) {
    passiveAiWarning = `Pasif Kullanım Tespiti: AI araçlarını düzenli kullansanız da yalnızca bilgi alma/özet düzeyinde kaldığınız ve somut üretim/otomasyon gerçekleştirmediğiniz için AI Adaptasyon skorunuz ${stats.aiAdaptationScore}/100 (Pasif Kullanıcı) seviyesinde sınırlandı.`;
  }

  // GPA kalibrasyon notu
  const gpaCalibrationNote =
    stats.normalizedGpa4 !== null
      ? `Not ortalamanız (${stats.normalizedGpa4.toFixed(2)}/4,00), ${dept.label} bölümünün ${dept.academicDifficulty.toFixed(2)}x akademik zorluk katsayısı ve üniversite çan sertliği ile birlikte kalibre edilerek ${stats.difficultyAdjustedGpaScore}/100 akademik güç skoruna dönüştürüldü.`
      : 'Not sistemi standart dışı/eksik bırakıldığı için GPA skoru nötr kabul edildi; güncel 4’lük veya 100’lük ortalamanızı girerek tahmin kesinliğini artırabilirsiniz.';

  // Yurt dışı hazırlık notu
  let abroadReadinessNote: string | null = null;
  if (profile.workGeography !== 'turkiye') {
    abroadReadinessNote = `${dest.label} hedefinde yükseköğretim işsizliği %${dest.tertiaryUnemploymentRate} (OECD) ile Türkiye ortalamasından (%8,4) düşüktür. Ancak sponsorluk ve dil eşiği nedeniyle ${dest.requiredEnglishMin.toUpperCase()} İngilizce, güçlü GitHub/proje portföyü ve mümkünse yüksek lisans veya uluslararası staj köprüsü kritik önem taşır.`;
  }

  // 3. KİŞİSEL GELİŞİM YOL HARİTASI (6 somut blok)
  const first3MonthsSkills: RoadmapItem[] = [];

  if (stats.aiAdaptationScore < 60) {
    first3MonthsSkills.push({
      title: 'Pasif AI Kullanımından Üretken İş Akışına Geçiş',
      priority: 'P1 · Kritik',
      rationale: `Mevcut AI Adaptasyon skorunuz (${stats.aiAdaptationScore}/100) hedefinize kıyasla geride. ${prof.label} alanında düzenli çıktı üreten en az 2 AI iş akışı kurmalısınız.`,
      measurableOutput: 'Kendi alanınızda dokümante edilmiş 2 üretken AI iş akışı / otomasyon şablonu',
    });
  }

  if (profile.englishLevel === 'yok' || profile.englishLevel === 'a1_a2' || profile.englishLevel === 'b1') {
    first3MonthsSkills.push({
      title:
        profile.workGeography !== 'turkiye'
          ? `Hedef Ülke (${dest.label}) İçin C1/B2+ İş İngilizcesi Sıçraması`
          : 'Kurumsal ve Teknik İngilizceyi B2 Seviyesine Taşıma',
      priority: 'P1 · Kritik',
      rationale: 'Mevcut yabancı dil düzeyi teknik dokümantasyon, uluslararası staj ve yüksek ücretli rollerde birincil eleme bariyeridir.',
      measurableOutput: 'Haftada 5 saat aktif konuşma/yazma pratiği + İngilizce teknik sunum/CV',
    });
  }

  if (
    profile.programmingLevel === 'yok' &&
    (profile.targetSectorId === 'yazilim_ai' ||
      profile.targetSectorId === 'finans_fintek' ||
      profile.targetSectorId === 'savunma_imalat_muh')
  ) {
    first3MonthsSkills.push({
      title: 'Alan Odaklı Python & SQL Veri Okuryazarlığı',
      priority: 'P1 · Kritik',
      rationale: `${sector.shortName} sektöründe kod ve veri sorgulama bilmeyen adayların giriş seviyesi rekabeti hızla daralıyor.`,
      measurableOutput: 'SQL + Python ile gerçek bir Türkiye veri setini analiz eden 1 GitHub notebook’u',
    });
  }

  if (profile.analyticalThinkingLevel <= 3 || profile.problemSolvingLevel <= 3) {
    first3MonthsSkills.push({
      title: 'Yapılandırılmış Vaka Analizi ve Sayısal Problem Çözme',
      priority: 'P2 · Yüksek',
      rationale: 'Mülakatlarda teorik bilgiden çok belirsiz bir iş problemini veriyle parçalayabilme becerisi ölçülür.',
      measurableOutput: `${interestFocus} odağında 3 yazılı vaka çözüm raporu`,
    });
  }

  if (first3MonthsSkills.length < 3) {
    first3MonthsSkills.push({
      title: `${sector.shortName} Alanında Derinleşmiş Uzmanlık Sinyali`,
      priority: 'P2 · Yüksek',
      rationale: `İlgi alanlarınız (${interestFocus}) ile hedef sektörün kesişiminde ölçülebilir bir uzmanlık nişi oluşturmak sizi genel aday havuzundan ayırır.`,
      measurableOutput: 'Kamuya açık 1 teknik/sektörel analiz yazısı veya çalışan prototip',
    });
  }

  // Teknik yetkinlik geliştirmeleri
  const technicalUpgrades: RoadmapItem[] = prof.coreTechUpgrades.map((skill, idx) => ({
    title: skill,
    priority: idx === 0 ? 'P1 · Kritik' : idx === 1 ? 'P2 · Yüksek' : 'P3 · Destekleyici',
    rationale: `${prof.label} için İŞKUR açık iş profilleri ve WEF 2025 dönüşüm raporunda öne çıkan çekirdek teknik gereksinim.`,
    measurableOutput: 'Uygulamalı proje veya bağımsız sertifika ile doğrulanmış çıktı',
  }));

  // Staj / erken kariyer alanları
  const internshipTiming =
    profile.academicStage === 'hazirlik' || profile.academicStage === 'sinif_1'
      ? 'Önümüzdeki Yaz (Gözlem / Erken Staj veya Lab)'
      : profile.academicStage === 'sinif_2'
        ? '2. Sınıf Yaz Dönemi (İlk Zorunlu/Gönüllü Staj)'
        : profile.academicStage === 'sinif_3'
          ? 'Acil: Yaz + 4. Sınıf Uzun Dönem Aday Mühendis/Analist Programı'
          : profile.academicStage === 'sinif_4'
            ? 'Hemen: Uzun Dönem Staj → Tam Zamanlı Dönüşüm (MT / New Grad)'
            : 'Doğrudan Giriş / Junior–Mid Pozisyon & Proje Bazlı Deneyim';

  const internshipTracks = sector.entryInternshipAreas.map((area) => ({
    area,
    timing: internshipTiming,
    whyFit: `${dept.label} altyapısı ve "${interestFocus}" ilgi odağınızla doğrudan örtüşen yüksek talep kanalı.`,
  }));

  // Mezuniyet öncesi / önümüzdeki 12 ay hedefleri (sınıf seviyesine özel!)
  const preGraduationMilestones: CareerInterpretationReport['roadmap']['preGraduationMilestones'] = [];

  if (stats.isStudent) {
    if (profile.portfolioLevel === 'yok' || profile.portfolioLevel === 'baslangic') {
      preGraduationMilestones.push({
        stage: 'İlk 60 Gün',
        goal: 'Doğrulanabilir GitHub / Portföy ve Proje Sayfası Kurulumu',
        impact: 'CV taramasında sadece diploma ve GPA ile değerlendirilme riskini kırar.',
      });
    }
    if (profile.internshipExperience === 'yok') {
      preGraduationMilestones.push({
        stage:
          profile.academicStage === 'sinif_3' || profile.academicStage === 'sinif_4'
            ? 'En Yakın Dönem'
            : '2. / 3. Sınıf Yazı',
        goal: 'Hedef Sektörde En Az 1 Uzun Dönem veya 2 Kısa Dönem Staj',
        impact: 'Mezuniyet sonrası ilk 6 ayda iş bulma olasılığını ortalama +12 ile +18 puan artırır.',
      });
    }
    if (profile.aiProjectBuilt === 'hayir' || profile.aiProjectBuilt === 'kucuk_deneme') {
      preGraduationMilestones.push({
        stage: 'Mezuniyetten 6+ Ay Önce',
        goal: 'Kendi Alanınızda Canlı Çalışan En Az 1 AI Destekli Proje Yayınlamak',
        impact: 'AI Adaptasyon skorunuzu Pasif seviyeden Uygulayıcı/Üretken Öncü bandına taşır.',
      });
    }
    if (profile.academicCareerIntent !== 'hayir') {
      preGraduationMilestones.push({
        stage: '3. ve 4. Sınıf',
        goal: 'TÜBİTAK 2209-A / Öğretim Üyesi Ar-Ge Projesi ve ALES/GRE/IELTS Hazırlığı',
        impact: 'Lisansüstü kabul ve burs rekabetçiliğini belirgin biçimde güçlendirir.',
      });
    }
    if (profile.entrepreneurshipIntent === 'aktif_planliyorum' || profile.entrepreneurshipIntent === 'girisimim_var') {
      preGraduationMilestones.push({
        stage: 'Mezuniyet Öncesi',
        goal: 'Teknopark Ön Kuluçka / TÜBİTAK BİGG MVP Doğrulaması',
        impact: 'Girişim başarılı olmasa bile ürün kurucusu profili kurumsal işe alımda büyük değer üretir.',
      });
    }
    if (preGraduationMilestones.length < 3) {
      preGraduationMilestones.push({
        stage: 'Son Sınıf',
        goal: 'Kurumsal Aday Programları (MT / Young Talent) ve Sektör Referans Ağı',
        impact: 'TÜİK 14,2 aylık ortalama ilk iş bulma süresini mezuniyet öncesi teklifle sıfıra yaklaştırır.',
      });
    }
  } else {
    preGraduationMilestones.push(
      {
        stage: 'İlk 30 Gün',
        goal: 'Hedef Role Özel ATS/Portföy Yenileme ve AI Çıktılarını CV’de Sayısallaştırma',
        impact: 'Başvuru → mülakat dönüşüm oranında hızlı iyileşme sağlar.',
      },
      {
        stage: '30–90 Gün',
        goal: `${prof.coreTechUpgrades[0]} Odağında Somut Vaka ve Sektörel Sertifika`,
        impact: 'Benzer kıdemdeki adaylar arasında üst %25 dilime geçiş.',
      },
      {
        stage: '3–6 Ay',
        goal: 'Yüksek Dayanıklılıklı Hibrit/Global Rol veya Komşu Büyüyen Sektör Geçişi',
        impact: '5–10 yıllık mesleki gelecek dayanıklılığını kalıcı olarak yukarı taşır.',
      },
    );
  }

  return {
    executiveSummary,
    aiStrategicVerdict,
    passiveAiWarning,
    gpaCalibrationNote,
    abroadReadinessNote,
    roadmap: {
      first3MonthsSkills: first3MonthsSkills.slice(0, 4),
      technicalUpgrades,
      recommendedAiTools: prof.aiTools,
      concreteProjects: prof.projectIdeas,
      internshipTracks,
      preGraduationMilestones: preGraduationMilestones.slice(0, 4),
    },
  };
}

export function evaluateCareerProfile(profile: UserProfile): FullAssessmentReport {
  const statistical = runStatisticalAnalysis(profile);
  const interpretation = buildInterpretationReport(profile, statistical);
  return { statistical, interpretation };
}
