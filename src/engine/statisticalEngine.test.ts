import { describe, expect, it } from 'vitest';
import { resolveDepartmentEntry } from '../data/catalogs/departments';
import { resolveDynamicQuestions } from '../data/catalogs/domainQuestions';
import { DEFAULT_USER_PROFILE } from '../data/defaultProfiles';
import { parseGpaInput } from './gpaParser';
import { evaluateCareerProfile } from './interpretationLayer';
import { runStatisticalAnalysis } from './statisticalEngine';

describe('GPA input bug fix (#13) — string parsing, empty vs 0, decimal separators', () => {
  it('allows completely empty string and distinguishes empty (null) from true zero (0)', () => {
    const empty = parseGpaInput('', '4');
    expect(empty.isEmpty).toBe(true);
    expect(empty.isValid).toBe(true);
    expect(empty.rawNumeric).toBeNull();
    expect(empty.normalized4).toBeNull();

    const zero = parseGpaInput('0', '4');
    expect(zero.isEmpty).toBe(false);
    expect(zero.isValid).toBe(true);
    expect(zero.rawNumeric).toBe(0);
    expect(zero.normalized4).toBe(0);
  });

  it('supports dot and comma decimals and validates 4-scale & 100-scale ranges', () => {
    expect(parseGpaInput('0.5', '4').normalized4).toBe(0.5);
    expect(parseGpaInput('2,75', '4').normalized4).toBe(2.75);
    expect(parseGpaInput('3.50', '4').normalized4).toBe(3.5);
    expect(parseGpaInput('4.5', '4').isValid).toBe(false);
    expect(parseGpaInput('85,5', '100').isValid).toBe(true);
    expect(parseGpaInput('105', '100').isValid).toBe(false);
  });
});

