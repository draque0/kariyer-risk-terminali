import type { AnalysisSnapshot, StatisticalAnalysisOutput, UserProfile } from '../types/assessment';

const PROFILE_STORAGE_KEY = 'kariyer_terminal_profile_v3';
const HISTORY_STORAGE_KEY = 'kariyer_terminal_snapshots_v3';

export function loadSavedProfile(fallback: UserProfile): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSnapshots(): AnalysisSnapshot[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSnapshot(
  profile: UserProfile,
  stats: StatisticalAnalysisOutput,
  customLabel?: string,
): AnalysisSnapshot[] {
  const existing = loadSnapshots();

  const snapshot: AnalysisSnapshot = {
    id: `snap_${Date.now()}`,
    timestamp: new Date().toISOString(),
    label:
      customLabel?.trim() ||
      profile.profileLabel?.trim() ||
      `${stats.matchedDepartmentName} → ${stats.matchedProfessionName}`,
    academicStage: profile.academicStage,
    graduationYear: stats.estimatedGraduationYear,
    departmentName: stats.matchedDepartmentName,
    professionName: stats.matchedProfessionName,
    generalPlacementProbPercent: stats.generalPlacementProbPercent,
    targetRolePlacementProbPercent: stats.targetRolePlacementProbPercent,
    expectationMetProbPercent: stats.expectationMetProbPercent,
    estimatedSearchMonthsMedian: stats.estimatedSearchMonthsMedian,
    aiAutomationRiskPercent: stats.aiAutomationRiskPercent,
    aiAdaptationScore: stats.aiAdaptationScore,
    competitivenessScore: stats.competitivenessScore,
    careerFutureScore: stats.careerFutureScore,
    profile: structuredClone(profile),
  };

  const next = [snapshot, ...existing].slice(0, 25);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function deleteSnapshot(id: string): AnalysisSnapshot[] {
  const next = loadSnapshots().filter((s) => s.id !== id);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
