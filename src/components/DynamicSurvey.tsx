import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, X } from 'lucide-react';
import {
  ACADEMIC_STAGE_META,
  CITY_REFERENCES,
  DEPARTMENT_REFERENCES,
  DESTINATION_MARKETS,
  FACULTY_REFERENCES,
  inferUniversityTier,
  INTEREST_OPTIONS,
  PROFESSION_REFERENCES,
  SECTOR_REFERENCES,
  UNIVERSITY_TIERS,
} from '../data/trLaborMarketData';
import { normalizeGpaTo4 } from '../engine/statisticalEngine';
import type {
  AcademicCareerIntent,
  AcademicStage,
  AiAutomationSkill,
  AiDomainApplication,
  AiEffectBelief,
  AiLearningHoursWeekly,
  AiProjectBuilt,
  AiUsageFrequency,
  AiUsagePurpose,
  CertificationDepth,
  ClubActivityLevel,
  EducationContinuation,
  EntrepreneurshipIntent,
  GpaScale,
  InternshipExperience,
  LanguageLevel,
  PortfolioLevel,
  ProgrammingLevel,
  ProjectExperience,
  RemoteOpenness,
  TargetCountryId,
  UserProfile,
  WorkGeography,
} from '../types/assessment';

interface DynamicSurveyProps {
  profile: UserProfile;
  onChange: (next: UserProfile) => void;
  onComplete: () => void;
  onCancel: () => void;
}

const STEPS = [
  { id: 0, code: 'A', title: 'Eğitim Bilgileri', subtitle: 'Üniversite, bölüm, sınıf ve GPA kalibrasyonu' },
  { id: 1, code: 'B', title: 'İlgi Alanları ve Kariyer Hedefleri', subtitle: 'Hedef sektör, meslek, coğrafya ve yönelim' },
  { id: 2, code: 'C', title: 'Yetkinlikler ve Deneyim', subtitle: 'Sınıf seviyesine göre uyarlı beceri ve kanıtlar' },
  { id: 3, code: 'D', title: 'Yapay Zekâ Kullanımı ve Adaptasyon', subtitle: 'Pasif kullanım değil, gerçek üretim kapasitesi' },
];

