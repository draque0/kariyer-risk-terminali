import { useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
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
  getDepartmentRef,
  getProfessionRef,
  getSectorRef,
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

type AttributionTab = 'placement' | 'competitiveness' | 'aiAdaptation' | 'careerFuture';

function semanticScoreColor(score: number, invert = false): string {
  const effective = invert ? 100 - score : score;
  if (effective >= 70) return 'text-emerald-400';
  if (effective >= 48) return 'text-amber-400';
  return 'text-red-400';
}

function semanticBarColor(score: number, invert = false): string {
  const effective = invert ? 100 - score : score;
  if (effective >= 70) return 'bg-emerald-500';
  if (effective >= 48) return 'bg-amber-500';
  return 'bg-red-500';
}

export function AnalyticalDashboard({
  profile,
  report,
  onEditProfile,
  onSaveSnapshot,
}: AnalyticalDashboardProps) {
  const { statistical: stats, interpretation: interp } = report;
  const [attrTab, setAttrTab] = useState<AttributionTab>('competitiveness');
  const [selectedCohortId, setSelectedCohortId] =
    useState<PeerComparisonGroup['id']>('department');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const stageMeta = ACADEMIC_STAGE_META[profile.academicStage];
  const dept = getDepartmentRef(profile.departmentId);
  const sector = getSectorRef(profile.targetSectorId);
  const prof = getProfessionRef(profile.targetProfessionId);

  const activeAttributions: FactorAttribution[] = stats.attributions[attrTab];
  const selectedCohort =
    stats.peerComparisons.find((c) => c.id === selectedCohortId) ?? stats.peerComparisons[0];

  const cohortChartData = [
    {
      metric: 'Rekabet Gücü',
      Sen: selectedCohort.userCompetitiveness,
      Referans: selectedCohort.peerCompetitiveness,
    },
    {
      metric: 'AI Adaptasyon',
      Sen: selectedCohort.userAiAdaptation,
      Referans: selectedCohort.peerAiAdaptation,
    },
    {
      metric: 'İş Bulma Olasılığı',
      Sen: selectedCohort.userPlacement,
      Referans: selectedCohort.peerPlacement,
    },
  ];

  const handleSave = () => {
    onSaveSnapshot();
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  const futureRows = [
    { label: 'İstihdam Potansiyeli (5–10 Yıl)', value: stats.futureSubscores.employmentPotential },
    { label: 'Maaş Gelişim Potansiyeli', value: stats.futureSubscores.salaryGrowthPotential },
    { label: 'AI Karşısında Dayanıklılık', value: stats.futureSubscores.aiResilience },
    { label: 'Sektörel Büyüme Eğilimi', value: stats.futureSubscores.sectorGrowth },
    { label: 'Yeni İş Alanı Oluşturma İhtimali', value: stats.futureSubscores.newRoleCreationPotential },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* ================================================================ */}
      {/* TOP CONTEXT STRIP                                                */}
      {/* ================================================================ */}
      <div className="flex flex-col justify-between gap-4 rounded-md border border-[#222630] bg-[#101216] p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
            <span className="rounded border border-[#2A2F3A] bg-[#0B0C10] px-2 py-0.5 text-zinc-200">
              {stageMeta.label}
            </span>
            <span>HEDEF PİYASA: {stats.macroContext.targetMarketLabel}</span>
            <span>·</span>
            <span
              className={
                stats.overallConfidence.level === 'Yüksek'
                  ? 'text-emerald-400'
                  : stats.overallConfidence.level === 'Orta'
                    ? 'text-amber-400'
                    : 'text-red-400'
              }
            >
              GÜVEN: {stats.overallConfidence.level} (%{stats.overallConfidence.score} · ±
              {stats.overallConfidence.marginOfError}p)
            </span>
            <span>·</span>
            <span>VERİ: {stats.overallConfidence.dataDate}</span>
          </div>

          <h1 className="mt-2 text-lg font-semibold text-zinc-50 sm:text-xl">
            {prof.label}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            {profile.universityName.trim() ? `${profile.universityName} · ` : ''}
            {dept.label} · {sector.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded border border-[#2A2F3A] bg-[#14171E] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500"
          >
            {savedFeedback ? (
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
            className="inline-flex items-center gap-1.5 rounded bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Profili Güncelle</span>
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 5 PRIMARY KPI STRIP (Bloomberg / Linear hairline grid)           */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 divide-y divide-[#222630] rounded-md border border-[#222630] bg-[#101216] sm:grid-cols-2 sm:divide-x lg:grid-cols-5 lg:divide-y-0">
        {/* 1. İş Bulma Olasılığı */}
        <button
          type="button"
          onClick={() => setAttrTab('placement')}
          className={`flex flex-col justify-between border-t-2 p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'placement' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-transparent'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
              <span>İŞ BULMA OLASILIĞI</span>
              <span>±{stats.overallConfidence.marginOfError}p</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`font-mono-num text-2xl font-bold ${semanticScoreColor(
                  stats.postGraduationPlacementPercent ?? stats.jobPlacement6MonthPercent,
                )}`}
              >
                %{stats.postGraduationPlacementPercent ?? stats.jobPlacement6MonthPercent}
              </span>
              <span className="font-mono-num text-[11px] text-zinc-400">
                {stats.isStudent ? 'Mezuniyet' : '6 Ay'}
              </span>
            </div>
            {stats.isStudent && (
              <div className="mt-1 font-mono-num text-[11px] text-zinc-400">
                6 Aylık Pencere: <span className="text-zinc-200">%{stats.jobPlacement6MonthPercent}</span>
              </div>
            )}
          </div>
          <p className="mt-3 text-[11px] leading-snug text-zinc-500">
            {stats.isStudent
              ? 'Mezuniyet sonrası yerleşme olasılığı ve aktif sınıf döneminde 6 aylık erişim.'
              : 'Önümüzdeki 6 ay içinde hedef piyasada işe yerleşme istatistiksel tahmini.'}
          </p>
        </button>

        {/* 2. AI Otomasyon Riski */}
        <button
          type="button"
          onClick={() => setAttrTab('aiAdaptation')}
          className="flex flex-col justify-between border-t-2 border-t-transparent p-4 text-left transition-colors hover:bg-[#14171E]"
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
              <span>AI OTOMASYON RİSKİ</span>
              <span>ILO / OECD</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`font-mono-num text-2xl font-bold ${semanticScoreColor(
                  stats.aiAutomationRiskPercent,
                  true,
                )}`}
              >
                %{stats.aiAutomationRiskPercent}
              </span>
              <span className="font-mono-num text-[11px] text-zinc-500">
                Dönüşüm: %{stats.aiTransformationRiskPercent}
              </span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-snug text-zinc-500">
            Meslekteki görevlerin doğrudan AI tarafından otomatikleştirilebilme payı (yok olma değil).
          </p>
        </button>

        {/* 3. AI Adaptasyon Skoru */}
        <button
          type="button"
          onClick={() => setAttrTab('aiAdaptation')}
          className={`flex flex-col justify-between border-t-2 p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'aiAdaptation' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-transparent'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
              <span>AI ADAPTASYON</span>
              <span>{stats.aiAdaptationTier}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`font-mono-num text-2xl font-bold ${semanticScoreColor(
                  stats.aiAdaptationScore,
                )}`}
              >
                {stats.aiAdaptationScore}
              </span>
              <span className="font-mono-num text-xs text-zinc-500">/100</span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-snug text-zinc-500">
            Pasif soru-cevap değil; iş üretimi, otomasyon ve AI proje geliştirme kapasiteniz.
          </p>
        </button>

        {/* 4. Rekabet Gücü */}
        <button
          type="button"
          onClick={() => setAttrTab('competitiveness')}
          className={`flex flex-col justify-between border-t-2 p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'competitiveness' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-transparent'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
              <span>REKABET GÜCÜ</span>
              <span>{stats.competitivenessBand}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`font-mono-num text-2xl font-bold ${semanticScoreColor(
                  stats.competitivenessScore,
                )}`}
              >
                {stats.competitivenessScore}
              </span>
              <span className="font-mono-num text-xs text-zinc-500">/100</span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-snug text-zinc-500">
            Sınıf seviyenize göre kalibre akademik güç, teknik beceri, dil, staj, proje ve AI dengesi.
          </p>
        </button>

        {/* 5. Mesleki Gelecek Skoru */}
        <button
          type="button"
          onClick={() => setAttrTab('careerFuture')}
          className={`flex flex-col justify-between border-t-2 p-4 text-left transition-colors hover:bg-[#14171E] ${
            attrTab === 'careerFuture' ? 'border-t-zinc-100 bg-[#13161D]' : 'border-t-transparent'
          }`}
        >
          <div>
            <div className="flex items-center justify-between font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
              <span>MESLEKİ GELECEK (5–10Y)</span>
              <span>WEF 2025</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`font-mono-num text-2xl font-bold ${semanticScoreColor(
                  stats.careerFutureScore,
                )}`}
              >
                {stats.careerFutureScore}
              </span>
              <span className="font-mono-num text-xs text-zinc-500">/100</span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-snug text-zinc-500">
            5–10 yılda istihdam, maaş gelişimi, AI dayanıklılığı ve yeni rol oluşturma potansiyeli.
          </p>
        </button>
      </div>

      {/* Executive Summary & Targeted Diagnostic Alerts */}
      <div className="space-y-2.5">
        <div className="rounded-md border border-[#222630] bg-[#101216] px-4 py-3 text-xs leading-relaxed text-zinc-300">
          <span className="font-mono-num mr-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            ÖZET DEĞERLENDİRME
          </span>
          {interp.executiveSummary}
        </div>

        {interp.passiveAiWarning && (
          <div className="flex items-start gap-2.5 rounded-md border border-amber-500/30 border-l-2 border-l-amber-400 bg-[#14120E] px-4 py-3 text-xs leading-relaxed text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{interp.passiveAiWarning}</span>
          </div>
        )}

        {interp.abroadReadinessNote && (
          <div className="flex items-start gap-2.5 rounded-md border border-[#2A2F3A] border-l-2 border-l-zinc-400 bg-[#101216] px-4 py-3 text-xs leading-relaxed text-zinc-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <span>{interp.abroadReadinessNote}</span>
          </div>
        )}
      </div>

      {/* ================================================================ */}
      {/* MAIN ANALYTICAL SPLIT: FACTOR ATTRIBUTION + 3x AI & 5-10Y MATRIX */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Explainable Factor Attribution */}
        <div className="rounded-md border border-[#222630] bg-[#101216] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222630] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Puan Kaynakları ve Faktör Ayrıştırması
              </h2>
              <p className="text-[11px] text-zinc-500">
                Her metriğin hangi verilerden ve hangi ağırlıklarla üretildiğini inceleyin
              </p>
            </div>

            <div className="flex items-center gap-1 rounded border border-[#222630] bg-[#090A0D] p-0.5">
              {(
                [
                  { id: 'competitiveness', label: 'Rekabet' },
                  { id: 'placement', label: 'İş Bulma' },
                  { id: 'aiAdaptation', label: 'AI Adapt.' },
                  { id: 'careerFuture', label: '5–10 Yıl' },
                ] as { id: AttributionTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAttrTab(tab.id)}
                  className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    attrTab === tab.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#1C1F27]">
            {activeAttributions.map((item) => {
              const positive = item.delta >= 0;
              const barPct = Math.min(100, Math.max(8, Math.abs(item.delta) * 5));
              return (
                <div key={item.id} className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-zinc-100">{item.label}</span>
                      <span className="rounded border border-[#222630] bg-[#090A0D] px-1.5 py-0.5 font-mono-num text-[10px] text-zinc-500">
                        {item.sourceTag}
                      </span>
                    </div>
                    <span
                      className={`font-mono-num text-xs font-semibold ${
                        item.delta > 0.5
                          ? 'text-emerald-400'
                          : item.delta < -0.5
                            ? 'text-red-400'
                            : 'text-zinc-400'
                      }`}
                    >
                      {item.displayDelta}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full bg-[#191C24]">
                    <div
                      className={`h-full ${
                        positive ? 'bg-emerald-500/80' : 'bg-red-500/80'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                    {item.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          {/* GPA Calibration Footnote */}
          <div className="border-t border-[#222630] bg-[#0B0C10] px-4 py-2.5 text-[11px] text-zinc-400">
            <strong className="text-zinc-300">Akademik Kalibrasyon:</strong> {interp.gpaCalibrationNote}
          </div>
        </div>

        {/* Right: 3-Part AI Impact Matrix + 5-10Y Structural Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          {/* 3-Part AI Impact Panel */}
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="flex items-center justify-between border-b border-[#1D2028] pb-2.5">
              <h2 className="text-sm font-semibold text-zinc-100">
                Yapay Zekâ Etki Ayrıştırması (3 Gösterge)
              </h2>
              <span className="font-mono-num text-[10px] text-zinc-500">ILO WP 140 · WEF</span>
            </div>

            <div className="mt-3.5 space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">1. Görev Otomasyon Riski</span>
                  <span
                    className={`font-mono-num font-semibold ${semanticScoreColor(
                      stats.aiAutomationRiskPercent,
                      true,
                    )}`}
                  >
                    %{stats.aiAutomationRiskPercent}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-[#1C1F27]">
                  <div
                    className={`h-full ${semanticBarColor(stats.aiAutomationRiskPercent, true)}`}
                    style={{ width: `${stats.aiAutomationRiskPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">2. Mesleki Dönüşüm Riski</span>
                  <span className="font-mono-num font-semibold text-amber-400">
                    %{stats.aiTransformationRiskPercent}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-[#1C1F27]">
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${stats.aiTransformationRiskPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">3. AI Verimlilik & Fırsat Skoru</span>
                  <span className="font-mono-num font-semibold text-emerald-400">
                    {stats.aiOpportunityScore}/100
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-[#1C1F27]">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${stats.aiOpportunityScore}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-4 border-t border-[#1D2028] pt-3 text-xs leading-relaxed text-zinc-400">
              {interp.aiStrategicVerdict}
            </p>
          </div>

          {/* 5-10 Year Career Future Subscores */}
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="flex items-center justify-between border-b border-[#1D2028] pb-2.5">
              <h2 className="text-sm font-semibold text-zinc-100">
                5–10 Yıllık Mesleki Gelecek Bileşenleri
              </h2>
              <span className="font-mono-num text-xs font-semibold text-zinc-200">
                {stats.careerFutureScore}/100
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {futureRows.map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">{row.label}</span>
                    <span className="font-mono-num font-medium text-zinc-200">{row.value}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full bg-[#1C1F27]">
                    <div
                      className={`h-full ${semanticBarColor(row.value)}`}
                      style={{ width: `${row.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* PEER COMPARISON SYSTEM (4 COHORTS)                               */}
      {/* ================================================================ */}
      <section className="rounded-md border border-[#222630] bg-[#101216]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222630] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Akran ve Kohort Karşılaştırma Sistemi
            </h2>
            <p className="text-[11px] text-zinc-500">
              Aynı bölüm, sınıf, sektör ve genel üniversite profili benchmark karşılaştırması
            </p>
          </div>

          <div className="flex flex-wrap gap-1">
            {stats.peerComparisons.map((cohort) => (
              <button
                key={cohort.id}
                type="button"
                onClick={() => setSelectedCohortId(cohort.id)}
                className={`rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  selectedCohortId === cohort.id
                    ? 'border-zinc-400 bg-zinc-800 text-zinc-50'
                    : 'border-[#222630] bg-[#0B0C10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {cohort.label.replace('deki Öğrenciler', '').replace('deki Adaylar', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-12">
          {/* Chart */}
          <div className="lg:col-span-7">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-medium text-zinc-300">
                {selectedCohort.label} — <span className="text-zinc-500">{selectedCohort.description}</span>
              </span>
              <div className="flex items-center gap-3 font-mono-num text-[10px]">
                <span className="flex items-center gap-1.5 text-zinc-200">
                  <span className="h-2 w-2 bg-zinc-100" /> Sen
                </span>
                <span className="flex items-center gap-1.5 text-zinc-500">
                  <span className="h-2 w-2 bg-zinc-600" /> Kohort Medyanı
                </span>
              </div>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={cohortChartData}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 10, bottom: 4 }}
                  barGap={4}
                >
                  <CartesianGrid strokeDasharray="2 3" stroke="#1E222B" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="metric"
                    width={118}
                    tick={{ fill: '#d4d4d8', fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    contentStyle={{
                      backgroundColor: '#090A0D',
                      borderColor: '#27272a',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                    }}
                  />
                  <Bar dataKey="Sen" fill="#e4e4e7" barSize={12} radius={[0, 2, 2, 0]} />
                  <Bar dataKey="Referans" fill="#52525b" barSize={12} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Numerical Delta & Sufficiency Transparency */}
          <div className="flex flex-col justify-between rounded border border-[#222630] bg-[#0B0C10] p-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] uppercase tracking-wider text-zinc-500">
                  VERİ YETERLİLİĞİ
                </span>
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

              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#1D2028] py-3">
                <div>
                  <div className="text-[11px] text-zinc-500">Rekabet Farkı</div>
                  <div
                    className={`mt-0.5 font-mono-num text-lg font-bold ${
                      selectedCohort.userCompetitiveness >= selectedCohort.peerCompetitiveness
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {selectedCohort.userCompetitiveness - selectedCohort.peerCompetitiveness >= 0
                      ? '+'
                      : ''}
                    {selectedCohort.userCompetitiveness - selectedCohort.peerCompetitiveness} puan
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-zinc-500">Tahmini Yüzdelik Dilim</div>
                  <div className="mt-0.5 font-mono-num text-lg font-bold text-zinc-100">
                    {selectedCohort.percentileEstimate !== null
                      ? `Üst %${Math.max(4, 100 - selectedCohort.percentileEstimate)}`
                      : 'Üretilmedi'}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                {selectedCohort.basisNote}
              </p>
            </div>

            <p className="mt-4 border-t border-[#1D2028] pt-2.5 text-[11px] text-zinc-500">
              Şeffaflık Notu: Karşılaştırmalar canlı özel öğrenci veri tabanı yerine TÜİK/YÖK/İŞKUR
              makro dağılımlarından kalibre edilmiş tahmini benchmark değerleridir.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* PERSONALIZED DEVELOPMENT ROADMAP (6 PRIORITIZED MODULES)         */}
      {/* ================================================================ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-50">
              Önceliklendirilmiş Kişisel Gelişim Yol Haritası
            </h2>
            <p className="text-xs text-zinc-400">
              Yorumlama katmanı tarafından profil eksikleriniz, ilgi alanlarınız ve hedef rolünüzden türetildi
            </p>
          </div>
          <span className="font-mono-num text-[10px] uppercase text-zinc-500">
            KATMAN: YORUMLAMA & EYLEM PLANI
          </span>
        </div>

        {/* Row 1: İlk 3 Ay Beceriler & Teknik Yetkinlikler */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              01 · İLK 3 AYDA ÖĞRENİLMESİ GEREKEN BECERİLER
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.first3MonthsSkills.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{item.title}</h3>
                    <span className="shrink-0 font-mono-num text-[10px] text-amber-400">
                      {item.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.rationale}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <Check className="h-3 w-3 shrink-0" />
                    <span>Çıktı: {item.measurableOutput}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              02 · GELİŞTİRİLMESİ GEREKEN TEKNİK YETKİNLİKLER
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.technicalUpgrades.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{item.title}</h3>
                    <span className="shrink-0 font-mono-num text-[10px] text-zinc-400">
                      {item.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.rationale}</p>
                  <div className="mt-1.5 text-[11px] text-zinc-500">
                    Kanıt: {item.measurableOutput}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Kullanılması Gereken AI Araçları & Yapılabilecek Projeler */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              03 · KULLANMANIZ GEREKEN AI ARAÇLARI ({prof.label.split('/')[0].trim().toUpperCase()})
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#222630] font-mono-num text-[10px] uppercase text-zinc-500">
                  <tr>
                    <th className="pb-2 pr-3 font-medium">Araç / Yığın</th>
                    <th className="pb-2 pr-3 font-medium">Uygulama Alanı</th>
                    <th className="pb-2 font-medium">Hedef Beceri</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1F27]">
                  {interp.roadmap.recommendedAiTools.map((t, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-3 font-medium text-zinc-100">{t.tool}</td>
                      <td className="py-2.5 pr-3 text-zinc-400">{t.useCase}</td>
                      <td className="py-2.5 text-zinc-300">{t.targetSkill}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              04 · PORTFÖY DEĞERİ YÜKSEK PROJE ÖNERİLERİ
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.concreteProjects.map((proj, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <h3 className="text-xs font-semibold text-zinc-100">{proj.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{proj.scope}</p>
                  <div className="mt-1.5 font-mono-num text-[11px] text-zinc-300">
                    Sinyal: {proj.portfolioSignal}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Staj Alanları & Mezuniyet Öncesi Hedefler */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              05 · BAŞVURULABİLECEK STAJ & ERKEN KARİYER ALANLARI
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.internshipTracks.map((tr, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{tr.area}</h3>
                    <span className="font-mono-num text-[10px] text-zinc-400">{tr.timing}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{tr.whyFit}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#101216] p-4">
            <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              06 · {stats.isStudent ? 'MEZUNİYET ÖNCESİ HEDEFLER' : 'ÖNÜMÜZDEKİ 6–12 AY HEDEFLERİ'}
            </div>
            <div className="mt-3 divide-y divide-[#1C1F27]">
              {interp.roadmap.preGraduationMilestones.map((m, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-zinc-100">{m.goal}</h3>
                    <span className="shrink-0 rounded border border-[#272C37] bg-[#0B0C10] px-2 py-0.5 font-mono-num text-[10px] text-zinc-300">
                      {m.stage}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{m.impact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* DATA SOURCES & METHODOLOGY TRANSPARENCY TABLE                    */}
      {/* ================================================================ */}
      <section className="rounded-md border border-[#222630] bg-[#101216] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222630] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Veri Kaynakları, Güven Düzeyi ve Metodoloji Sınırları
            </h2>
            <p className="text-[11px] text-zinc-500">
              İstatistiksel hesaplama motoru ile yorumlama/yol haritası katmanı mimari olarak ayrılmıştır
            </p>
          </div>
          <span className="font-mono-num text-[11px] text-zinc-300">
            Güven: {stats.overallConfidence.level} (%{stats.overallConfidence.score}) · Hata Payı: ±
            {stats.overallConfidence.marginOfError} puan
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded border border-[#1D2028] bg-[#0B0C10] p-3">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-emerald-400">
              KAPSAMLANAN VERİLER
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
              {stats.overallConfidence.coverageNotes.map((n, i) => (
                <li key={i}>• {n}</li>
              ))}
            </ul>
          </div>

          <div className="rounded border border-[#1D2028] bg-[#0B0C10] p-3">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-amber-400">
              BELİRSİZLİK VE VERİ KISITLARI
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-zinc-400">
              {stats.overallConfidence.limitations.map((l, i) => (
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
                <th className="pb-2 pr-3 font-medium">Yayın / Rapor</th>
                <th className="pb-2 pr-3 font-medium">Dönem</th>
                <th className="pb-2 pr-3 font-medium">Katman</th>
                <th className="pb-2 font-medium">Kullanım Kapsamı</th>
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
