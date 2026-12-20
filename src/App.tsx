import { useEffect, useMemo, useState } from 'react';
import { AnalyticalDashboard } from './components/AnalyticalDashboard';
import { DynamicSurvey } from './components/DynamicSurvey';
import { HistoryView } from './components/HistoryView';
import { OverviewEntry } from './components/OverviewEntry';
import { TopTerminalBar, type TerminalView } from './components/TopTerminalBar';
import { DEFAULT_STUDENT_PROFILE } from './data/defaultProfiles';
import {
  deleteSnapshot,
  loadSavedProfile,
  loadSnapshots,
  saveProfile,
  saveSnapshot,
} from './engine/historyStore';
import { evaluateCareerProfile } from './engine/interpretationLayer';
import type { AnalysisSnapshot, UserProfile } from './types/assessment';

export default function App() {
  const [view, setView] = useState<TerminalView>('overview');
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadSavedProfile(DEFAULT_STUDENT_PROFILE),
  );
  const [snapshots, setSnapshots] = useState<AnalysisSnapshot[]>(() => loadSnapshots());

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const report = useMemo(() => evaluateCareerProfile(profile), [profile]);

  const handleSaveSnapshot = () => {
    const next = saveSnapshot(profile, report.statistical);
    setSnapshots(next);
  };

  const handleDeleteSnapshot = (id: string) => {
    setSnapshots(deleteSnapshot(id));
  };

  const handleLoadPreset = (presetProfile: UserProfile) => {
    setProfile(presetProfile);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090A0D] text-zinc-100">
      <TopTerminalBar
        activeView={view}
        onNavigate={(next) => {
          setView(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        academicStage={profile.academicStage}
        snapshotCount={snapshots.length}
      />

      <main className="pb-16">
        {view === 'overview' && (
          <OverviewEntry
            onStartSurvey={() => {
              setView('survey');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLoadPreset={handleLoadPreset}
          />
        )}

        {view === 'survey' && (
          <DynamicSurvey
            profile={profile}
            onChange={setProfile}
            onComplete={() => {
              setView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCancel={() => setView('overview')}
          />
        )}

        {view === 'dashboard' && (
          <AnalyticalDashboard
            profile={profile}
            report={report}
            onEditProfile={() => {
              setView('survey');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSaveSnapshot={handleSaveSnapshot}
          />
        )}

        {view === 'history' && (
          <HistoryView
            snapshots={snapshots}
            onLoadSnapshotProfile={(loaded) => {
              setProfile(loaded);
              setView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteSnapshot={handleDeleteSnapshot}
            onGoToDashboard={() => setView('dashboard')}
          />
        )}
      </main>
    </div>
  );
}