function SegmentedOptions<T extends string>({
  value,
  onSelect,
  options,
  cols = 2,
}: {
  value: T;
  onSelect: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
  cols?: 2 | 3 | 4;
}) {
  const gridClass =
    cols === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : cols === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className={`grid gap-2 ${gridClass}`}>
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            className={`flex flex-col items-start rounded border px-3 py-2.5 text-left transition-colors ${
              selected
                ? 'border-zinc-300 bg-zinc-800/80 text-zinc-50'
                : 'border-[#222630] bg-[#0B0C10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-medium">{opt.label}</span>
              {selected && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
            </div>
            {opt.hint && (
              <span className="mt-1 text-[11px] leading-snug text-zinc-500">{opt.hint}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function CompactRatingRow({
  label,
  value,
  onSelect,
}: {
  label: string;
  value: number;
  onSelect: (v: number) => void;
}) {
  const levels = ['Temel', 'Gelişiyor', 'Orta', 'İleri', 'Güçlü'];
  return (
    <div className="flex flex-col justify-between gap-2 border-b border-[#1C1F27] py-3 last:border-b-0 sm:flex-row sm:items-center">
      <div>
        <span className="text-xs font-medium text-zinc-200">{label}</span>
        <span className="ml-2 font-mono-num text-[11px] text-zinc-500">
          {value}/5 · {levels[value - 1]}
        </span>
      </div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onSelect(n)}
            className={`h-7 w-9 rounded border font-mono-num text-xs font-medium transition-colors ${
              value === n
                ? 'border-zinc-300 bg-zinc-100 text-zinc-950'
                : 'border-[#222630] bg-[#0B0C10] text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DynamicSurvey({
  profile,
  onChange,
  onComplete,
  onCancel,
}: DynamicSurveyProps) {
  const [step, setStep] = useState(0);
  const [customInterestDraft, setCustomInterestDraft] = useState('');

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    onChange({ ...profile, [key]: value });
  };

  const stageMeta = ACADEMIC_STAGE_META[profile.academicStage];
  const isStudent = stageMeta.isStudent;
  const normalizedGpa = normalizeGpaTo4(profile.gpaValue, profile.gpaScale);

  const toggleInterest = (tag: string) => {
    const exists = profile.interests.includes(tag);
    update(
      'interests',
      exists ? profile.interests.filter((i) => i !== tag) : [...profile.interests, tag],
    );
  };

  const addCustomInterest = () => {
    const clean = customInterestDraft.trim();
    if (!clean) return;
    if (!profile.customInterests.includes(clean)) {
      update('customInterests', [...profile.customInterests, clean]);
    }
    setCustomInterestDraft('');
  };

  const removeCustomInterest = (tag: string) => {
    update(
      'customInterests',
      profile.customInterests.filter((i) => i !== tag),
    );
  };

  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Progress & Step Bar */}
      <div className="mb-5">
        <div className="flex items-center justify-between font-mono-num text-[11px] text-zinc-400">
          <span>
            BÖLÜM {STEPS[step].code} · ADIM {step + 1}/{STEPS.length}
          </span>
          <span>%{progressPct}</span>
        </div>
        <div className="mt-1.5 h-1 w-full bg-[#1C1F27]">
          <div
            className="h-full bg-zinc-200 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded border px-2.5 py-2 text-left transition-colors ${
                idx === step
                  ? 'border-zinc-400 bg-[#14171E] text-zinc-50'
                  : idx < step
                    ? 'border-[#222630] bg-[#101216] text-emerald-400'
                    : 'border-[#1C1F27] bg-[#0B0C10] text-zinc-500 hover:border-zinc-700'
              }`}
            >
              <div className="font-mono-num text-[10px] uppercase">
                {idx < step ? '✓' : `0${idx + 1}`} · {s.code}
              </div>
              <div className="mt-0.5 hidden truncate text-xs font-medium sm:block">{s.title}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Form Panel */}
      <div className="rounded-md border border-[#222630] bg-[#101216]">
        <div className="border-b border-[#222630] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-zinc-50">
                {STEPS[step].code}. {STEPS[step].title}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">{STEPS[step].subtitle}</p>
            </div>
            <span className="rounded border border-[#222630] bg-[#0B0C10] px-2.5 py-1 font-mono-num text-[10px] text-zinc-400">
              {isStudent ? `ÖĞRENCİ AKIŞI · ${stageMeta.shortLabel.toUpperCase()}` : `MEZUN / PROFESYONEL AKIŞI`}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* ========================================================== */}
          {/* STEP 0: A. EĞİTİM BİLGİLERİ                                */}
          {/* ========================================================== */}
          {step === 0 && (
            <>
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Mevcut Akademik / Kariyer Durumunuz
                </label>
                <SegmentedOptions<AcademicStage>
                  value={profile.academicStage}
                  onSelect={(stage) => {
                    const nextIsStudent = ACADEMIC_STAGE_META[stage].isStudent;
                    onChange({
                      ...profile,
                      academicStage: stage,
                      educationStatus: nextIsStudent ? 'aktif_ogrenci' : 'mezun',
                    });
                  }}
                  cols={4}
                  options={(Object.keys(ACADEMIC_STAGE_META) as AcademicStage[]).map((k) => ({
                    value: k,
                    label: ACADEMIC_STAGE_META[k].label,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="uni-name" className="block text-xs font-medium text-zinc-300">
                    Üniversite Adı
                  </label>
                  <input
                    id="uni-name"
                    type="text"
                    value={profile.universityName}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange({
                        ...profile,
                        universityName: val,
                        universityTierId: inferUniversityTier(val, profile.universityTierId),
                      });
                    }}
                    placeholder="Örn. ODTÜ, İTÜ, Ankara Üniversitesi"
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label htmlFor="uni-tier" className="block text-xs font-medium text-zinc-300">
                    Üniversite Akademik Grubu{' '}
                    <span className="text-[11px] text-zinc-500">(Not çanı kalibrasyonu)</span>
                  </label>
                  <select
                    id="uni-tier"
                    value={profile.universityTierId}
                    onChange={(e) => update('universityTierId', e.target.value)}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  >
                    {UNIVERSITY_TIERS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="faculty-select" className="block text-xs font-medium text-zinc-300">
                    Fakülte / Yüksekokul
                  </label>
                  <select
                    id="faculty-select"
                    value={profile.facultyId}
                    onChange={(e) => update('facultyId', e.target.value)}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  >
                    {FACULTY_REFERENCES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="dept-select" className="block text-xs font-medium text-zinc-300">
                    Bölüm
                  </label>
                  <select
                    id="dept-select"
                    value={profile.departmentId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const found = DEPARTMENT_REFERENCES.find((d) => d.id === nextId);
                      onChange({
                        ...profile,
                        departmentId: nextId,
                        facultyId: found ? found.facultyId : profile.facultyId,
                      });
                    }}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  >
                    {DEPARTMENT_REFERENCES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* GPA & Grading System */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-200">
                    Genel Not Ortalaması (GPA) ve Not Sistemi
                  </span>
                  <span className="font-mono-num text-[11px] text-zinc-400">
                    {normalizedGpa !== null
                      ? `4’lük Normalize: ${normalizedGpa.toFixed(2)} / 4,00`
                      : 'Diğer ölçek — akademik puan nötr kalibre edilir'}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="gpa-scale" className="block text-[11px] text-zinc-400">
                      Not Sistemi
                    </label>
                    <select
                      id="gpa-scale"
                      value={profile.gpaScale}
                      onChange={(e) => {
                        const nextScale = e.target.value as GpaScale;
                        const defaultVal = nextScale === '4' ? 3.0 : nextScale === '100' ? 75 : 0;
                        onChange({ ...profile, gpaScale: nextScale, gpaValue: defaultVal });
                      }}
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                    >
                      <option value="4">4’lük Sistem (0.00 – 4.00)</option>
                      <option value="100">100’lük Sistem (0 – 100)</option>
                      <option value="diger">Diğer / Farklı Ölçek</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="gpa-val" className="block text-[11px] text-zinc-400">
                      Not Ortalamanız
                    </label>
                    <input
                      id="gpa-val"
                      type="number"
                      step={profile.gpaScale === '4' ? '0.05' : '1'}
                      min={0}
                      max={profile.gpaScale === '4' ? 4 : 100}
                      disabled={profile.gpaScale === 'diger'}
                      value={profile.gpaScale === 'diger' ? '' : profile.gpaValue}
                      onChange={(e) => update('gpaValue', Number(e.target.value) || 0)}
                      placeholder={profile.gpaScale === '4' ? '3.10' : '78'}
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400 disabled:opacity-40"
                    />
                  </div>

                  <div>
                    <label htmlFor="yks-rank" className="block text-[11px] text-zinc-400">
                      YKS Başarı Sırası <span className="text-zinc-600">(İsteğe bağlı)</span>
                    </label>
                    <input
                      id="yks-rank"
                      type="number"
                      min={1}
                      max={3000000}
                      value={profile.yksRank ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        update('yksRank', raw === '' ? null : Math.max(1, Number(raw) || 0));
                      }}
                      placeholder="Örn. 18500"
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                    />
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] text-zinc-500">
                  GPA tek başına puanlanmaz; seçtiğiniz bölümün akademik zorluğu, üniversite not çanı ve
                  sınıf seviyenizle birlikte kalibre edilir.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Eğitim Durumu
                  </label>
                  <SegmentedOptions<EducationContinuation>
                    value={profile.educationStatus}
                    onSelect={(v) => update('educationStatus', v)}
                    cols={3}
                    options={[
                      { value: 'aktif_ogrenci', label: 'Devam Ediyor' },
                      { value: 'mezun', label: 'Mezun' },
                      { value: 'donduruldu_veya_terk', label: 'Donduruldu / Ara' },
                    ]}
                  />
                </div>

                <div>
                  <label htmlFor="city-select" className="block text-xs font-medium text-zinc-300">
                    Yaşadığınız / Okuduğunuz Şehir
                  </label>
                  <select
                    id="city-select"
                    value={profile.city}
                    onChange={(e) => update('city', e.target.value)}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  >
                    {CITY_REFERENCES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* ========================================================== */}
          {/* STEP 1: B. İLGİ ALANLARI VE KARİYER HEDEFLERİ              */}
          {/* ========================================================== */}
          {step === 1 && (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-300">
                    İlgi Alanlarınız (Birden fazla seçebilir veya kendi alanınızı ekleyebilirsiniz)
                  </label>
                  <span className="font-mono-num text-[11px] text-zinc-500">
                    {profile.interests.length + profile.customInterests.length} seçili
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {INTEREST_OPTIONS.map((tag) => {
                    const active = profile.interests.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleInterest(tag)}
                        className={`rounded border px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'border-zinc-300 bg-zinc-100 font-medium text-zinc-950'
                            : 'border-[#272C37] bg-[#0B0C10] text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}

                  {profile.customInterests.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeCustomInterest(tag)}
                        aria-label={`${tag} kaldır`}
                        className="text-emerald-400 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={customInterestDraft}
                    onChange={(e) => setCustomInterestDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomInterest();
                      }
                    }}
                    placeholder="Kendi ilgi alanınızı yazın (örn. Kantitatif Ticaret, Oyun Geliştirme, Biyoenformatik)"
                    className="flex-1 rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                  />
                  <button
                    type="button"
                    onClick={addCustomInterest}
                    className="inline-flex items-center gap-1 rounded border border-[#272C37] bg-[#14171E] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Ekle</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="target-prof" className="block text-xs font-medium text-zinc-300">
                    Hedeflediğiniz Meslek / Rol
                  </label>
                  <select
                    id="target-prof"
                    value={profile.targetProfessionId}
                    onChange={(e) => {
                      const nextProf = e.target.value;
                      const found = PROFESSION_REFERENCES.find((p) => p.id === nextProf);
                      onChange({
                        ...profile,
                        targetProfessionId: nextProf,
                        targetSectorId: found ? found.defaultSectorId : profile.targetSectorId,
                      });
                    }}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  >
                    {PROFESSION_REFERENCES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="target-sector" className="block text-xs font-medium text-zinc-300">
                    Mezuniyet / Çalışma Hedef Sektörü
                  </label>
                  <select
                    id="target-sector"
                    value={profile.targetSectorId}
                    onChange={(e) => update('targetSectorId', e.target.value)}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  >
                    {SECTOR_REFERENCES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Nerede Çalışmayı Hedefliyorsunuz?
                  </label>
                  <SegmentedOptions<WorkGeography>
                    value={profile.workGeography}
                    onSelect={(geo) => {
                      onChange({
                        ...profile,
                        workGeography: geo,
                        targetCountryId:
                          geo === 'turkiye'
                            ? 'tr'
                            : profile.targetCountryId === 'tr'
                              ? 'de'
                              : profile.targetCountryId,
                      });
                    }}
                    cols={3}
                    options={[
                      { value: 'turkiye', label: 'Türkiye' },
                      { value: 'yurt_disi', label: 'Yurt Dışı' },
                      { value: 'her_ikisi', label: 'TR + Yurt Dışı' },
                    ]}
                  />
                </div>

                {profile.workGeography !== 'turkiye' && (
                  <div>
                    <label htmlFor="country-select" className="block text-xs font-medium text-zinc-300">
                      Hedef Yurt Dışı Piyasa (OECD Verisi)
                    </label>
                    <select
                      id="country-select"
                      value={profile.targetCountryId}
                      onChange={(e) => update('targetCountryId', e.target.value as TargetCountryId)}
                      className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                    >
                      {(['de', 'nl', 'uk', 'us', 'ca', 'eu_avg'] as TargetCountryId[]).map((cid) => (
                        <option key={cid} value={cid}>
                          {DESTINATION_MARKETS[cid].label} (OECD YÖ İşsizlik: %
                          {DESTINATION_MARKETS[cid].tertiaryUnemploymentRate})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Kendi İşini Kurma Düşüncesi
                  </label>
                  <SegmentedOptions<EntrepreneurshipIntent>
                    value={profile.entrepreneurshipIntent}
                    onSelect={(v) => update('entrepreneurshipIntent', v)}
                    cols={2}
                    options={[
                      { value: 'hayir', label: 'Hayır' },
                      { value: 'belki_ileride', label: 'İleride' },
                      { value: 'aktif_planliyorum', label: 'Planlıyorum' },
                      { value: 'girisimim_var', label: 'Girişimim Var' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Akademik Kariyer
                  </label>
                  <SegmentedOptions<AcademicCareerIntent>
                    value={profile.academicCareerIntent}
                    onSelect={(v) => update('academicCareerIntent', v)}
                    cols={3}
                    options={[
                      { value: 'hayir', label: 'Hayır' },
                      { value: 'yuksek_lisans', label: 'Y. Lisans' },
                      { value: 'doktora_akademi', label: 'Doktora' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Uzaktan Çalışma Açıklığı
                  </label>
                  <SegmentedOptions<RemoteOpenness>
                    value={profile.remoteOpenness}
                    onSelect={(v) => update('remoteOpenness', v)}
                    cols={2}
                    options={[
                      { value: 'ofis_saha', label: 'Ofis / Saha' },
                      { value: 'hibrit', label: 'Hibrit' },
                      { value: 'uzaktan_tr', label: 'Uzaktan TR' },
                      { value: 'uzaktan_global', label: 'Global Uzaktan' },
                    ]}
                  />
                </div>
              </div>
            </>
          )}

          {/* ========================================================== */}
          {/* STEP 2: C. YETKİNLİKLER VE DENEYİM                         */}
          {/* ========================================================== */}
          {step === 2 && (
            <>
              {isStudent && stageMeta.expectedInternshipWeight <= 0.35 && (
                <div className="rounded border border-[#222630] bg-[#0B0C10] px-3.5 py-2.5 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-200">Sınıf Kalibrasyonu Aktif:</span>{' '}
                  {stageMeta.label} düzeyinde henüz staj veya iş deneyiminizin olmaması olumsuz bir
                  kriter olarak puanlanmaz; erken başlanan staj ve projeler pozitif ayrışma sağlar.
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    İngilizce Seviyesi
                  </label>
                  <SegmentedOptions<LanguageLevel>
                    value={profile.englishLevel}
                    onSelect={(v) => update('englishLevel', v)}
                    cols={3}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'a1_a2', label: 'A1–A2' },
                      { value: 'b1', label: 'B1' },
                      { value: 'b2', label: 'B2 (İş)' },
                      { value: 'c1_c2', label: 'C1–C2' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    İkinci Yabancı Dil (Almanca, Fransızca vb.)
                  </label>
                  <SegmentedOptions<LanguageLevel>
                    value={profile.secondLanguageLevel}
                    onSelect={(v) => update('secondLanguageLevel', v)}
                    cols={3}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'a1_a2', label: 'A1–A2' },
                      { value: 'b1', label: 'B1' },
                      { value: 'b2', label: 'B2+' },
                      { value: 'c1_c2', label: 'C1–C2' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Programlama ve Veri Araçları Bilgisi
                </label>
                <SegmentedOptions<ProgrammingLevel>
                  value={profile.programmingLevel}
                  onSelect={(v) => update('programmingLevel', v)}
                  cols={4}
                  options={[
                    { value: 'yok', label: 'Yok' },
                    { value: 'temel_syntax', label: 'Temel', hint: 'Python/SQL giriş' },
                    { value: 'proje_gelistirme', label: 'Proje Seviyesi', hint: 'Çalışan kod üretimi' },
                    { value: 'uretim_seviyesi', label: 'Üretim Seviyesi', hint: 'Test, mimari, dağıtım' },
                  ]}
                />
              </div>

              <div className="rounded border border-[#222630] bg-[#0B0C10] px-4 py-1">
                <CompactRatingRow
                  label="Alan İçi Teknik Beceriler"
                  value={profile.technicalSkillLevel}
                  onSelect={(v) => update('technicalSkillLevel', v)}
                />
                <CompactRatingRow
                  label="Analitik Düşünme & Veri Okuryazarlığı"
                  value={profile.analyticalThinkingLevel}
                  onSelect={(v) => update('analyticalThinkingLevel', v)}
                />
                <CompactRatingRow
                  label="İletişim & Sunum Becerileri"
                  value={profile.communicationLevel}
                  onSelect={(v) => update('communicationLevel', v)}
                />
                <CompactRatingRow
                  label="Yapılandırılmış Problem Çözme"
                  value={profile.problemSolvingLevel}
                  onSelect={(v) => update('problemSolvingLevel', v)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Proje Geliştirme Deneyimi
                  </label>
                  <SegmentedOptions<ProjectExperience>
                    value={profile.projectExperience}
                    onSelect={(v) => update('projectExperience', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Henüz Yok' },
                      { value: 'ders_projesi', label: 'Yalnızca Ders Projeleri' },
                      { value: 'kisisel_1_2', label: '1–2 Kişisel / Ekip Projesi' },
                      { value: 'uretim_veya_yarisma_3_plus', label: '3+ Canlı / Yarışma / TÜBİTAK' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Staj / Saha Deneyimi
                  </label>
                  <SegmentedOptions<InternshipExperience>
                    value={profile.internshipExperience}
                    onSelect={(v) => update('internshipExperience', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Henüz Yok' },
                      { value: 'kisa_donem_1', label: '1 Kısa Dönem Staj' },
                      { value: 'uzun_donem_veya_2_plus', label: 'Uzun Dönem / 2+ Staj' },
                      { value: 'calisma_deneyimi_var', label: 'Yarı/Tam Zamanlı İş Deneyimi' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Kulüp ve Topluluk
                  </label>
                  <SegmentedOptions<ClubActivityLevel>
                    value={profile.clubActivity}
                    onSelect={(v) => update('clubActivity', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'uye', label: 'Üye' },
                      { value: 'aktif_ekip', label: 'Aktif Ekip' },
                      { value: 'yonetim_liderlik', label: 'Yönetim / Lider' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Sertifikalar
                  </label>
                  <SegmentedOptions<CertificationDepth>
                    value={profile.certificationDepth}
                    onSelect={(v) => update('certificationDepth', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'online_kurs', label: 'Online Kurs' },
                      { value: 'sektorel_belge', label: 'Sektörel Belge' },
                      { value: 'uluslararasi_sinav', label: 'Uluslararası Sınav' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Portföy / GitHub
                  </label>
                  <SegmentedOptions<PortfolioLevel>
                    value={profile.portfolioLevel}
                    onSelect={(v) => update('portfolioLevel', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'baslangic', label: 'Başlangıç' },
                      { value: 'aktif_guncel', label: 'Aktif & Güncel' },
                      { value: 'guclu_referansli', label: 'Güçlü / Canlı' },
                    ]}
                  />
                </div>
              </div>

              {/* Dinamik Ek Blok: Yeni Mezun, Çalışan veya 4. Sınıf İş Arama Sinyalleri */}
              {(!isStudent || profile.academicStage === 'sinif_4') && (
                <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                  <div className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-400">
                    {isStudent ? '4. SINIF İŞ / STAJ BAŞVURU SİNYALLERİ (İSTEĞE BAĞLI)' : 'AKTİF PİYASA & DENEYİM SİNYALLERİ'}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {!isStudent && (
                      <div>
                        <label htmlFor="exp-yrs" className="block text-[11px] text-zinc-400">
                          Tam Zamanlı İş Deneyimi (Yıl)
                        </label>
                        <input
                          id="exp-yrs"
                          type="number"
                          min={0}
                          max={35}
                          value={profile.experienceYears}
                          onChange={(e) => update('experienceYears', Math.max(0, Number(e.target.value) || 0))}
                          className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400"
                        />
                      </div>
                    )}
                    <div>
                      <label htmlFor="apps-3m" className="block text-[11px] text-zinc-400">
                        Son 3 Ay Başvuru Sayısı
                      </label>
                      <input
                        id="apps-3m"
                        type="number"
                        min={0}
                        max={300}
                        value={profile.applicationsLast3Months}
                        onChange={(e) => {
                          const apps = Math.max(0, Number(e.target.value) || 0);
                          onChange({
                            ...profile,
                            applicationsLast3Months: apps,
                            interviewsLast3Months: Math.min(profile.interviewsLast3Months, apps),
                          });
                        }}
                        className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400"
                      />
                    </div>
                    <div>
                      <label htmlFor="int-3m" className="block text-[11px] text-zinc-400">
                        Mülakat Daveti Sayısı
                      </label>
                      <input
                        id="int-3m"
                        type="number"
                        min={0}
                        max={Math.max(50, profile.applicationsLast3Months)}
                        value={profile.interviewsLast3Months}
                        onChange={(e) =>
                          update('interviewsLast3Months', Math.max(0, Number(e.target.value) || 0))
                        }
                        className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ========================================================== */}
          {/* STEP 3: D. YAPAY ZEKÂ KULLANIMI VE ADAPTASYON              */}
          {/* ========================================================== */}
          {step === 3 && (
            <>
              <div className="rounded border border-[#222630] bg-[#0B0C10] px-3.5 py-2.5 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-200">Ölçüm İlkesi:</span> Yalnızca AI araçlarını
                sık açmak yüksek adaptasyon sayılmaz. Model; bilgi tüketimi ile somut iş üretimi,
                otomasyon kurma ve alan içi proje geliştirme arasındaki farkı ayrıştırır.
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    ChatGPT, Claude, Gemini gibi AI araçlarını ne sıklıkla kullanıyorsun?
                  </label>
                  <SegmentedOptions<AiUsageFrequency>
                    value={profile.aiFrequency}
                    onSelect={(v) => update('aiFrequency', v)}
                    cols={2}
                    options={[
                      { value: 'hic', label: 'Hiç Kullanmıyorum' },
                      { value: 'ayda_birkac', label: 'Ayda Birkaç Kez' },
                      { value: 'haftada_birkac', label: 'Haftada Birkaç Kez' },
                      { value: 'her_gun', label: 'Her Gün' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    AI araçlarını bilgi almak için mi, yoksa iş üretmek için mi kullanıyorsun?
                  </label>
                  <SegmentedOptions<AiUsagePurpose>
                    value={profile.aiPurpose}
                    onSelect={(v) => update('aiPurpose', v)}
                    cols={2}
                    options={[
                      { value: 'kullanmiyorum', label: 'Kullanmıyorum' },
                      { value: 'sadece_bilgi_ozet', label: 'Sadece Bilgi / Özet', hint: 'Pasif soru-cevap' },
                      { value: 'karma_taslak', label: 'Taslak & Yardımcı', hint: 'Ödev / metin desteği' },
                      { value: 'aktif_is_uretimi', label: 'Aktif İş Üretimi', hint: 'Kod, analiz, ürün çıktısı' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  AI destekli otomasyon sistemleri geliştirebiliyor musun?
                </label>
                <SegmentedOptions<AiAutomationSkill>
                  value={profile.aiAutomationSkill}
                  onSelect={(v) => update('aiAutomationSkill', v)}
                  cols={4}
                  options={[
                    { value: 'hayir', label: 'Hayır' },
                    { value: 'hazir_araclar', label: 'Hazır Şablonlar', hint: 'Basit araç zinciri' },
                    { value: 'no_code_api', label: 'No-Code / API', hint: 'n8n, Make, Zapier, webhook' },
                    { value: 'ozel_sistem_kodlama', label: 'Özel Kod / Ajan', hint: 'Python/TS, RAG, ajan akışı' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    AI araçlarını kendi bölüm / meslek alanında uygulayabiliyor musun?
                  </label>
                  <SegmentedOptions<AiDomainApplication>
                    value={profile.aiDomainApplication}
                    onSelect={(v) => update('aiDomainApplication', v)}
                    cols={2}
                    options={[
                      { value: 'hayir', label: 'Hayır' },
                      { value: 'deneme_asamasinda', label: 'Deneme Aşamasında' },
                      { value: 'duzenli_uyguluyorum', label: 'Düzenli Uyguluyorum' },
                      { value: 'is_akisi_tasarliyorum', label: 'Özel İş Akışı Tasarlıyorum' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    AI kullanarak somut bir proje geliştirdin mi?
                  </label>
                  <SegmentedOptions<AiProjectBuilt>
                    value={profile.aiProjectBuilt}
                    onSelect={(v) => update('aiProjectBuilt', v)}
                    cols={2}
                    options={[
                      { value: 'hayir', label: 'Hayır' },
                      { value: 'kucuk_deneme', label: 'Küçük Denemeler' },
                      { value: 'tamamlanmis_1_proje', label: '1 Tamamlanmış Proje' },
                      { value: 'coklu_veya_canli_proje', label: 'Çoklu / Canlı Proje' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    AI’ın hedeflediğin mesleği nasıl etkileyeceğini düşünüyorsun?
                  </label>
                  <SegmentedOptions<AiEffectBelief>
                    value={profile.aiEffectBelief}
                    onSelect={(v) => update('aiEffectBelief', v)}
                    cols={2}
                    options={[
                      { value: 'buyuk_tehdit', label: 'Ciddi İş Kaybı Tehdidi' },
                      { value: 'hizli_donusum', label: 'Rolü Hızla Dönüştürecek' },
                      { value: 'verimlilik_firsati', label: 'Verimlilik & Fırsat Aracı' },
                      { value: 'sinirli_etki', label: 'Sınırlı Etki' },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Haftada AI teknolojilerini öğrenmeye ne kadar zaman ayırıyorsun?
                  </label>
                  <SegmentedOptions<AiLearningHoursWeekly>
                    value={profile.aiLearningHoursWeekly}
                    onSelect={(v) => update('aiLearningHoursWeekly', v)}
                    cols={4}
                    options={[
                      { value: '0', label: '0 saat' },
                      { value: '1_2', label: '1–2 saat' },
                      { value: '3_5', label: '3–5 saat' },
                      { value: '6_plus', label: '6+ saat' },
                    ]}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between border-t border-[#222630] bg-[#0B0C10] px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              if (step > 0) {
                setStep((s) => s - 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                onCancel();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded border border-[#272C37] bg-[#101216] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{step === 0 ? 'Başlangıç' : 'Önceki'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (step < STEPS.length - 1) {
                setStep((s) => s + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                onComplete();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
          >
            <span>{step === STEPS.length - 1 ? 'Analiz Raporunu Oluştur' : 'Devam Et'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