describe('10 Mandatory User Scenarios (Section 15)', () => {
  it('Scenario 1: 1st-year Medicine student — no clinical question, no Python question, no internship penalty, 2030 graduation', () => {
    const q = resolveDynamicQuestions('medicine_health', 'medicine_health', 'sinif_1');
    const qIds = q.questions.map((x) => x.id);
    expect(qIds).not.toContain('med_clinical'); // 1. sınıftan klinik deneyim beklenmez
    expect(qIds.some((id) => id.startsWith('cs_'))).toBe(false); // Python/yazılım sorulmaz

    const res = runStatisticalAnalysis({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_1',
      departmentId: 'tip',
      targetProfessionId: 'clinical_physician',
      targetSectorIds: ['saglik_teknolojileri', 'kamu'],
      internshipExperience: 'yok',
      workGeography: 'turkiye',
    });
    expect(res.estimatedGraduationYear).toBe(2030);
    const internAttr = res.attributions.competitiveness.find((a) => a.id === 'comp_intern');
    expect(internAttr?.delta).toBe(0);
  });

  it('Scenario 2: Final-year Medicine student — clinical & specialty questions active, high placement, 2027 graduation', () => {
    const q = resolveDynamicQuestions('medicine_health', 'medicine_health', 'sinif_5_plus');
    const qIds = q.questions.map((x) => x.id);
    expect(qIds).toContain('med_clinical');
    expect(qIds).toContain('med_specialty_readiness');

    const res = runStatisticalAnalysis({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_5_plus',
      departmentId: 'tip',
      targetProfessionId: 'clinical_physician',
      targetSectorIds: ['saglik_teknolojileri', 'kamu'],
      workGeography: 'turkiye',
      domainAnswers: {
        med_literature: 78,
        med_research: 82,
        med_ai_cdss: 76,
        med_clinical: 98,
        med_specialty_readiness: 84,
      },
      internshipExperience: 'uzun_donem_veya_2_plus',
      expectedStartSalaryRaw: '85000',
    });
    expect(res.estimatedGraduationYear).toBe(2027);
    expect(res.generalPlacementProbPercent).toBeGreaterThanOrEqual(70);
    expect(res.aiAutomationRiskPercent).toBeLessThan(30);
  });

  it('Scenario 3: 1st-year CS student — no architecture prerequisite, 2030 graduation, wider horizon uncertainty', () => {
    const q = resolveDynamicQuestions('cs_software', 'cs_software', 'sinif_1');
    expect(q.questions.map((x) => x.id)).not.toContain('cs_architecture');

    const res = runStatisticalAnalysis({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_1',
      departmentId: 'bilgisayar_muhendisligi',
      targetProfessionId: 'software_engineer',
      targetSectorIds: ['yazilim'],
      internshipExperience: 'yok',
      workGeography: 'turkiye',
    });
    expect(res.estimatedGraduationYear).toBe(2030);
    expect(res.confidence.marginOfError).toBeGreaterThanOrEqual(11);
  });

  it('Scenario 4: Final-year CS student — architecture included, strong portfolio boosts target placement over 1st-year baseline', () => {
    const q = resolveDynamicQuestions('cs_software', 'cs_software', 'sinif_4');
    expect(q.questions.map((x) => x.id)).toContain('cs_architecture');

    const res = runStatisticalAnalysis({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_4',
      departmentId: 'bilgisayar_muhendisligi',
      targetProfessionId: 'software_engineer',
      targetSectorIds: ['yazilim', 'yapay_zeka'],
      workGeography: 'turkiye',
      domainAnswers: { cs_languages: 98, cs_dsa: 80, cs_git_projects: 98, cs_ai_dev: 98, cs_architecture: 80 },
      technicalSkillLevel: 5,
      internshipExperience: 'uzun_donem_veya_2_plus',
      projectExperience: 'uretim_veya_yarisma_3_plus',
      portfolioLevel: 'guclu_referansli',
      aiPurpose: 'aktif_is_uretimi',
      aiAutomationSkill: 'ozel_sistem_kodlama',
      aiProjectBuilt: 'coklu_veya_canli_proje',
      expectedStartSalaryRaw: '58000',
    });
    expect(res.estimatedGraduationYear).toBe(2027);
    expect(res.competitivenessScore).toBeGreaterThanOrEqual(75);
    expect(res.targetRolePlacementProbPercent).toBeGreaterThanOrEqual(60);
  });

  it('Scenario 5: Industrial Engineering targeting Quantitative Analyst in Finance — independent dept/role/sector + cross-field bridge', () => {
    const report = evaluateCareerProfile(DEFAULT_USER_PROFILE);
    expect(report.statistical.matchedDepartmentName).toBe('Endüstri Mühendisliği');
    expect(report.statistical.matchedProfessionName).toBe('Quantitative Analyst');
    expect(report.statistical.primarySectorName).toBe('Fintech');
    expect(report.interpretation.crossFieldBridgeNote).toContain('Endüstri Mühendisliği');
    expect(report.interpretation.crossFieldBridgeNote).toContain('Quantitative Analyst');
  });

  it('Scenario 6: Law student targeting Tech Law — legal questions only, no coding questions, KVKK/AI roadmap', () => {
    const q = resolveDynamicQuestions('law', 'law', 'sinif_3');
    const ids = q.questions.map((x) => x.id);
    expect(ids).toContain('law_research');
    expect(ids).toContain('law_ai_tools');
    expect(ids.some((id) => id.startsWith('cs_'))).toBe(false);

    const report = evaluateCareerProfile({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_3',
      departmentId: 'hukuk',
      targetProfessionId: 'tech_privacy_lawyer',
      targetSectorIds: ['danismanlik', 'yazilim'],
      workGeography: 'turkiye',
      domainAnswers: { law_research: 82, law_drafting: 82, law_english_terms: 80, law_ai_tools: 80 },
    });
    expect(report.interpretation.aiDomainNarrative).toContain('KVKK');
  });

  it('Scenario 7: Graduated active job seeker — low interview conversion penalizes placement realistically', () => {
    const res = runStatisticalAnalysis({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'mezun',
      educationStatus: 'mezun',
      departmentId: 'isletme',
      targetProfessionId: 'marketing_specialist',
      targetSectorIds: ['eticaret'],
      workGeography: 'turkiye',
      isActivelySearching: true,
      applicationsLast3Months: 40,
      interviewsLast3Months: 1,
    });
    expect(res.estimatedGraduationYear).toBe(2026);
    expect(res.attributions.targetPlacement.some((a) => a.id === 'tp_funnel' && a.delta < 0)).toBe(true);
  });

  it('Scenario 8: Strict preference for only large international companies narrows pool & lowers expectation-met probability', () => {
    const flexible = evaluateCareerProfile({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_4',
      workGeography: 'turkiye',
      companyPreferences: ['buyuk_uluslararasi', 'buyuk_yerli', 'orta_olcekli', 'hizli_buyuyen_teknoloji', 'startup'],
      companyPreferenceStrictness: 'esnek',
    });
    const ultraStrict = evaluateCareerProfile({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_4',
      workGeography: 'turkiye',
      companyPreferences: ['buyuk_uluslararasi'],
      companyPreferenceStrictness: 'cok_kati',
    });

    expect(ultraStrict.statistical.companyPoolCoveragePercent).toBeLessThan(25);
    expect(ultraStrict.statistical.expectationMetProbPercent).toBeLessThan(
      flexible.statistical.expectationMetProbPercent,
    );
    expect(ultraStrict.interpretation.expectationRealityFindings.length).toBeGreaterThan(0);
  });

  it('Scenario 9: Salary expectation far above sector median lowers expectation-met probability & triggers advice', () => {
    const realistic = evaluateCareerProfile({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_4',
      workGeography: 'turkiye',
      targetProfessionId: 'financial_analyst',
      targetSectorIds: ['finans_bankacilik'],
      expectedStartSalaryRaw: '50000',
      salaryFlexibility: 'esnek',
    });
    const inflated = evaluateCareerProfile({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_4',
      workGeography: 'turkiye',
      targetProfessionId: 'financial_analyst',
      targetSectorIds: ['finans_bankacilik'],
      expectedStartSalaryRaw: '150000',
      salaryFlexibility: 'cok_kati',
      acceptsBelowMarketForExp: false,
    });

    expect(inflated.statistical.userSalaryRatioToMarket!).toBeGreaterThan(2.0);
    expect(inflated.statistical.expectationMetProbPercent).toBeLessThan(
      realistic.statistical.expectationMetProbPercent,
    );
    expect(inflated.interpretation.expectationRealityFindings.some((s) => s.includes('maaş'))).toBe(true);
  });

  it('Scenario 10: High AI usage with weak technical skills does not inflate competitiveness or target probability', () => {
    const report = evaluateCareerProfile({
      ...DEFAULT_USER_PROFILE,
      academicStage: 'sinif_4',
      departmentId: 'bilgisayar_muhendisligi',
      targetProfessionId: 'software_engineer',
      targetSectorIds: ['yazilim'],
      workGeography: 'turkiye',
      technicalSkillLevel: 1,
      domainAnswers: { cs_languages: 15, cs_dsa: 20, cs_git_projects: 15, cs_ai_dev: 45, cs_architecture: 20 },
      aiFrequency: 'her_gun',
      aiPurpose: 'aktif_is_uretimi',
      aiAutomationSkill: 'no_code_api',
      aiDomainApplication: 'duzenli_uyguluyorum',
      aiProjectBuilt: 'tamamlanmis_1_proje',
    });

    expect(report.statistical.competitivenessScore).toBeLessThan(55);
    expect(report.interpretation.passiveAiWarning).toContain('Dengesizliği');
    expect(report.statistical.generalPlacementProbPercent).toBeGreaterThanOrEqual(
      report.statistical.targetRolePlacementProbPercent,
    );
    expect(report.statistical.targetRolePlacementProbPercent).toBeGreaterThanOrEqual(
      report.statistical.expectationMetProbPercent,
    );
  });

  it('Maps manually typed department to closest catalog entry transparently', () => {
    const matched = resolveDepartmentEntry('diger_bolum', 'Biyomühendislik ve Genetik');
    expect(matched.isApproximate).toBe(true);
    expect(matched.displayLabel).toContain('Eşleşen Kategori');
  });
});
