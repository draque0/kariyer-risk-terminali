import { describe, expect, it } from 'vitest';
import { DEFAULT_STUDENT_PROFILE, PRESET_PROFILES } from '../data/defaultProfiles';
import { evaluateCareerProfile } from './interpretationLayer';
import { normalizeGpaTo4, runStatisticalAnalysis } from './statisticalEngine';

describe('Student-first career risk & AI adaptation statistical engine', () => {
  it('normalizes 4-scale and 100-scale GPA accurately and handles unknown scale transparently', () => {
    expect(normalizeGpaTo4(3.45, '4')).toBe(3.45);
    expect(normalizeGpaTo4(75, '100')).toBeCloseTo(2.5, 2);
    expect(normalizeGpaTo4(100, '100')).toBe(4.0);
    expect(normalizeGpaTo4(85, 'diger')).toBeNull();
  });

  it('strictly separates daily passive AI usage from productive AI builders', () => {
    const passiveDaily = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      aiFrequency: 'her_gun',
      aiPurpose: 'sadece_bilgi_ozet',
      aiAutomationSkill: 'hayir',
      aiDomainApplication: 'hayir',
      aiProjectBuilt: 'hayir',
      aiLearningHoursWeekly: '0',
    });

    const activeBuilder = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      aiFrequency: 'haftada_birkac',
      aiPurpose: 'aktif_is_uretimi',
      aiAutomationSkill: 'ozel_sistem_kodlama',
      aiDomainApplication: 'is_akisi_tasarliyorum',
      aiProjectBuilt: 'coklu_veya_canli_proje',
      aiLearningHoursWeekly: '6_plus',
    });

    expect(passiveDaily.aiAdaptationScore).toBeLessThanOrEqual(34);
    expect(passiveDaily.aiAdaptationTier).toBe('Pasif Kullanıcı');
    expect(activeBuilder.aiAdaptationScore).toBeGreaterThanOrEqual(80);
    expect(activeBuilder.aiAdaptationTier).toBe('Üretken Öncü');

    const report = evaluateCareerProfile(PRESET_PROFILES[1].profile);
    expect(report.interpretation.passiveAiWarning).not.toBeNull();
  });

  it('does not penalize 1st-year students for lacking internship experience', () => {
    const firstYearNoIntern = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      academicStage: 'sinif_1',
      internshipExperience: 'yok',
    });
    const fourthYearNoIntern = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      academicStage: 'sinif_4',
      internshipExperience: 'yok',
    });

    const firstYearInternAttr = firstYearNoIntern.attributions.competitiveness.find(
      (a) => a.id === 'comp_intern',
    );
    const fourthYearInternAttr = fourthYearNoIntern.attributions.competitiveness.find(
      (a) => a.id === 'comp_intern',
    );

    expect(firstYearInternAttr?.delta).toBe(0);
    expect(fourthYearInternAttr!.delta).toBeLessThan(0);
    expect(firstYearNoIntern.postGraduationPlacementPercent).not.toBeNull();
    expect(firstYearNoIntern.postGraduationPlacementPercent!).toBeGreaterThan(
      firstYearNoIntern.jobPlacement6MonthPercent,
    );
  });

  it('evaluates GPA relative to department academic difficulty and university strictness', () => {
    const hardDeptSameGpa = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      universityTierId: 'top_research',
      universityName: 'ODTÜ',
      departmentId: 'elektrik_makine_havacilik',
      gpaValue: 3.05,
    });
    const easierDeptSameGpa = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      universityTierId: 'standard_public_foundation',
      universityName: 'Örnek Üniversitesi',
      departmentId: 'iletisim_tasarim',
      gpaValue: 3.05,
    });

    expect(hardDeptSameGpa.difficultyAdjustedGpaScore).toBeGreaterThan(
      easierDeptSameGpa.difficultyAdjustedGpaScore,
    );
  });

  it('marks unmapped department peer comparison as limited data without fake percentiles', () => {
    const unmapped = runStatisticalAnalysis({
      ...DEFAULT_STUDENT_PROFILE,
      departmentId: 'diger_bolum',
      targetProfessionId: 'diger_hedef_rol',
    });

    const deptCohort = unmapped.peerComparisons.find((p) => p.id === 'department');
    expect(deptCohort?.dataSufficiency).toBe('Sınırlı Veri');
    expect(deptCohort?.percentileEstimate).toBeNull();
    expect(unmapped.overallConfidence.marginOfError).toBeGreaterThanOrEqual(8);
  });

  it('produces all 3 separate AI indicators and 5-10 year future subscores', () => {
    const result = evaluateCareerProfile(DEFAULT_STUDENT_PROFILE);
    expect(result.statistical.aiAutomationRiskPercent).toBeLessThan(
      result.statistical.aiTransformationRiskPercent,
    );
    expect(result.statistical.aiOpportunityScore).toBeGreaterThan(70);
    expect(result.statistical.futureSubscores.newRoleCreationPotential).toBeGreaterThan(80);
    expect(result.interpretation.roadmap.recommendedAiTools.length).toBeGreaterThan(0);
    expect(result.interpretation.roadmap.concreteProjects.length).toBeGreaterThan(0);
  });
});
