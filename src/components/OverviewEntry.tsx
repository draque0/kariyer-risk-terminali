import { ArrowRight, ChevronRight } from 'lucide-react';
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
      {/* Top Analytical Header Grid */}
      <div className="grid grid-cols-1 gap-8 border-b border-[#222630] pb-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-500">
            TÜRKİYE & GLOBAL İŞ GÜCÜ ANALİZ MOTORU · GÜNCELLEME: {DATASET_META.updatedAt.toUpperCase()}
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Üniversite öğrencileri ve profesyoneller için veri odaklı kariyer riski ve yapay zekâ rekabet gücü analizi.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Bu bir kişilik veya kariyer testi değildir. Akademik profilinizi (bölüm zorluğuna göre kalibre
            edilmiş GPA), teknik yetkinliklerinizi, gerçek üretken AI adaptasyonunuzu ve hedef ülke/sektör
            iş gücü verilerini tek bir açıklanabilir istatistiksel modelde birleştirir.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartSurvey}
              className="inline-flex items-center gap-2 rounded bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              <span>Kişisel Değerlendirmeyi Başlat</span>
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

        {/* Live Macro Benchmark Table */}
        <div className="lg:col-span-5">
          <div className="rounded-md border border-[#222630] bg-[#101216]">
            <div className="flex items-center justify-between border-b border-[#222630] px-4 py-2.5">
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                MAKRO REFERANS GÖSTERGELERİ
              </span>
              <span className="font-mono-num text-[10px] text-zinc-500">2025–2026</span>
            </div>
            <div className="divide-y divide-[#1D2028] text-xs">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">TR Genel İşsizlik (TÜİK)</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  %{DATASET_META.trOverallUnemployment.toString().replace('.', ',')}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">TR 15–24 Genç İşsizlik (TÜİK)</span>
                <span className="font-mono-num font-semibold text-amber-400">
                  %{DATASET_META.trYouthUnemployment.toString().replace('.', ',')}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">TR Lisans Kayıtlı İstihdam / İlk İş Süresi</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  %{DATASET_META.trBachelorEmploymentRate.toString().replace('.', ',')} ·{' '}
                  {DATASET_META.trBachelorFirstJobMonths.toString().replace('.', ',')} ay
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-zinc-400">GenAI Maruziyeti / Tam Otomasyon Dilimi (ILO)</span>
                <span className="font-mono-num font-semibold text-zinc-100">
                  %{DATASET_META.iloGlobalGenAiExposure} / %{DATASET_META.iloHighRiskAutomationShare.toString().replace('.', ',')}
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

      {/* 4 Core Analytical Outputs — Compact Structural Strip */}
      <div className="mt-8">
        <div className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-500">
          ANALİZ MOTORU ÇIKTILARI
        </div>
        <div className="mt-3 grid grid-cols-1 divide-y divide-[#222630] rounded-md border border-[#222630] bg-[#101216] md:grid-cols-4 md:divide-x md:divide-y-0">
          <div className="p-4">
            <div className="font-mono-num text-[11px] text-zinc-500">01 / YERLEŞME</div>
            <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">Çift Ufuklu İş Bulma Olasılığı</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Önümüzdeki 6 ay için yerleşme olasılığının yanında öğrenciler için mezuniyet sonrası
              olasılık ayrıca hesaplanır.
            </p>
          </div>
          <div className="p-4">
            <div className="font-mono-num text-[11px] text-zinc-500">02 / AI ETKİSİ</div>
            <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">3’lü AI Etki & Üretken Adaptasyon</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Görev otomasyonu, mesleki dönüşüm ve AI fırsatı ayrıştırılır; pasif AI kullanımı ile
              gerçek proje/otomasyon üretimi ayrı puanlanır.
            </p>
          </div>
          <div className="p-4">
            <div className="font-mono-num text-[11px] text-zinc-500">03 / REKABET</div>
            <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">Sınıf-Duyarlı Rekabet & Kohort</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              GPA bölüm zorluğuyla kalibre edilir; 1–2. sınıftan staj beklenmez. Aynı bölüm, sınıf ve
              sektör benchmark’larıyla kıyaslanır.
            </p>
          </div>
          <div className="p-4">
            <div className="font-mono-num text-[11px] text-zinc-500">04 / 5–10 YIL</div>
            <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">Mesleki Gelecek & Gelişim Planı</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              5–10 yıllık istihdam, maaş, dayanıklılık ve yeni rol potansiyeli çıkarılır; ilk 3 ay,
              AI araçları, proje ve staj yol haritası verilir.
            </p>
          </div>
        </div>
      </div>

      {/* Starter Benchmark Scenarios */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <span className="font-mono-num text-[11px] uppercase tracking-wider text-zinc-500">
            HAZIR PROFİL SENARYOLARI (HIZLI İNCELEME)
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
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
                  <ChevronRight className="h-3.5 w-3.5 text-zinc-600 transition-colors group-hover:text-zinc-200" />
                </div>
                <h3 className="mt-2 text-sm font-semibold text-zinc-100">{preset.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">{preset.subtitle}</p>
              </div>
              <div className="mt-3 border-t border-[#1D2028] pt-2.5 font-mono-num text-[10px] text-zinc-500">
                Raporu aç ve düzenle →
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Transparent Data Sources Strip */}
      <div className="mt-8 rounded-md border border-[#222630] bg-[#101216] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D2028] pb-2.5">
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            MİMARİ & VERİ KAYNAKLARI
          </span>
          <span className="font-mono-num text-[10px] text-zinc-500">
            İstatistiksel Motor ≠ Yorum Katmanı · Yerel Tarayıcı Hesaplaması
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {DATA_SOURCES_CATALOG.slice(0, 4).map((src) => (
            <div key={src.id} className="text-xs">
              <span className="font-semibold text-zinc-200">{src.organization}</span>{' '}
              <span className="font-mono-num text-[10px] text-zinc-500">({src.period})</span>
              <p className="mt-0.5 text-[11px] text-zinc-400">{src.publication}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
