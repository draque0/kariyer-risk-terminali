import { useEffect, useState } from 'react';
import { Activity, Clock, Download, FileSpreadsheet, SlidersHorizontal } from 'lucide-react';
import { ACADEMIC_STAGE_META, DATASET_META } from '../data/trLaborMarketData';
import type { AcademicStage } from '../types/assessment';

export type TerminalView = 'overview' | 'survey' | 'dashboard' | 'history';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface TopTerminalBarProps {
  activeView: TerminalView;
  onNavigate: (view: TerminalView) => void;
  academicStage: AcademicStage;
  snapshotCount: number;
}

export function TopTerminalBar({
  activeView,
  onNavigate,
  academicStage,
  snapshotCount,
}: TopTerminalBarProps) {
  const stageMeta = ACADEMIC_STAGE_META[academicStage];
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.location.protocol === 'file:';
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
      setIsInstalled(true);
    }
  };

  const navItems: { id: TerminalView; label: string; icon: typeof Activity; badge?: number }[] = [
    { id: 'overview', label: 'Başlangıç', icon: Activity },
    { id: 'survey', label: 'Profil & Anket', icon: SlidersHorizontal },
    { id: 'dashboard', label: 'Analiz Raporu', icon: FileSpreadsheet },
    { id: 'history', label: 'Gelişim', icon: Clock, badge: snapshotCount > 0 ? snapshotCount : undefined },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#222630] bg-[#090A0D]">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded border border-zinc-700 bg-zinc-900 font-mono-num text-[11px] font-bold text-zinc-100">
            KR
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-zinc-100">
              Kariyer Risk Terminali
            </span>
            <span className="hidden font-mono-num text-[10px] text-zinc-500 md:inline">
              v{DATASET_META.version}
            </span>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-0.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-zinc-800 text-zinc-50'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="rounded bg-zinc-700 px-1.5 py-0.2 font-mono-num text-[10px] text-zinc-200">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Context Meta & PWA Install Button */}
        <div className="flex items-center gap-2">
          {!isInstalled && installPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 rounded bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              <Download className="h-3 w-3" />
              <span>Uygulamayı Yükle</span>
            </button>
          )}
          <span className="hidden rounded border border-[#222630] bg-[#101216] px-2 py-0.5 font-mono-num text-[10px] uppercase tracking-wider text-zinc-400 lg:inline">
            MOD: {stageMeta.shortLabel}
          </span>
        </div>
      </div>
    </header>
  );
}
