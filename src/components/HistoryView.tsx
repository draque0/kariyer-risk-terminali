import { ArrowUpRight, RotateCcw, Trash2 } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ACADEMIC_STAGE_META } from '../data/trLaborMarketData';
import type { AnalysisSnapshot, UserProfile } from '../types/assessment';

interface HistoryViewProps {
  snapshots: AnalysisSnapshot[];
  onLoadSnapshotProfile: (profile: UserProfile) => void;
  onDeleteSnapshot: (id: string) => void;
  onGoToDashboard: () => void;
}

export function HistoryView({
  snapshots,
  onLoadSnapshotProfile,
  onDeleteSnapshot,
  onGoToDashboard,
}: HistoryViewProps) {
  const chronological = [...snapshots].reverse();
  const chartData = chronological.map((s, idx) => ({
    name: `#${idx + 1} (${new Date(s.timestamp).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
    })})`,
    HedefRol: s.targetRolePlacementProbPercent,
    BeklentiUygun: s.expectationMetProbPercent,
    Rekabet: s.competitivenessScore,
    AIAdapt: s.aiAdaptationScore,
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222630] pb-4">
        <div>
          <h1 className="text-lg font-semibold text-zinc-50">Zaman İçinde Gelişim ve Analiz Karşılaştırması</h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            Yeni beceri, staj, GPA veya beklenti değişikliği yaptıkça anlık kayıt alıp önceki analizlerinle karşılaştır.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToDashboard}
          className="inline-flex items-center gap-1.5 rounded border border-[#2A2F3A] bg-[#101216] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500"
        >
          <span>Güncel Rapor</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {snapshots.length === 0 ? (
        <div className="rounded-md border border-[#222630] bg-[#101216] p-8 text-center">
          <p className="text-sm font-medium text-zinc-200">Henüz kaydedilmiş analiz bulunmuyor.</p>
          <p className="mt-1.5 text-xs text-zinc-400">
            Analiz Raporu ekranındaki <strong className="text-zinc-200">“Anlık Kayıt Al”</strong>{' '}
            butonuyla mevcut durumunu kaydedebilir, profilini güncelledikçe farkı izleyebilirsin.
          </p>
        </div>
      ) : (
        <>
          {snapshots.length >= 2 && (
            <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-400">
                  ZAMAN İÇİ GELİŞİM ({snapshots.length} KAYIT)
                </span>
                <div className="flex flex-wrap items-center gap-3 font-mono-num text-[10px]">
                  <span className="text-zinc-100">— Rekabet</span>
                  <span className="text-emerald-400">— Hedef Rol (%)</span>
                  <span className="text-amber-400">— Beklentiye Uygun (%)</span>
                </div>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="2 3" stroke="#1E222B" />
                    <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#090A0D', borderColor: '#27272a', borderRadius: '4px', fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                    />
                    <Line type="monotone" dataKey="Rekabet" stroke="#e4e4e7" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="HedefRol" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="BeklentiUygun" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-md border border-[#222630] bg-[#101216]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#222630] bg-[#0B0C10] font-mono-num text-[10px] uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Tarih</th>
                  <th className="px-4 py-2.5 font-medium">Profil / Mezuniyet</th>
                  <th className="px-4 py-2.5 font-medium">Genel</th>
                  <th className="px-4 py-2.5 font-medium">Hedef Rol</th>
                  <th className="px-4 py-2.5 font-medium">Beklentiye Uygun</th>
                  <th className="px-4 py-2.5 font-medium">Süre</th>
                  <th className="px-4 py-2.5 font-medium">Rekabet</th>
                  <th className="px-4 py-2.5 text-right font-medium">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1F27]">
                {snapshots.map((snap, idx) => {
                  const prev = snapshots[idx + 1];
                  const targetDelta = prev
                    ? snap.targetRolePlacementProbPercent - prev.targetRolePlacementProbPercent
                    : null;
                  const compDelta = prev ? snap.competitivenessScore - prev.competitivenessScore : null;

                  return (
                    <tr key={snap.id} className="hover:bg-[#14171E]">
                      <td className="px-4 py-3 font-mono-num text-[11px] text-zinc-400">
                        {new Date(snap.timestamp).toLocaleString('tr-TR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-100">{snap.professionName}</div>
                        <div className="text-[11px] text-zinc-500">
                          {snap.departmentName} · {ACADEMIC_STAGE_META[snap.academicStage].shortLabel} ({snap.graduationYear})
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono-num text-zinc-300">
                        %{snap.generalPlacementProbPercent}
                      </td>
                      <td className="px-4 py-3 font-mono-num font-semibold text-zinc-100">
                        %{snap.targetRolePlacementProbPercent}
                        {targetDelta !== null && targetDelta !== 0 && (
                          <span className={`ml-1.5 text-[10px] ${targetDelta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {targetDelta > 0 ? `+${targetDelta}` : targetDelta}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-zinc-300">
                        %{snap.expectationMetProbPercent}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-zinc-400">
                        ~{snap.estimatedSearchMonthsMedian} ay
                      </td>
                      <td className="px-4 py-3 font-mono-num font-semibold text-zinc-100">
                        {snap.competitivenessScore}
                        {compDelta !== null && compDelta !== 0 && (
                          <span className={`ml-1.5 text-[10px] ${compDelta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {compDelta > 0 ? `+${compDelta}` : compDelta}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onLoadSnapshotProfile(snap.profile)}
                            className="inline-flex items-center gap-1 rounded border border-[#272C37] bg-[#0B0C10] px-2 py-1 text-[11px] text-zinc-300 hover:border-zinc-500 hover:text-white"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Yükle</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            className="rounded border border-[#272C37] bg-[#0B0C10] p-1 text-zinc-500 hover:border-red-500/40 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
