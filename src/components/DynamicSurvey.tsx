import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { DEPARTMENT_CATALOG, resolveDepartmentEntry } from '../data/catalogs/departments';
import {
  DOMAIN_POOL_LABELS,
  resolveDynamicQuestions,
} from '../data/catalogs/domainQuestions';
import {
  PROFESSION_CATALOG,
  type ProfessionCategory,
  resolveProfessionEntry,
} from '../data/catalogs/professions';
import { getSectorEntry, SECTOR_CATALOG } from '../data/catalogs/sectors';
import {
  ACADEMIC_STAGE_META,
  CITY_REFERENCES,
  COMPANY_PREFERENCE_CATALOG,
  CURRENT_ANALYSIS_YEAR,
  DESTINATION_MARKETS,
  inferUniversityTier,
  INTEREST_OPTIONS,
  UNIVERSITY_TIERS,
} from '../data/trLaborMarketData';
import { parseGpaInput } from '../engine/gpaParser';
import type {
  AcademicStage,
  AiAutomationSkill,
  AiDomainApplication,
  AiLearningHoursWeekly,
  AiProjectBuilt,
  AiUsageFrequency,
  AiUsagePurpose,
  CertificationDepth,
  ClubActivityLevel,
  CompanyPreferenceType,
  EducationContinuation,
  GpaScale,
  InternshipExperience,
  LanguageLevel,
  PortfolioLevel,
  ProjectExperience,
  StrictnessLevel,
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
  { id: 0, code: '01', title: 'Demografi & Eğitim', subtitle: 'Üniversite, bölüm, sınıf, mezuniyet yılı ve GPA' },
  { id: 1, code: '02', title: 'Hedef Meslek & Sektör', subtitle: 'İlgi alanları, spesifik pozisyon ve öncelikli sektörler' },
  { id: 2, code: '03', title: 'Dinamik Alan Soruları', subtitle: 'Bölümüne, hedef mesleğine ve sınıfına özel değerlendirme' },
  { id: 3, code: '04', title: 'Genel Yetkinlik & Deneyim', subtitle: 'Dil, teknik/analitik temel, proje, staj ve portföy' },
  { id: 4, code: '05', title: 'Yapay Zekâ Adaptasyonu', subtitle: 'Sıklık değil, mesleğe özgü üretken AI kapasitesi' },
  { id: 5, code: '06', title: 'İş Beklentileri & Tercihler', subtitle: 'Reel maaş beklentisi, şirket ölçeği ve esneklik' },
];

const PROFESSION_CATEGORIES: ProfessionCategory[] = [
  'Finans ve Ekonomi',
  'Yazılım ve Teknoloji',
  'Mühendislik',
  'İşletme ve Yönetim',
  'Hukuk',
  'Sağlık ve Tıp',
  'Mimarlık, Tasarım ve Medya',
  'Akademi, Eğitim ve Kamu',
];

