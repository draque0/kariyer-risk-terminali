import { ArrowRight, ChevronRight } from 'lucide-react';
import { DEPARTMENT_CATALOG } from '../data/catalogs/departments';
import { PROFESSION_CATALOG } from '../data/catalogs/professions';
import { SECTOR_CATALOG } from '../data/catalogs/sectors';
import { PRESET_PROFILES } from '../data/defaultProfiles';
import { DATASET_META, DATA_SOURCES_CATALOG } from '../data/trLaborMarketData';
import type { UserProfile } from '../types/assessment';

interface OverviewEntryProps {
  onStartSurvey: () => void;
  onLoadPreset: (profile: UserProfile) => void;
}

export function OverviewEntry({ onStartSurvey, onLoadPreset }: OverviewEntryProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Analytical Split */}
      <div className="grid grid-cols-1 gap-8 border-b border-[#222630] pb-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-500">
            İSTİHDAM VE KARİYER RİSK TERMİNALİ · v{DATASET_META.version} · {DATASET_META.updatedAt.toUpperCase()}
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            İş piyasasındaki geleceğini öğren. Risklerini gör. Geleceğe hazırlan.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Başarılı olacağını söyleyen bir motivasyon testi değil. Mevcut koşullar, mezuniyet yılın,
            bölüm–meslek–sektör dengesi, maaş/şirket beklentilerin ve yapay zekâ dönüşümü altında
            gerçek istihdam şansını ve bunu hangi faktörlerin değiştirebileceğini analiz eder.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 font-mono-num text-[11px] text-zinc-400">
            <span>{DEPARTMENT_CATALOG.length - 1} Ayrı Bölüm</span>
            <span>·</span>
            <span>{PROFESSION_CATALOG.length} Hedef Rol</span>
            <span>·</span>
            <span>{SECTOR_CATALOG.length} Bağımsız Sektör</span>
            <span>·</span>
            <span>3 Senaryo × 3 Zaman Ufku</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartSurvey}
              className="inline-flex items-center gap-2 rounded bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              <span>Dinamik Değerlendirmeyi Başlat</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onLoadPreset(PRESET_PROFILES[0].profile)}
              className="inline-flex items-center gap-1.5 rounded border border-[#2A2F3A] bg-[#101216] px-4 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
            >
              <span>Örnek Raporu İncele</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Macro Benchmark Table */}
        <div className="lg:col-span-5">
          <div className="rounded-md border border-[#222630] bg-[#101216]">
            <div className="flex items-center justify-between border-b border-[#222630] px-4 py-2.5">
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                TEMEL REFERANS İSTATİSTİKLERİ
              </span>
              <span className="font-mono-num text-[10px] text-zinc-500">TÜİK · YÖK · ILO · WEF</span>
            </div>
            <div className="divide-y divide-[#1D2028] text-xs">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">TR Genel / 15–24 Genç İşsizlik (TÜİK)</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  %{DATASET_META.trOverallUnemployment} /{' '}
                  <span className="text-amber-400">%{DATASET_META.trYouthUnemployment}</span>
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">TR Lisans Kayıtlı İstihdam / İlk İş Süresi</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  %{DATASET_META.trBachelorEmploymentRate} · {DATASET_META.trBachelorFirstJobMonths} ay
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">GenAI Görev Maruziyeti / Tam Otomasyon (ILO)</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  %{DATASET_META.iloGlobalGenAiExposure} / %{DATASET_META.iloHighRiskAutomationShare}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">2030’a Kadar AI Dönüşümü Bekleyen İşveren (WEF)</span>
                <span className="font-mono-num font-semibold text-emerald-400">
                  %{DATASET_META.wefEmployersExpectingAiTransform}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Core Promises */}
      <div className="mt-8 grid grid-cols-1 divide-y divide-[#222630] rounded-md border border-[#222630] bg-[#101216] md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-4">
          <div className="font-mono-num text-[10px] text-zinc-500">01 / MEZUNİYET YILI & SURVIVAL</div>
          <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">
            Mezun olduğumda iş bulma ihtimalim ne kadar?
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
            Genel iş bulma, hedef pozisyonda işe girme ve maaş/şirket beklentini karşılayan iş olasılığını
            mezuniyet yılına göre 3 senaryo ve tahmini arama süresiyle (Survival) hesaplar.
          </p>
        </div>
        <div className="p-4">
          <div className="font-mono-num text-[10px] text-zinc-500">02 / 3’LÜ AI ETKİ & ADAPTASYON</div>
          <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">
            Yapay zekâ ve ekonomi mesleğimi nasıl etkileyecek?
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
            Otomasyon riski, mesleki dönüşüm ve AI fırsat skorunu ayırır. Tıp, Hukuk, Endüstri veya
            Yazılım için her alana özgü dinamik sorular ve AI çerçevesi uygular.
          </p>
        </div>
        <div className="p-4">
          <div className="font-mono-num text-[10px] text-zinc-500">03 / GERÇEKÇİ YOL HARİTASI</div>
          <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">
            Daha iyi bir konuma gelmek için bugün ne yapmalıyım?
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
            Bölüm–meslek köprü açıklarını, katı şirket/maaş beklenti risklerini, ilk 3 ay becerilerini,
            AI araçlarını, projeleri ve staj stratejisini net biçimde çıkarır.
          </p>
        </div>
      </div>

      {/* Starter Benchmark Scenarios */}
      <div className="mt-8">
        <div className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-500">
          ÖRNEK PROFİL SENARYOLARI (DOĞRUDAN İNCELE)
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRESET_PROFILES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadPreset(preset.profile)}
              className="group flex flex-col justify-between rounded-md border border-[#222630] bg-[#101216] p-4 text-left transition-colors hover:border-zinc-600 hover:bg-[#14171E]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {preset.tag}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-200" />
                </div>
                <h3 className="mt-2 text-xs font-semibold text-zinc-100">{preset.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{preset.subtitle}</p>
              </div>
              <div className="mt-3 border-t border-[#1D2028] pt-2 font-mono-num text-[10px] text-zinc-500">
                Raporu aç →
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sources Footer */}
      <div className="mt-8 rounded-md border border-[#222630] bg-[#101216] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D2028] pb-2">
          <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            VERİ KAYNAKLARI VE ŞEFFAFLIK
          </span>
          <span className="font-mono-num text-[10px] text-zinc-500">
            İstatistiksel Motor ≠ Yorum Katmanı · %100 Yerel Çalışma
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {DATA_SOURCES_CATALOG.map((src) => (
            <div key={src.id} className="text-[11px]">
              <div className="font-semibold text-zinc-200">{src.organization}</div>
              <div className="font-mono-num text-[10px] text-zinc-500">{src.period}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
