import { useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  GitBranch,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ACADEMIC_STAGE_META,
  DATA_SOURCES_CATALOG,
} from '../data/trLaborMarketData';
import type {
  FactorAttribution,
  FullAssessmentReport,
  PeerComparisonGroup,
  UserProfile,
} from '../types/assessment';

interface AnalyticalDashboardProps {
  profile: UserProfile;
  report: FullAssessmentReport;
  onEditProfile: () => void;
  onSaveSnapshot: () => void;
}

type AttributionTab =
  | 'targetPlacement'
  | 'expectationAlignment'
  | 'competitiveness'
  | 'domainReadiness'
  | 'aiAdaptation';

function scoreColor(score: number, invert = false): string {
  const eff = invert ? 100 - score : score;
  if (eff >= 68) return 'text-emerald-400';
  if (eff >= 45) return 'text-amber-400';
  return 'text-red-400';
}

function barColor(score: number, invert = false): string {
  const eff = invert ? 100 - score : score;
  if (eff >= 68) return 'bg-emerald-500';
  if (eff >= 45) return 'bg-amber-500';
  return 'bg-red-500';
}

export function AnalyticalDashboard({
  profile,
  report,
  onEditProfile,
  onSaveSnapshot,
}: AnalyticalDashboardProps) {
  const { statistical: stats, interpretation: interp } = report;
  const [attrTab, setAttrTab] = useState<AttributionTab>('targetPlacement');
  const [selectedCohortId, setSelectedCohortId] =
    useState<PeerComparisonGroup['id']>('department');
  const [savedNotice, setSavedNotice] = useState(false);

  const stageMeta = ACADEMIC_STAGE_META[profile.academicStage];
  const activeAttributions: FactorAttribution[] = stats.attributions[attrTab];
  const selectedCohort =
    stats.peerComparisons.find((c) => c.id === selectedCohortId) ?? stats.peerComparisons[0];

  const cohortChartData = [
    { metric: 'Rekabet Gücü', Sen: selectedCohort.userCompetitiveness, Referans: selectedCohort.peerCompetitiveness },
    { metric: 'AI Adaptasyon', Sen: selectedCohort.userAiAdaptation, Referans: selectedCohort.peerAiAdaptation },
    { metric: 'Hedef Rol (%)', Sen: selectedCohort.userTargetProb, Referans: selectedCohort.peerTargetProb },
  ];

  const handleSave = () => {
    onSaveSnapshot();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const futureRows = [
    { label: 'İstihdam Potansiyeli (5–10 Yıl)', value: stats.futureSubscores.employmentPotential },
    { label: 'Maaş Gelişim Potansiyeli', value: stats.futureSubscores.salaryGrowthPotential },
    { label: 'AI Karşısında Dayanıklılık', value: stats.futureSubscores.aiResilience },
    { label: 'Sektörel Büyüme Hızı', value: stats.futureSubscores.sectorGrowth },
    { label: 'Yeni İş Alanı Oluşturma İhtimali', value: stats.futureSubscores.newRoleCreationPotential },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* ================================================================ */}
      {/* TOP CONTEXT HEADER                                               */}
      {/* ================================================================ */}
      <div className="flex flex-col justify-between gap-4 rounded-md border border-[#222630] bg-[#101216] p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
            <span className="rounded border border-[#2A2F3A] bg-[#0B0C10] px-2 py-0.5 text-zinc-200">
              {stageMeta.label}
            </span>
            <span>MEZUNİYET: {stats.estimatedGraduationYear}</span>
            <span>·</span>
            <span
              className={
                stats.confidence.level === 'Yüksek'
                  ? 'text-emerald-400'
                  : stats.confidence.level === 'Orta'
                    ? 'text-amber-400'
                    : 'text-red-400'
              }
            >
              GÜVEN: {stats.confidence.level} (%{stats.confidence.score} · ±{stats.confidence.marginOfError}p)
            </span>
            <span>·</span>
            <span>VERİ: {stats.confidence.dataDate}</span>
          </div>

          <h1 className="mt-2 text-lg font-semibold text-zinc-50 sm:text-xl">
            {stats.matchedProfessionName}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            {profile.universityName.trim() ? `${profile.universityName} · ` : ''}
            {stats.matchedDepartmentName} · Birincil Sektör: {stats.primarySectorName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded border border-[#2A2F3A] bg-[#14171E] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500"
          >
            {savedNotice ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Geçmişe Kaydedildi</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>Anlık Kayıt Al</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-1.5 rounded bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Profili Güncelle</span>
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 8 PRIMARY KPI GRID (2x4 BLOOMBERG/LINEAR HAIRLINE MATRIX)        */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 divide-y divide-[#222630] rounded-md border border-[#222630] bg-[#101216] sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
        {/* KPI 1: Genel İş Bulma Olasılığı */}
        <button
          type="button"
          onClick={() => setAttrTab('targetPlacement')}
          className="flex flex-col justify-between p-4 text-left transition-colors hover:bg-[#14171E]"
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>GENEL İŞ BULMA ({stats.estimatedGraduationYear})</span>
              <span>±{stats.confidence.marginOfError}p</span>
            </div>
            <div className={`mt-2 font-mono-num text-2xl font-bold ${scoreColor(stats.generalPlacementProbPercent)}`}>
              %{stats.generalPlacementProbPercent}
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Mezuniyet sonrası 6 ayda herhangi bir uygun pozisyonda işe girme olasılığı (Baz senaryo).
          </p>
        </button>

        {/* KPI 2: Hedef Pozisyonda İşe Girme */}
        <button
          type="button"
          onClick={() => setAttrTab('targetPlacement')}
          className={`flex flex-col justify-between border-t-2 p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'targetPlacement' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-transparent'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>HEDEF POZİSYONDA İŞE GİRME</span>
              <span>6 AY</span>
            </div>
            <div className={`mt-2 font-mono-num text-2xl font-bold ${scoreColor(stats.targetRolePlacementProbPercent)}`}>
              %{stats.targetRolePlacementProbPercent}
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Doğrudan hedeflediğin spesifik rol kategorisinde işe girme olasılığı (seçicilik dahil).
          </p>
        </button>

        {/* KPI 3: Beklentileri Karşılayan İş */}
        <button
          type="button"
          onClick={() => setAttrTab('expectationAlignment')}
          className={`flex flex-col justify-between border-t-2 p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'expectationAlignment' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-transparent'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>BEKLENTİYİ KARŞILAYAN İŞ</span>
              <span>UYUM: {stats.expectationRealismScore}/100</span>
            </div>
            <div className={`mt-2 font-mono-num text-2xl font-bold ${scoreColor(stats.expectationMetProbPercent)}`}>
              %{stats.expectationMetProbPercent}
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Maaş beklentisi, şirket büyüklüğü kısıtı ve çalışma koşulunla örtüşen teklif olasılığı.
          </p>
        </button>

        {/* KPI 4: Tahmini İş Arama Süresi (Survival) */}
        <button
          type="button"
          onClick={() => setAttrTab('targetPlacement')}
          className="flex flex-col justify-between p-4 text-left transition-colors hover:bg-[#14171E]"
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>TAHMİNİ İŞ ARAMA SÜRESİ</span>
              <span>SURVIVAL</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 font-mono-num">
              <span className="text-2xl font-bold text-zinc-100">
                {stats.estimatedSearchMonthsRange[0]}–{stats.estimatedSearchMonthsRange[1]}
              </span>
              <span className="text-xs text-zinc-400">ay</span>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Exponential Hazard modeline göre medyan yerleşme süresi: ~{stats.estimatedSearchMonthsMedian} ay.
          </p>
        </button>

        {/* KPI 5: AI Otomasyon Riski */}
        <button
          type="button"
          onClick={() => setAttrTab('aiAdaptation')}
          className="flex flex-col justify-between border-t border-[#222630] p-4 text-left transition-colors hover:bg-[#14171E]"
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>AI OTOMASYON RİSKİ</span>
              <span>DÖNÜŞÜM: %{stats.aiTransformationRiskPercent}</span>
            </div>
            <div className={`mt-2 font-mono-num text-2xl font-bold ${scoreColor(stats.aiAutomationRiskPercent, true)}`}>
              %{stats.aiAutomationRiskPercent}
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Görev otomasyon payı (ILO/OECD). AI Fırsat Skoru: {stats.aiOpportunityScore}/100.
          </p>
        </button>

        {/* KPI 6: AI Adaptasyon Skoru */}
        <button
          type="button"
          onClick={() => setAttrTab('aiAdaptation')}
          className={`flex flex-col justify-between border-t p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'aiAdaptation' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-[#222630]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>AI ADAPTASYON SKORU</span>
              <span>{stats.aiAdaptationTier}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1 font-mono-num">
              <span className={`text-2xl font-bold ${scoreColor(stats.aiAdaptationScore)}`}>
                {stats.aiAdaptationScore}
              </span>
              <span className="text-xs text-zinc-500">/100</span>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Kullanım sıklığı değil; mesleğe özgü üretim, otomasyon ve proje kapasitesi.
          </p>
        </button>

        {/* KPI 7: Rekabet Gücü */}
        <button
          type="button"
          onClick={() => setAttrTab('competitiveness')}
          className={`flex flex-col justify-between border-t p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'competitiveness' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-[#222630]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>REKABET GÜCÜ</span>
              <span>{stats.competitivenessBand}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1 font-mono-num">
              <span className={`text-2xl font-bold ${scoreColor(stats.competitivenessScore)}`}>
                {stats.competitivenessScore}
              </span>
              <span className="text-xs text-zinc-500">/100</span>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            Alan yetkinliği ({stats.domainReadinessScore}/100), GPA, dil, staj ve AI adaptasyon bileşimi.
          </p>
        </button>

        {/* KPI 8: Mesleki Gelecek Skoru */}
        <button
          type="button"
          onClick={() => setAttrTab('domainReadiness')}
          className={`flex flex-col justify-between border-t p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'domainReadiness' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-[#222630]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase text-zinc-400">
              <span>MESLEKİ GELECEK (5–10Y)</span>
              <span>{stats.careerFutureBand}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1 font-mono-num">
              <span className={`text-2xl font-bold ${scoreColor(stats.careerFutureScore)}`}>
                {stats.careerFutureScore}
              </span>
              <span className="text-xs text-zinc-500">/100</span>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-zinc-500">
            İstihdam, reel maaş büyümesi, AI dayanıklılığı ve yeni rol oluşturma potansiyeli.
          </p>
        </button>
      </div>

      {/* Diagnostic Notices */}
      <div className="space-y-2.5">
        <div className="rounded-md border border-[#222630] bg-[#101216] px-4 py-3 text-xs leading-relaxed text-zinc-300">
          <span className="mr-2 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            GERÇEKÇİ KONUM ÖZETİ
          </span>
          {interp.directRealityAssessment}
        </div>

        {interp.crossFieldBridgeNote && (
          <div className="flex items-start gap-2.5 rounded-md border border-[#2A2F3A] border-l-2 border-l-zinc-300 bg-[#101216] px-4 py-3 text-xs leading-relaxed text-zinc-300">
            <GitBranch className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <span>{interp.crossFieldBridgeNote}</span>
          </div>
        )}

        {interp.passiveAiWarning && (
          <div className="flex items-start gap-2.5 rounded-md border border-amber-500/30 border-l-2 border-l-amber-400 bg-[#14120E] px-4 py-3 text-xs leading-relaxed text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{interp.passiveAiWarning}</span>
          </div>
        )}

        {interp.expectationRealityFindings.length > 0 && (
          <div className="rounded-md border border-red-500/25 border-l-2 border-l-red-400 bg-[#150F10] px-4 py-3 text-xs leading-relaxed text-red-200">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-red-300">
              BEKLENTİ – PİYASA GERÇEKÇİLİĞİ BULGULARI
            </div>
            <ul className="mt-1.5 space-y-1">
              {interp.expectationRealityFindings.map((f, i) => (
                <li key={i}>• {f}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ================================================================ */}
      {/* 3-SCENARIO × 3-TIME-HORIZON PROJECTION MATRIX (SECTION 7 & 9)    */}
      {/* ================================================================ */}
      <section className="rounded-md border border-[#222630] bg-[#101216]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222630] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Mezuniyet Yılı ({stats.estimatedGraduationYear}) ve 3 Senaryolu Projeksiyon Matrisi
            </h2>
            <p className="text-[11px] text-zinc-500">
              Bugünkü konum ({stats.currentYear}), mezuniyet dönemi ({stats.estimatedGraduationYear}) ve mezuniyet + 3–5 yıl ({stats.estimatedGraduationYear + 4}) karşılaştırması
            </p>
          </div>
          <span className="font-mono-num text-[10px] text-zinc-400">
            BELİRSİZLİK BANDI: ±{stats.confidence.marginOfError} PUAN
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#222630] bg-[#0B0C10] font-mono-num text-[10px] uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Senaryo</th>
                <th className="px-4 py-2.5 font-medium">Bugün ({stats.currentYear})</th>
                <th className="px-4 py-2.5 font-medium">Mezuniyet · Genel</th>
                <th className="px-4 py-2.5 font-medium">Mezuniyet · Hedef Rol</th>
                <th className="px-4 py-2.5 font-medium">Beklentiye Uygun</th>
                <th className="px-4 py-2.5 font-medium">Arama Süresi</th>
                <th className="px-4 py-2.5 font-medium">Mezuniyet +3–5Y</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1F27]">
              {stats.scenarios.map((sc) => {
                const isBase = sc.id === 'baz';
                return (
                  <tr key={sc.id} className={isBase ? 'bg-[#14171E]' : ''}>
                    <td className="px-4 py-3 font-semibold text-zinc-100">
                      {sc.label}
                      {isBase && (
                        <span className="ml-2 rounded border border-zinc-600 px-1.5 py-0.5 font-mono-num text-[9px] text-zinc-300">
                          ANA
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-zinc-300">%{sc.todayGeneralProb}</td>
                    <td className="px-4 py-3 font-mono-num font-semibold text-zinc-100">
                      %{sc.graduationGeneralProb}
                    </td>
                    <td className={`px-4 py-3 font-mono-num font-semibold ${scoreColor(sc.graduationTargetRoleProb)}`}>
                      %{sc.graduationTargetRoleProb}
                    </td>
                    <td className={`px-4 py-3 font-mono-num ${scoreColor(sc.graduationExpectationMetProb)}`}>
                      %{sc.graduationExpectationMetProb}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-zinc-300">
                      {sc.estimatedSearchMonthsMin}–{sc.estimatedSearchMonthsMax} ay
                    </td>
                    <td className="px-4 py-3 font-mono-num text-zinc-200">{sc.postGrad3to5YScore}/100</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Transparent Scenario Assumptions */}
        <div className="grid grid-cols-1 divide-y divide-[#1D2028] border-t border-[#222630] bg-[#0B0C10] md:grid-cols-3 md:divide-x md:divide-y-0">
          {stats.scenarios.map((sc) => (
            <div key={sc.id} className="p-3.5 text-[11px]">
              <div className="font-mono-num text-[10px] font-semibold uppercase text-zinc-400">
                {sc.label} Varsayımları
              </div>
              <ul className="mt-1.5 space-y-1 text-zinc-400">
                {sc.assumptions.map((a, idx) => (
                  <li key={idx}>• {a}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================ */}
      {/* FACTOR ATTRIBUTION + 3x AI IMPACT & 5-10Y BREAKDOWN              */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-md border border-[#222630] bg-[#101216] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222630] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Faktör Ayrıştırması (Puanlar Nereden Geliyor?)
              </h2>
              <p className="text-[11px] text-zinc-500">
                Her metriğin alt ağırlıklarını ve piyasa dayanağını incele
              </p>
            </div>
            <div className="flex flex-wrap gap-1 rounded border border-[#222630] bg-[#090A0D] p-0.5">
              {(
                [
                  { id: 'targetPlacement', label: 'Hedef İş' },
                  { id: 'expectationAlignment', label: 'Beklenti' },
                  { id: 'domainReadiness', label: 'Alan Soruları' },
                  { id: 'competitiveness', label: 'Rekabet' },
                  { id: 'aiAdaptation', label: 'AI Adapt.' },
                ] as { id: AttributionTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAttrTab(t.id)}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    attrTab === t.id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#1C1F27]">
            {activeAttributions.map((item) => {
              const positive = item.delta >= 0;
              const widthPct = Math.min(100, Math.max(8, Math.abs(item.delta) * 4.5));
              return (
                <div key={item.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-zinc-100">{item.label}</span>
                      <span className="rounded border border-[#222630] bg-[#090A0D] px-1.5 py-0.5 font-mono-num text-[10px] text-zinc-500">
                        {item.sourceTag}
                      </span>
                    </div>
                    <span
                      className={`font-mono-num text-xs font-semibold ${
                        item.delta > 0.5 ? 'text-emerald-400' : item.delta < -0.5 ? 'text-red-400' : 'text-zinc-400'
                      }`}
                    >
                      {item.displayDelta}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-[#191C24]">
                    <div
                      className={`h-full ${positive ? 'bg-emerald-500/80' : 'bg-red-500/80'}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">{item.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: 3x AI Matrix + 5-10Y */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="flex items-center justify-between border-b border-[#1D2028] pb-2.5">
              <h2 className="text-sm font-semibold text-zinc-100">
                Yapay Zekâ Etki Matrisi (3 Gösterge)
              </h2>
              <span className="font-mono-num text-[10px] text-zinc-500">ILO · OECD · WEF</span>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">A. Otomasyon Riski (Görev Payı)</span>
                  <span className={`font-mono-num font-semibold ${scoreColor(stats.aiAutomationRiskPercent, true)}`}>
                    %{stats.aiAutomationRiskPercent}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full bg-[#1C1F27]">
                  <div
                    className={`h-full ${barColor(stats.aiAutomationRiskPercent, true)}`}
                    style={{ width: `${stats.aiAutomationRiskPercent}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">B. Mesleki Dönüşüm Riski</span>
                  <span className="font-mono-num font-semibold text-amber-400">
                    %{stats.aiTransformationRiskPercent}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full bg-[#1C1F27]">
                  <div className="h-full bg-amber-500" style={{ width: `${stats.aiTransformationRiskPercent}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">C. AI Fırsat ve Verimlilik Skoru</span>
                  <span className="font-mono-num font-semibold text-emerald-400">
                    {stats.aiOpportunityScore}/100
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full bg-[#1C1F27]">
                  <div className="h-full bg-emerald-500" style={{ width: `${stats.aiOpportunityScore}%` }} />
                </div>
              </div>
            </div>

            <p className="mt-3.5 border-t border-[#1D2028] pt-3 text-xs leading-relaxed text-zinc-400">
              {interp.aiDomainNarrative}
            </p>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="flex items-center justify-between border-b border-[#1D2028] pb-2.5">
              <h2 className="text-sm font-semibold text-zinc-100">5–10 Yıllık Mesleki Gelecek</h2>
              <span className="font-mono-num text-xs font-semibold text-zinc-200">
                {stats.careerFutureScore}/100
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {futureRows.map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">{row.label}</span>
                    <span className="font-mono-num font-medium text-zinc-200">{row.value}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full bg-[#1C1F27]">
                    <div className={`h-full ${barColor(row.value)}`} style={{ width: `${row.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 4-GROUP PEER COMPARISON SYSTEM                                   */}
      {/* ================================================================ */}
      <section className="rounded-md border border-[#222630] bg-[#101216]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222630] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Öğrenciler Arası Karşılaştırma</h2>
            <p className="text-[11px] text-zinc-500">
              Temsil edici mikro veri bulunmayan alanlarda tahmini makro referans veya sınırlı veri olarak işaretlenir
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {stats.peerComparisons.map((cohort) => (
              <button
                key={cohort.id}
                type="button"
                onClick={() => setSelectedCohortId(cohort.id)}
                className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                  selectedCohortId === cohort.id
                    ? 'border-zinc-400 bg-zinc-800 text-zinc-50'
                    : 'border-[#222630] bg-[#0B0C10] text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cohort.label.replace('deki Öğrenciler', '').replace('deki Adaylar', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cohortChartData} layout="vertical" margin={{ top: 6, right: 20, left: 10, bottom: 4 }} barGap={4}>
                  <CartesianGrid strokeDasharray="2 3" stroke="#1E222B" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                  <YAxis type="category" dataKey="metric" width={110} tick={{ fill: '#d4d4d8', fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    contentStyle={{ backgroundColor: '#090A0D', borderColor: '#27272a', borderRadius: '4px', fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  />
                  <Bar dataKey="Sen" fill="#e4e4e7" barSize={12} radius={[0, 2, 2, 0]} />
                  <Bar dataKey="Referans" fill="#52525b" barSize={12} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded border border-[#222630] bg-[#0B0C10] p-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] uppercase text-zinc-500">VERİ DURUMU</span>
                <span
                  className={`rounded border px-2 py-0.5 font-mono-num text-[10px] font-semibold ${
                    selectedCohort.dataSufficiency === 'Sınırlı Veri'
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-300'
                  }`}
                >
                  {selectedCohort.dataSufficiency}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 border-y border-[#1D2028] py-3">
                <div>
                  <div className="text-[11px] text-zinc-500">Rekabet Farkı</div>
                  <div
                    className={`mt-0.5 font-mono-num text-lg font-bold ${
                      selectedCohort.userCompetitiveness >= selectedCohort.peerCompetitiveness
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {selectedCohort.userCompetitiveness - selectedCohort.peerCompetitiveness >= 0 ? '+' : ''}
                    {selectedCohort.userCompetitiveness - selectedCohort.peerCompetitiveness} puan
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Tahmini Dilim</div>
                  <div className="mt-0.5 font-mono-num text-lg font-bold text-zinc-100">
                    {selectedCohort.percentileEstimate !== null
                      ? `Üst %${Math.max(5, 100 - selectedCohort.percentileEstimate)}`
                      : 'Üretilmedi'}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">{selectedCohort.basisNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 7-SECTION PERSONALIZED DEVELOPMENT & ADVICE ENGINE (SECTION 10)  */}
      {/* ================================================================ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-50">
              Kişisel Gelişim Planı ve Kariyer Beklenti Tavsiyeleri
            </h2>
            <p className="text-xs text-zinc-400">
              Motivasyon klişeleri değil; eksiklerin, hedef rolün ve beklenti uyumundan türetilmiş somut adımlar
            </p>
          </div>
          <span className="font-mono-num text-[10px] uppercase text-zinc-500">YORUMLAMA KATMANI</span>
        </div>

        {/* Expectation Adjustments Callout */}
        <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
          <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-amber-400">
            00 · KARİYER BEKLENTİLERİNDE DEĞİŞTİRMEN GEREKEN NOKTALAR
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-300">
            {interp.roadmap.expectationAdjustments.map((adj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{adj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              01 · İLK 3 AYDA GELİŞTİRMEN GEREKEN BECERİLER
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.first3MonthsSkills.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{item.title}</h3>
                    <span className="shrink-0 font-mono-num text-[10px] text-amber-400">{item.priority}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{item.rationale}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <Check className="h-3 w-3 shrink-0" />
                    <span>Çıktı: {item.measurableOutput}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              02 · ÖĞRENMEN GEREKEN TEKNİK KONULAR
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.technicalTopics.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{item.title}</h3>
                    <span className="shrink-0 font-mono-num text-[10px] text-zinc-400">{item.priority}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{item.rationale}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              03 · KULLANMAN GEREKEN MESLEĞE ÖZGÜ AI ARAÇLARI
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#222630] font-mono-num text-[10px] uppercase text-zinc-500">
                  <tr>
                    <th className="pb-2 pr-3 font-medium">Araç</th>
                    <th className="pb-2 pr-3 font-medium">Kullanım</th>
                    <th className="pb-2 font-medium">Etki</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1F27]">
                  {interp.roadmap.aiToolsForRole.map((t, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-3 font-medium text-zinc-100">{t.tool}</td>
                      <td className="py-2.5 pr-3 text-zinc-400">{t.useCase}</td>
                      <td className="py-2.5 text-zinc-300">{t.domainRelevance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              04 · GELİŞTİREBİLECEĞİN SOMUT PROJELER
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.concreteProjects.map((proj, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <h3 className="text-xs font-semibold text-zinc-100">{proj.title}</h3>
                  <p className="mt-1 text-xs text-zinc-400">{proj.scope}</p>
                  <div className="mt-1 font-mono-num text-[11px] text-zinc-300">
                    Portföy Sinyali: {proj.portfolioSignal}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              05 · BAŞVURABİLECEĞİN STAJ & GİRİŞ ALANLARI
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.internshipAreas.map((tr, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{tr.area}</h3>
                    <span className="font-mono-num text-[10px] text-zinc-400">{tr.timing}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{tr.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              06 · MEZUNİYET ÖNCESİ ({stats.estimatedGraduationYear}) TAMAMLAMAN GEREKEN HEDEFLER
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.preGraduationGoals.map((g, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{g.goal}</h3>
                    <span className="shrink-0 rounded border border-[#272C37] bg-[#0B0C10] px-2 py-0.5 font-mono-num text-[10px] text-zinc-300">
                      {g.horizon}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{g.impact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* DATA SOURCES, CALIBRATION BOUNDARY & RELIABILITY TABLE           */}
      {/* ================================================================ */}
      <section className="rounded-md border border-[#222630] bg-[#101216] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222630] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Veri Kaynakları, Güven Düzeyi ve Model Sınırları
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-400">{stats.confidence.modelCalibrationNote}</p>
          </div>
          <span className="font-mono-num text-[11px] text-zinc-300">
            Güven: {stats.confidence.level} (%{stats.confidence.score}) · Aralık: ±{stats.confidence.marginOfError}p
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded border border-[#1D2028] bg-[#0B0C10] p-3">
            <div className="font-mono-num text-[10px] uppercase text-emerald-400">
              DOĞRUDAN KULLANILAN VERİLER
            </div>
            <ul className="mt-2 space-y-1 text-xs text-zinc-300">
              {stats.confidence.coverageNotes.map((n, i) => (
                <li key={i}>• {n}</li>
              ))}
            </ul>
          </div>
          <div className="rounded border border-[#1D2028] bg-[#0B0C10] p-3">
            <div className="font-mono-num text-[10px] uppercase text-amber-400">
              BELİRSİZLİK VE VERİ KISITLARI
            </div>
            <ul className="mt-2 space-y-1 text-xs text-zinc-400">
              {stats.confidence.limitations.map((l, i) => (
                <li key={i}>• {l}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#222630] font-mono-num text-[10px] uppercase text-zinc-500">
              <tr>
                <th className="pb-2 pr-3 font-medium">Kurum</th>
                <th className="pb-2 pr-3 font-medium">Yayın</th>
                <th className="pb-2 pr-3 font-medium">Tarih</th>
                <th className="pb-2 pr-3 font-medium">Katman</th>
                <th className="pb-2 font-medium">Kapsam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1F27]">
              {DATA_SOURCES_CATALOG.map((src) => (
                <tr key={src.id}>
                  <td className="py-2 pr-3 font-semibold text-zinc-200">{src.organization}</td>
                  <td className="py-2 pr-3 text-zinc-300">{src.publication}</td>
                  <td className="py-2 pr-3 font-mono-num text-[11px] text-zinc-400">{src.period}</td>
                  <td className="py-2 pr-3 font-mono-num text-[10px] text-zinc-400">{src.layer}</td>
                  <td className="py-2 text-zinc-400">{src.scope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