function Segmented<T extends string>({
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
  const cls =
    cols === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : cols === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className={`grid gap-2 ${cls}`}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            className={`flex flex-col items-start rounded border px-3 py-2 text-left transition-colors ${
              active
                ? 'border-zinc-300 bg-zinc-800/80 text-zinc-50'
                : 'border-[#222630] bg-[#0B0C10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-medium">{opt.label}</span>
              {active && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
            </div>
            {opt.hint && <span className="mt-0.5 text-[11px] text-zinc-500">{opt.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}

function RatingRow({
  label,
  value,
  onSelect,
}: {
  label: string;
  value: number;
  onSelect: (v: number) => void;
}) {
  const labels = ['Temel', 'Gelişiyor', 'Orta', 'İleri', 'Güçlü'];
  return (
    <div className="flex flex-col justify-between gap-2 border-b border-[#1C1F27] py-2.5 last:border-b-0 sm:flex-row sm:items-center">
      <div>
        <span className="text-xs font-medium text-zinc-200">{label}</span>
        <span className="ml-2 font-mono-num text-[11px] text-zinc-500">
          {value}/5 · {labels[value - 1]}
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
                : 'border-[#222630] bg-[#0B0C10] text-zinc-400 hover:border-zinc-600'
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
  const [deptSearch, setDeptSearch] = useState('');
  const [profSearch, setProfSearch] = useState('');
  const [activeProfCat, setActiveProfCat] = useState<ProfessionCategory | 'Tümü'>('Tümü');
  const [customInterestDraft, setCustomInterestDraft] = useState('');
  const [gpaTouched, setGpaTouched] = useState(false);

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    onChange({ ...profile, [key]: value });
  };

  const stageMeta = ACADEMIC_STAGE_META[profile.academicStage];
  const gradYear = CURRENT_ANALYSIS_YEAR + stageMeta.yearsToGraduation;
  const resolvedDept = resolveDepartmentEntry(profile.departmentId, profile.customDepartmentName);
  const resolvedProf = resolveProfessionEntry(profile.targetProfessionId, profile.customProfessionName);
  const primarySector = getSectorEntry(profile.targetSectorIds[0] ?? resolvedProf.entry.defaultSectorId);
  const gpaParsed = parseGpaInput(profile.gpaRaw, profile.gpaScale);

  const dynamicResolution = useMemo(
    () =>
      resolveDynamicQuestions(
        resolvedDept.entry.domainPoolId,
        resolvedProf.entry.domainPoolId,
        profile.academicStage,
      ),
    [resolvedDept.entry.domainPoolId, resolvedProf.entry.domainPoolId, profile.academicStage],
  );

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return DEPARTMENT_CATALOG;
    return DEPARTMENT_CATALOG.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.faculty.toLowerCase().includes(q) ||
        d.keywords.some((k) => k.includes(q)),
    );
  }, [deptSearch]);

  const filteredProfessions = useMemo(() => {
    const q = profSearch.trim().toLowerCase();
    return PROFESSION_CATALOG.filter((p) => {
      const catMatch = activeProfCat === 'Tümü' || p.category === activeProfCat;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.includes(q))
      );
    });
  }, [profSearch, activeProfCat]);

  const toggleSector = (sectorId: string) => {
    const exists = profile.targetSectorIds.includes(sectorId);
    if (exists) {
      if (profile.targetSectorIds.length <= 1) return;
      update(
        'targetSectorIds',
        profile.targetSectorIds.filter((id) => id !== sectorId),
      );
    } else {
      update('targetSectorIds', [...profile.targetSectorIds, sectorId]);
    }
  };

  const moveSectorPriority = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= profile.targetSectorIds.length) return;
    const copy = [...profile.targetSectorIds];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    update('targetSectorIds', copy);
  };

  const toggleCompanyPref = (cid: CompanyPreferenceType) => {
    const exists = profile.companyPreferences.includes(cid);
    if (exists) {
      if (profile.companyPreferences.length <= 1) return;
      update(
        'companyPreferences',
        profile.companyPreferences.filter((x) => x !== cid),
      );
    } else {
      update('companyPreferences', [...profile.companyPreferences, cid]);
    }
  };

  const companyCoveragePreview = Math.min(
    100,
    Math.round(
      (COMPANY_PREFERENCE_CATALOG.filter((c) => profile.companyPreferences.includes(c.id)).reduce(
        (acc, c) => acc + c.marketShareWeight,
        0,
      ) /
        85) *
        100,
    ),
  );

  const marketSalaryHint = Math.round(
    resolvedProf.entry.entrySalaryTry2026 * primarySector.salaryMultiplier,
  );

  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {/* Progress Header */}
      <div className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-num text-[11px] text-zinc-400">
          <span>
            ADIM {step + 1}/{STEPS.length} · {STEPS[step].title.toUpperCase()}
          </span>
          <span>
            MEZUNİYET UFKU: <strong className="text-zinc-100">{gradYear}</strong> · %{progressPct}
          </span>
        </div>
        <div className="mt-1.5 h-1 w-full bg-[#1C1F27]">
          <div className="h-full bg-zinc-200 transition-all duration-200" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded border px-2 py-2 text-left transition-colors ${
                idx === step
                  ? 'border-zinc-400 bg-[#14171E] text-zinc-50'
                  : idx < step
                    ? 'border-[#222630] bg-[#101216] text-emerald-400'
                    : 'border-[#1C1F27] bg-[#0B0C10] text-zinc-500 hover:border-zinc-700'
              }`}
            >
              <div className="font-mono-num text-[10px]">{idx < step ? '✓' : s.code}</div>
              <div className="mt-0.5 truncate text-[11px] font-medium">{s.title}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Step Container */}
      <div className="rounded-md border border-[#222630] bg-[#101216]">
        <div className="border-b border-[#222630] px-5 py-4">
          <h2 className="text-base font-semibold text-zinc-50">
            {STEPS[step].code} · {STEPS[step].title}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">{STEPS[step].subtitle}</p>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* ============================================================== */}
          {/* STEP 0: DEMOGRAFİ, ÜNİVERSİTE, BÖLÜM VE GPA (BUG FIX #13)      */}
          {/* ============================================================== */}
          {step === 0 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="age-input" className="block text-xs font-medium text-zinc-300">
                    Yaş
                  </label>
                  <input
                    id="age-input"
                    type="text"
                    inputMode="numeric"
                    value={String(profile.age || '')}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^\d]/g, '');
                      update('age', clean === '' ? 0 : Math.min(65, Number(clean)));
                    }}
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label htmlFor="city-sel" className="block text-xs font-medium text-zinc-300">
                    Yaşadığın Şehir
                  </label>
                  <select
                    id="city-sel"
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

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Çalışmak İstediğin Coğrafya
                  </label>
                  <Segmented<WorkGeography>
                    value={profile.workGeography}
                    onSelect={(geo) =>
                      onChange({
                        ...profile,
                        workGeography: geo,
                        targetCountryId:
                          geo === 'turkiye'
                            ? 'tr'
                            : profile.targetCountryId === 'tr'
                              ? 'de'
                              : profile.targetCountryId,
                      })
                    }
                    cols={3}
                    options={[
                      { value: 'turkiye', label: 'Türkiye' },
                      { value: 'yurt_disi', label: 'Yurt Dışı' },
                      { value: 'her_ikisi', label: 'Her İkisi' },
                    ]}
                  />
                </div>
              </div>

              {profile.workGeography !== 'turkiye' && (
                <div>
                  <label htmlFor="target-country" className="block text-xs font-medium text-zinc-300">
                    Hedef Yurt Dışı Ülke / Bölge (OECD Verisi)
                  </label>
                  <select
                    id="target-country"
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

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-300">
                    Kaçıncı Sınıftasın / Eğitim Durumun
                  </label>
                  <span className="font-mono-num text-[11px] text-zinc-400">
                    Tahmini Mezuniyet: <strong className="text-zinc-100">{gradYear}</strong>
                  </span>
                </div>
                <Segmented<AcademicStage>
                  value={profile.academicStage}
                  onSelect={(st) =>
                    onChange({
                      ...profile,
                      academicStage: st,
                      educationStatus: st === 'mezun' ? 'mezun' : 'aktif_ogrenci',
                    })
                  }
                  cols={3}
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
                    placeholder="Örn. İTÜ, ODTÜ, Hacettepe, Ankara Üni."
                    className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label htmlFor="uni-tier" className="block text-xs font-medium text-zinc-300">
                    Üniversite Grubu (Not Çanı Kalibrasyonu)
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

              {/* Searchable Comprehensive Department Picker + Manual Entry */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-zinc-200">
                    Üniversite Bölümü ({DEPARTMENT_CATALOG.length - 1} Ayrı Bölüm + Manuel Giriş)
                  </label>
                  <span className="font-mono-num text-[11px] text-emerald-400">
                    Seçili: {resolvedDept.displayLabel}
                  </span>
                </div>

                <div className="relative mt-2.5">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    placeholder="Bölüm ara (örn. Endüstri, Uçak, Mekatronik, Tıp, Hukuk, Elektrik-Elektronik...)"
                    className="w-full rounded border border-[#272C37] bg-[#101216] py-2 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                  />
                </div>

                <div className="mt-2.5 grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredDepartments.map((d) => {
                    const active = profile.departmentId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...profile,
                            departmentId: d.id,
                            facultyName: d.faculty,
                          })
                        }
                        className={`rounded border px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-zinc-300 bg-zinc-800 text-zinc-50'
                            : 'border-[#1E222B] bg-[#101216] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        <div className="font-medium leading-snug">{d.name}</div>
                        <div className="mt-0.5 text-[10px] text-zinc-500">{d.faculty}</div>
                      </button>
                    );
                  })}
                </div>

                {profile.departmentId === 'diger_bolum' && (
                  <div className="mt-3 border-t border-[#1D2028] pt-3">
                    <label htmlFor="custom-dept" className="block text-[11px] font-medium text-zinc-300">
                      Bölümünü Manuel Yaz (Sistem en yakın kategoriye eşleştirip gösterir)
                    </label>
                    <input
                      id="custom-dept"
                      type="text"
                      value={profile.customDepartmentName}
                      onChange={(e) => update('customDepartmentName', e.target.value)}
                      placeholder="Örn. Nükleer Enerji Mühendisliği, Biyomühendislik..."
                      className="mt-1.5 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                    />
                    {profile.customDepartmentName.trim() && (
                      <p className="mt-1.5 font-mono-num text-[11px] text-amber-400">
                        Eşleştirme önizlemesi: {resolvedDept.displayLabel}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* BUG-FREE STRING GPA INPUT (#13) */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-200">
                    Genel Not Ortalaması (GPA) — Boş Bırakılabilir
                  </span>
                  <span className="font-mono-num text-[11px] text-zinc-400">
                    {gpaParsed.isEmpty
                      ? 'Boş (Eksik veri — sıfır sayılmaz)'
                      : gpaParsed.isValid && gpaParsed.normalized4 !== null
                        ? `Normalize 4’lük: ${gpaParsed.normalized4.toFixed(2)} / 4,00`
                        : 'Geçersiz değer'}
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
                      onChange={(e) => update('gpaScale', e.target.value as GpaScale)}
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-zinc-400"
                    >
                      <option value="4">4’lük Sistem (0 – 4,00)</option>
                      <option value="100">100’lük Sistem (0 – 100)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="gpa-raw" className="block text-[11px] text-zinc-400">
                      Not Ortalaması (nokta veya virgül ile)
                    </label>
                    <input
                      id="gpa-raw"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={profile.gpaRaw}
                      onChange={(e) => {
                        // Sadece rakam, nokta ve virgül girişine izin ver; ASLA 0 enjekte etme!
                        const cleaned = e.target.value.replace(/[^0-9.,]/g, '');
                        update('gpaRaw', cleaned);
                      }}
                      onBlur={() => setGpaTouched(true)}
                      placeholder={profile.gpaScale === '4' ? 'Örn. 2,75 veya 3.50' : 'Örn. 78,5'}
                      className={`mt-1 w-full rounded border bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 placeholder-zinc-600 outline-none ${
                        gpaTouched && !gpaParsed.isValid
                          ? 'border-red-500 focus:border-red-400'
                          : 'border-[#272C37] focus:border-zinc-400'
                      }`}
                    />
                    {gpaTouched && gpaParsed.error && (
                      <p className="mt-1 text-[11px] text-red-400">{gpaParsed.error}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="yks-raw" className="block text-[11px] text-zinc-400">
                      YKS Başarı Sırası (İsteğe bağlı)
                    </label>
                    <input
                      id="yks-raw"
                      type="text"
                      inputMode="numeric"
                      value={profile.yksRankRaw}
                      onChange={(e) => update('yksRankRaw', e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Örn. 12500"
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Eğitim Devam Durumu
                </label>
                <Segmented<EducationContinuation>
                  value={profile.educationStatus}
                  onSelect={(v) => update('educationStatus', v)}
                  cols={3}
                  options={[
                    { value: 'aktif_ogrenci', label: 'Eğitime Devam Ediyorum' },
                    { value: 'mezun', label: 'Mezunum' },
                    { value: 'donduruldu_veya_terk', label: 'Donduruldu / Ara Verdim' },
                  ]}
                />
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 1: İLGİ ALANLARI, HEDEF MESLEK VE BAĞIMSIZ SEKTÖRLER      */}
          {/* ============================================================== */}
          {step === 1 && (
            <>
              {/* Interests */}
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  İlgi Alanların (Çoklu seçim + serbest giriş)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {INTEREST_OPTIONS.map((tag) => {
                    const active = profile.interests.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          update(
                            'interests',
                            active
                              ? profile.interests.filter((x) => x !== tag)
                              : [...profile.interests, tag],
                          )
                        }
                        className={`rounded border px-2.5 py-1 text-xs transition-colors ${
                          active
                            ? 'border-zinc-300 bg-zinc-100 font-medium text-zinc-950'
                            : 'border-[#272C37] bg-[#0B0C10] text-zinc-400 hover:border-zinc-600'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                  {profile.customInterests.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'customInterests',
                            profile.customInterests.filter((x) => x !== tag),
                          )
                        }
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={customInterestDraft}
                    onChange={(e) => setCustomInterestDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const clean = customInterestDraft.trim();
                        if (clean && !profile.customInterests.includes(clean)) {
                          update('customInterests', [...profile.customInterests, clean]);
                        }
                        setCustomInterestDraft('');
                      }
                    }}
                    placeholder="Kendi ilgi alanını ekle (örn. Algoritmik Ticaret, Biyoenformatik)"
                    className="flex-1 rounded border border-[#272C37] bg-[#090A0D] px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = customInterestDraft.trim();
                      if (clean && !profile.customInterests.includes(clean)) {
                        update('customInterests', [...profile.customInterests, clean]);
                      }
                      setCustomInterestDraft('');
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#272C37] bg-[#14171E] px-3 py-1.5 text-xs text-zinc-200 hover:border-zinc-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Ekle
                  </button>
                </div>
              </div>

              {/* Searchable Categorized Target Profession (Independent!) */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-200">
                    Hedef Meslek / Pozisyon ({PROFESSION_CATALOG.length} Rol + Serbest Giriş)
                  </span>
                  <span className="font-mono-num text-[11px] text-emerald-400">
                    Seçili: {resolvedProf.displayLabel}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {(['Tümü', ...PROFESSION_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveProfCat(cat)}
                      className={`rounded border px-2 py-1 text-[11px] transition-colors ${
                        activeProfCat === cat
                          ? 'border-zinc-400 bg-zinc-800 text-zinc-100'
                          : 'border-[#1E222B] bg-[#101216] text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative mt-2.5">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={profSearch}
                    onChange={(e) => setProfSearch(e.target.value)}
                    placeholder="Pozisyon ara (örn. Quantitative Analyst, AI Engineer, Product Manager, Avukat...)"
                    className="w-full rounded border border-[#272C37] bg-[#101216] py-2 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                  />
                </div>

                <div className="mt-2.5 grid max-h-52 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProfessions.map((p) => {
                    const active = profile.targetProfessionId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => update('targetProfessionId', p.id)}
                        className={`rounded border px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-zinc-300 bg-zinc-800 text-zinc-50'
                            : 'border-[#1E222B] bg-[#101216] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        <div className="font-medium leading-snug">{p.name}</div>
                        <div className="mt-0.5 flex items-center justify-between font-mono-num text-[10px] text-zinc-500">
                          <span>{p.category}</span>
                          <span>Seçicilik {p.selectivityIndex}</span>
                        </div>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => update('targetProfessionId', 'custom_role')}
                    className={`rounded border px-2.5 py-2 text-left text-xs ${
                      profile.targetProfessionId === 'custom_role'
                        ? 'border-zinc-300 bg-zinc-800 text-zinc-50'
                        : 'border-dashed border-zinc-700 bg-[#101216] text-zinc-400 hover:border-zinc-500'
                    }`}
                  >
                    <div className="font-medium">+ Kendi Rolümü Yazacağım</div>
                    <div className="mt-0.5 text-[10px] text-zinc-500">Serbest pozisyon girişi</div>
                  </button>
                </div>

                {profile.targetProfessionId === 'custom_role' && (
                  <div className="mt-3 border-t border-[#1D2028] pt-3">
                    <input
                      type="text"
                      value={profile.customProfessionName}
                      onChange={(e) => update('customProfessionName', e.target.value)}
                      placeholder="Hedeflediğin pozisyonu yaz (örn. Quant Developer, Klinik Araştırma Uzmanı)"
                      className="w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                    />
                  </div>
                )}
              </div>

              {/* Independent Multi-Sector Selection + Priority Ordering */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-200">
                    Hedef Sektörler (Meslekten bağımsız, çoklu seçim ve öncelik sırası)
                  </span>
                  <span className="font-mono-num text-[11px] text-zinc-400">
                    {profile.targetSectorIds.length} sektör seçili
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SECTOR_CATALOG.map((s) => {
                    const idx = profile.targetSectorIds.indexOf(s.id);
                    const active = idx !== -1;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleSector(s.id)}
                        className={`rounded border px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'border-zinc-300 bg-zinc-800 font-medium text-zinc-50'
                            : 'border-[#222630] bg-[#101216] text-zinc-400 hover:border-zinc-600'
                        }`}
                      >
                        {active && (
                          <span className="mr-1.5 font-mono-num text-[10px] text-emerald-400">
                            #{idx + 1}
                          </span>
                        )}
                        {s.name}
                      </button>
                    );
                  })}
                </div>

                {profile.targetSectorIds.length > 1 && (
                  <div className="mt-3 border-t border-[#1D2028] pt-3">
                    <div className="font-mono-num text-[10px] uppercase text-zinc-500">
                      SEKTÖR ÖNCELİK SIRASI (#1 EN YÜKSEK AĞIRLIK)
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {profile.targetSectorIds.map((sid, idx) => {
                        const sec = getSectorEntry(sid);
                        return (
                          <div
                            key={sid}
                            className="flex items-center justify-between rounded border border-[#222630] bg-[#101216] px-3 py-1.5 text-xs"
                          >
                            <span>
                              <span className="mr-2 font-mono-num text-[11px] text-emerald-400">
                                #{idx + 1}
                              </span>
                              <span className="text-zinc-200">{sec.name}</span>
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveSectorPriority(idx, -1)}
                                className="rounded border border-[#272C37] p-1 text-zinc-400 hover:text-white disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === profile.targetSectorIds.length - 1}
                                onClick={() => moveSectorPriority(idx, 1)}
                                className="rounded border border-[#272C37] p-1 text-zinc-400 hover:text-white disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  value={profile.customSectorName}
                  onChange={(e) => update('customSectorName', e.target.value)}
                  placeholder="Listede olmayan ek sektör varsa yaz (isteğe bağlı)"
                  className="mt-3 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Kendi Şirketini Kurma
                  </label>
                  <Segmented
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
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Akademik Kariyer
                  </label>
                  <Segmented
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
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Uzaktan Çalışma Açıklığı
                  </label>
                  <Segmented
                    value={profile.remoteOpenness}
                    onSelect={(v) => update('remoteOpenness', v)}
                    cols={2}
                    options={[
                      { value: 'ofis_saha', label: 'Ofis / Saha' },
                      { value: 'hibrit', label: 'Hibrit' },
                      { value: 'uzaktan_tr', label: 'Uzaktan TR' },
                      { value: 'uzaktan_global', label: 'Global' },
                    ]}
                  />
                </div>
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 2: BÖLÜME, MESLEĞE VE SINIFA GÖRE DİNAMİK ALAN SORULARI   */}
          {/* ============================================================== */}
          {step === 2 && (
            <>
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-3.5 text-xs text-zinc-400">
                <div className="font-mono-num text-[10px] uppercase tracking-wider text-emerald-400">
                  DİNAMİK SORU MOTORU AKTİF · {dynamicResolution.questions.length} İLGİLİ SORU SEÇİLDİ
                </div>
                <p className="mt-1">
                  Ana havuz: <strong className="text-zinc-200">{DOMAIN_POOL_LABELS[dynamicResolution.primaryPool]}</strong>
                  {dynamicResolution.bridgePool && (
                    <>
                      {' '}· Hedef rol köprüsü:{' '}
                      <strong className="text-zinc-200">{DOMAIN_POOL_LABELS[dynamicResolution.bridgePool]}</strong>
                    </>
                  )}
                  . Sınıf seviyene ({stageMeta.label}) ve bölümüne ilgisiz sorular otomatik filtrelendi.
                </p>
              </div>

              <div className="space-y-5">
                {dynamicResolution.questions.map((q, idx) => {
                  const currentVal = profile.domainAnswers[q.id];
                  return (
                    <div key={q.id} className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono-num text-[10px] text-zinc-500">
                            SORU 0{idx + 1} · {DOMAIN_POOL_LABELS[q.poolId].split(' ')[0].toUpperCase()}
                          </span>
                          <h3 className="mt-0.5 text-xs font-semibold text-zinc-100">{q.label}</h3>
                          {q.helper && <p className="mt-0.5 text-[11px] text-zinc-500">{q.helper}</p>}
                        </div>
                        {typeof currentVal === 'number' && (
                          <span className="shrink-0 font-mono-num text-[11px] text-emerald-400">
                            {currentVal}/100
                          </span>
                        )}
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt) => {
                          const selected = currentVal === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                update('domainAnswers', {
                                  ...profile.domainAnswers,
                                  [q.id]: opt.value,
                                })
                              }
                              className={`flex items-center justify-between rounded border px-3 py-2 text-left text-xs transition-colors ${
                                selected
                                  ? 'border-zinc-300 bg-zinc-800 text-zinc-50'
                                  : 'border-[#222630] bg-[#101216] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {selected && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <label htmlFor="spec-note" className="block text-xs font-medium text-zinc-300">
                  Alan İçi Uzmanlaşmak İstediğin Alt Konu / Branş (İsteğe bağlı)
                </label>
                <input
                  id="spec-note"
                  type="text"
                  value={profile.domainSpecializationNote}
                  onChange={(e) => update('domainSpecializationNote', e.target.value)}
                  placeholder="Örn. Kardiyoloji, KVKK/AI Hukuku, Güç Elektroniği, Kantitatif Risk, Dağıtık Sistemler"
                  className="mt-1.5 w-full rounded border border-[#272C37] bg-[#090A0D] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-zinc-400"
                />
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 3: GENEL YETKİNLİKLER VE DENEYİM                          */}
          {/* ============================================================== */}
          {step === 3 && (
            <>
              {stageMeta.expectedInternshipWeight === 0 && (
                <div className="rounded border border-[#222630] bg-[#0B0C10] px-3.5 py-2.5 text-xs text-zinc-400">
                  <strong className="text-zinc-200">Sınıf Adaleti Aktif:</strong> {stageMeta.label}{' '}
                  düzeyinde staj veya iş deneyiminizin olmaması ceza puanı getirmez (0 nötr).
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">İngilizce Seviyesi</label>
                  <Segmented<LanguageLevel>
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
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">İkinci Yabancı Dil</label>
                  <Segmented<LanguageLevel>
                    value={profile.secondLanguageLevel}
                    onSelect={(v) => update('secondLanguageLevel', v)}
                    cols={3}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'a1_a2', label: 'A1–A2' },
                      { value: 'b1', label: 'B1' },
                      { value: 'b2', label: 'B2' },
                      { value: 'c1_c2', label: 'C1–C2' },
                    ]}
                  />
                </div>
              </div>

              <div className="rounded border border-[#222630] bg-[#0B0C10] px-4 py-1">
                <RatingRow label="Alan İçi Teknik Beceriler" value={profile.technicalSkillLevel} onSelect={(v) => update('technicalSkillLevel', v)} />
                <RatingRow label="Dijital Yetkinlikler" value={profile.digitalSkillLevel} onSelect={(v) => update('digitalSkillLevel', v)} />
                <RatingRow label="Analitik Düşünme" value={profile.analyticalThinkingLevel} onSelect={(v) => update('analyticalThinkingLevel', v)} />
                <RatingRow label="İletişim & Sunum" value={profile.communicationLevel} onSelect={(v) => update('communicationLevel', v)} />
                <RatingRow label="Problem Çözme" value={profile.problemSolvingLevel} onSelect={(v) => update('problemSolvingLevel', v)} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Proje Geliştirme Deneyimi</label>
                  <Segmented<ProjectExperience>
                    value={profile.projectExperience}
                    onSelect={(v) => update('projectExperience', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Henüz Yok' },
                      { value: 'ders_projesi', label: 'Ders Projeleri' },
                      { value: 'kisisel_1_2', label: '1–2 Kişisel / Ekip Projesi' },
                      { value: 'uretim_veya_yarisma_3_plus', label: '3+ Canlı / Yarışma / TÜBİTAK' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Staj / Saha Deneyimi</label>
                  <Segmented<InternshipExperience>
                    value={profile.internshipExperience}
                    onSelect={(v) => update('internshipExperience', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Henüz Yok' },
                      { value: 'kisa_donem_1', label: '1 Kısa Dönem Staj' },
                      { value: 'uzun_donem_veya_2_plus', label: 'Uzun Dönem / 2+ Staj' },
                      { value: 'calisma_deneyimi_var', label: 'Yarı / Tam Zamanlı Deneyim' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Kulüp / Topluluk</label>
                  <Segmented<ClubActivityLevel>
                    value={profile.clubActivity}
                    onSelect={(v) => update('clubActivity', v)}
                    cols={2}
                    options={[
                      { value: 'yok', label: 'Yok' },
                      { value: 'uye', label: 'Üye' },
                      { value: 'aktif_ekip', label: 'Aktif Ekip' },
                      { value: 'yonetim_liderlik', label: 'Liderlik' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Sertifikalar</label>
                  <Segmented<CertificationDepth>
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
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Portföy / GitHub</label>
                  <Segmented<PortfolioLevel>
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

              {/* Mezun / Aktif İş Arayan Ek Sinyalleri */}
              {!stageMeta.isStudent && (
                <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                  <div className="font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
                    MEZUN / PROFESYONEL İŞ ARAMA HUNİSİ
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="block text-[11px] text-zinc-400">Aktif İş Arıyor musun?</label>
                      <select
                        value={profile.isActivelySearching ? 'evet' : 'hayir'}
                        onChange={(e) => update('isActivelySearching', e.target.value === 'evet')}
                        className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-2.5 py-2 text-xs text-zinc-100"
                      >
                        <option value="evet">Evet</option>
                        <option value="hayir">Hayır</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400">İş Deneyimi (Yıl)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(profile.experienceYears)}
                        onChange={(e) => update('experienceYears', Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
                        className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-2.5 py-2 font-mono-num text-xs text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400">Son 3 Ay Başvuru</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(profile.applicationsLast3Months)}
                        onChange={(e) => update('applicationsLast3Months', Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
                        className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-2.5 py-2 font-mono-num text-xs text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400">Mülakat Sayısı</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(profile.interviewsLast3Months)}
                        onChange={(e) => update('interviewsLast3Months', Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
                        className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-2.5 py-2 font-mono-num text-xs text-zinc-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 4: YAPAY ZEKÂ KULLANIMI VE MESLEĞE ÖZGÜ ADAPTASYON        */}
          {/* ============================================================== */}
          {step === 4 && (
            <>
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-3.5 text-xs text-zinc-400">
                <div className="font-mono-num text-[10px] uppercase tracking-wider text-zinc-300">
                  {resolvedProf.entry.name.toUpperCase()} İÇİN AI YETKİNLİK ÇERÇEVESİ
                </div>
                <p className="mt-1 text-zinc-300">{resolvedProf.entry.aiDomainFrame}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    ChatGPT, Claude, Gemini gibi araçları ne sıklıkla kullanıyorsun?
                  </label>
                  <Segmented<AiUsageFrequency>
                    value={profile.aiFrequency}
                    onSelect={(v) => update('aiFrequency', v)}
                    cols={2}
                    options={[
                      { value: 'hic', label: 'Hiç' },
                      { value: 'ayda_birkac', label: 'Ayda Birkaç Kez' },
                      { value: 'haftada_birkac', label: 'Haftada Birkaç Kez' },
                      { value: 'her_gun', label: 'Her Gün' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Bilgi almak için mi, yoksa somut iş üretmek için mi kullanıyorsun?
                  </label>
                  <Segmented<AiUsagePurpose>
                    value={profile.aiPurpose}
                    onSelect={(v) => update('aiPurpose', v)}
                    cols={2}
                    options={[
                      { value: 'kullanmiyorum', label: 'Kullanmıyorum' },
                      { value: 'sadece_bilgi_ozet', label: 'Sadece Bilgi / Özet' },
                      { value: 'karma_taslak', label: 'Taslak & Yardımcı' },
                      { value: 'aktif_is_uretimi', label: 'Aktif İş Üretimi' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  AI destekli otomasyon veya iş akışı sistemleri geliştirebiliyor musun?
                </label>
                <Segmented<AiAutomationSkill>
                  value={profile.aiAutomationSkill}
                  onSelect={(v) => update('aiAutomationSkill', v)}
                  cols={4}
                  options={[
                    { value: 'hayir', label: 'Hayır' },
                    { value: 'hazir_araclar', label: 'Hazır Araç Şablonları' },
                    { value: 'no_code_api', label: 'No-Code / API (n8n, Make)' },
                    { value: 'ozel_sistem_kodlama', label: 'Özel Kod / Ajan / RAG' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    AI araçlarını kendi alanında düzenli uygulayabiliyor musun?
                  </label>
                  <Segmented<AiDomainApplication>
                    value={profile.aiDomainApplication}
                    onSelect={(v) => update('aiDomainApplication', v)}
                    cols={2}
                    options={[
                      { value: 'hayir', label: 'Hayır' },
                      { value: 'deneme_asamasinda', label: 'Deneme Aşamasında' },
                      { value: 'duzenli_uyguluyorum', label: 'Düzenli Uyguluyorum' },
                      { value: 'is_akisi_tasarliyorum', label: 'Özel Akış Tasarlıyorum' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    AI kullanarak somut bir proje / çalışma geliştirdin mi?
                  </label>
                  <Segmented<AiProjectBuilt>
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

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Haftada AI teknolojilerini öğrenmeye ne kadar zaman ayırıyorsun?
                </label>
                <Segmented<AiLearningHoursWeekly>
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
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 5: İŞ BEKLENTİLERİ, MAAŞ GERÇEKÇİLİĞİ & ŞİRKET TERCİHLERİ */}
          {/* ============================================================== */}
          {step === 5 && (
            <>
              {/* A. Maaş Beklentisi */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-200">
                    A. Başlangıç Maaş Beklentisi (2026 Reel TL Net Aylık)
                  </span>
                  <span className="font-mono-num text-[11px] text-zinc-400">
                    {resolvedProf.entry.name} · {primarySector.shortName} Referansı:{' '}
                    <strong className="text-zinc-100">
                      ~{marketSalaryHint.toLocaleString('tr-TR')} TL
                    </strong>
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {[35000, 50000, 65000, 85000, 110000, 150000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => update('expectedStartSalaryRaw', String(preset))}
                      className={`rounded border px-2.5 py-1 font-mono-num text-[11px] transition-colors ${
                        profile.expectedStartSalaryRaw === String(preset)
                          ? 'border-zinc-300 bg-zinc-100 font-semibold text-zinc-950'
                          : 'border-[#272C37] bg-[#101216] text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {preset.toLocaleString('tr-TR')} TL
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400">
                      Beklediğin Başlangıç Net Maaş (Serbest Tutar)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={profile.expectedStartSalaryRaw}
                      onChange={(e) =>
                        update('expectedStartSalaryRaw', e.target.value.replace(/[^0-9]/g, ''))
                      }
                      placeholder="Örn. 55000"
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400">
                      5 Yıl Sonraki Hedef Net Maaş (2026 Reel TL)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={profile.target5YearSalaryRaw}
                      onChange={(e) =>
                        update('target5YearSalaryRaw', e.target.value.replace(/[^0-9]/g, ''))
                      }
                      placeholder="Örn. 140000"
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 font-mono-num text-xs text-zinc-100 outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400">Maaş Beklentisi Esnekliği</label>
                    <select
                      value={profile.salaryFlexibility}
                      onChange={(e) => update('salaryFlexibility', e.target.value as StrictnessLevel)}
                      className="mt-1 w-full rounded border border-[#272C37] bg-[#101216] px-3 py-2 text-xs text-zinc-100"
                    >
                      <option value="cok_kati">Çok Katı (Altını Kabul Etmem)</option>
                      <option value="orta">Orta (Role Göre Esner)</option>
                      <option value="esnek">Esnek (Öncelik Öğrenme)</option>
                    </select>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] text-zinc-400">
                      Deneyim Kazanmak İçin Piyasa Altı Başlangıç Kabul Eder misin?
                    </label>
                    <Segmented
                      value={profile.acceptsBelowMarketForExp ? 'evet' : 'hayir'}
                      onSelect={(v) => update('acceptsBelowMarketForExp', v === 'evet')}
                      cols={2}
                      options={[
                        { value: 'evet', label: 'Evet, güçlü deneyim için' },
                        { value: 'hayir', label: 'Hayır, kabul etmem' },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] text-zinc-400">Birincil Kariyer Önceliğin</label>
                    <Segmented
                      value={profile.careerPriority}
                      onSelect={(v) => update('careerPriority', v)}
                      cols={4}
                      options={[
                        { value: 'maas', label: 'Maaş' },
                        { value: 'gelisim', label: 'Gelişim' },
                        { value: 'guvence', label: 'Güvence' },
                        { value: 'denge', label: 'Denge' },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* B. Şirket Tercihleri */}
              <div className="rounded border border-[#222630] bg-[#0B0C10] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-200">
                    B. Çalışmak İstediğin Şirket Tipleri (Çoklu Seçim)
                  </span>
                  <span className="font-mono-num text-[11px] text-zinc-400">
                    Açık Piyasa Havuz Kapsamı:{' '}
                    <strong className={companyCoveragePreview < 30 ? 'text-amber-400' : 'text-emerald-400'}>
                      %{companyCoveragePreview}
                    </strong>
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {COMPANY_PREFERENCE_CATALOG.map((c) => {
                    const active = profile.companyPreferences.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCompanyPref(c.id)}
                        className={`flex items-center justify-between rounded border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-zinc-300 bg-zinc-800 text-zinc-50'
                            : 'border-[#222630] bg-[#101216] text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span>{c.label}</span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <label className="mb-1.5 block text-[11px] text-zinc-400">
                    Bu Şirket Tercihlerin Ne Kadar Katı?
                  </label>
                  <Segmented<StrictnessLevel>
                    value={profile.companyPreferenceStrictness}
                    onSelect={(v) => update('companyPreferenceStrictness', v)}
                    cols={3}
                    options={[
                      { value: 'cok_kati', label: 'Çok Katı (Yalnız Seçtiklerim)' },
                      { value: 'orta', label: 'Orta (Öncelikli Ama Açık)' },
                      { value: 'esnek', label: 'Esnek (Doğru Rol Her Ölçekte Olur)' },
                    ]}
                  />
                </div>
              </div>

              {/* C, D, E. Çalışma Koşulları & Esneklik */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Tercih Edilen Çalışma Düzeni
                  </label>
                  <Segmented
                    value={profile.preferredWorkMode}
                    onSelect={(v) => update('preferredWorkMode', v)}
                    cols={4}
                    options={[
                      { value: 'uzaktan', label: 'Uzaktan' },
                      { value: 'hibrit', label: 'Hibrit' },
                      { value: 'ofis', label: 'Ofis/Saha' },
                      { value: 'fark_etmez', label: 'Fark Etmez' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Kariyer Yönelimi (Uzmanlık vs. Yöneticilik)
                  </label>
                  <Segmented
                    value={profile.careerTrackPreference}
                    onSelect={(v) => update('careerTrackPreference', v)}
                    cols={3}
                    options={[
                      { value: 'uzmanlik', label: 'Derin Uzmanlık' },
                      { value: 'yoneticilik', label: 'Yöneticilik' },
                      { value: 'hibrit', label: 'Hibrit' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { key: 'openToEntryLevel' as const, label: 'Başlangıç (Entry-Level) Pozisyonlara Açığım' },
                  { key: 'acceptsInternToFullTime' as const, label: 'Stajla Başlayıp Tam Zamanlıya Geçebilirim' },
                  { key: 'willingToRelocateCity' as const, label: 'Fırsat İçin Şehir Değiştirebilirim' },
                  { key: 'openToHorizontalPivot' as const, label: 'Yatay / Komşu Rol Geçişine Açığım' },
                  { key: 'openToInternalSwitch' as const, label: 'Şirket İçi Departman Değişimine Açığım' },
                  { key: 'onlySpecificCities' as const, label: 'Yalnızca Belirli Şehirlerde Çalışırım' },
                ].map((toggle) => {
                  const val = profile[toggle.key];
                  return (
                    <button
                      key={toggle.key}
                      type="button"
                      onClick={() => update(toggle.key, !val)}
                      className={`flex items-center justify-between rounded border px-3 py-2 text-left text-xs transition-colors ${
                        val
                          ? 'border-zinc-400 bg-zinc-800/70 text-zinc-100'
                          : 'border-[#222630] bg-[#0B0C10] text-zinc-500 hover:border-zinc-700'
                      }`}
                    >
                      <span>{toggle.label}</span>
                      <span className="ml-2 font-mono-num text-[10px]">
                        {val ? 'EVET' : 'HAYIR'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer Nav */}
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
            <span>{step === STEPS.length - 1 ? 'İstihdam & Risk Raporunu Oluştur' : 'Sonraki Adım'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
