import type { DomainPoolId } from '../../types/assessment';

export type ProfessionCategory =
  | 'Finans ve Ekonomi'
  | 'Yazılım ve Teknoloji'
  | 'Mühendislik'
  | 'İşletme ve Yönetim'
  | 'Hukuk'
  | 'Sağlık ve Tıp'
  | 'Mimarlık, Tasarım ve Medya'
  | 'Akademi, Eğitim ve Kamu';

export interface ProfessionCatalogEntry {
  id: string;
  name: string;
  category: ProfessionCategory;
  domainPoolId: DomainPoolId;
  defaultSectorId: string;
  demandIndex: number; // 0-100
  selectivityIndex: number; // 0-100 (yüksek = giriş barajı çok seçici, ör. Quant / IB / PE)
  entrySalaryTry2026: number; // 2026 Türkiye net TL başlangıç medyanı
  automationRisk: number; // % görev otomasyon riski (ILO WP 140 / OECD)
  transformationRisk: number; // % mesleki dönüşüm riski (WEF 2025)
  aiOpportunityScore: number; // 0-100 AI kaldıraç fırsatı
  aiDomainFrame: string; // Mesleğe özgü AI yetkinlik tanımı
  coreSkills: string[];
  aiTools: { tool: string; useCase: string; domainRelevance: string }[];
  projectIdeas: { title: string; scope: string; portfolioSignal: string }[];
  preferredDomainPools: DomainPoolId[]; // Doğal uyum sağlayan bölüm havuzları
  keywords: string[];
}

interface CompactRoleSeed {
  id: string;
  name: string;
  category: ProfessionCategory;
  domainPoolId: DomainPoolId;
  defaultSectorId: string;
  demand: number;
  selectivity: number;
  salary: number;
  auto: number;
  trans: number;
  opp: number;
  skills: string[];
  preferredPools: DomainPoolId[];
  keywords?: string[];
}

const DOMAIN_AI_TEMPLATES: Record<
  DomainPoolId,
  {
    frame: string;
    tools: { tool: string; useCase: string; domainRelevance: string }[];
    projects: { title: string; scope: string; portfolioSignal: string }[];
  }
> = {
  finance_econ: {
    frame: 'Finansal veri modelleme, KAP/faaliyet raporu sentezi, Python ile risk/portföy simülasyonu ve kantitatif analiz otomasyonu.',
    tools: [
      { tool: 'Python (pandas, NumPy, statsmodels) + Claude/ChatGPT', useCase: 'Bilanço oranları, faktör analizi ve Monte Carlo simülasyonları', domainRelevance: 'Analist verimliliğini 3x artırır' },
      { tool: 'SQL + Power BI / DuckDB', useCase: 'Risk maruziyeti, kredi skoru ve nakit akışı panoları', domainRelevance: 'Kurumsal finans & hazine standardı' },
      { tool: 'NotebookLM / LLM Belge Sentezi', useCase: 'İzahname, SPK duyurusu ve analist raporu karşılaştırması', domainRelevance: 'Hızlı temel araştırma' },
    ],
    projects: [
      { title: 'BIST / Makro Veri ile Faktör & Risk Modelleme Reposu', scope: 'Python + SQL ile tarihsel getiri, oynaklık ve VaR/stres testi simülasyonu', portfolioSignal: 'Finans + nicel programlama birleşimini kanıtlar' },
      { title: 'Halka Açık Şirket DCF Değerleme ve Duyarlılık Raporu', scope: 'Gerçek KAP finansallarıyla tam değerleme modeli ve yatırım tezi notu', portfolioSignal: 'IB / Equity Research / PE mülakat standardı' },
    ],
  },
  cs_software: {
    frame: 'AI destekli yazılım geliştirme, mimari tasarım, test otomasyonu, RAG/agent boru hatları ve model değerlendirme (eval) mühendisliği.',
    tools: [
      { tool: 'Cursor / Claude Code / GitHub Copilot', useCase: 'Kod üretimi, refaktör, test ve dokümantasyon hızlandırma', domainRelevance: 'Modern mühendislik taban beklentisi' },
      { tool: 'OpenAI / Gemini / Anthropic API + Eval Framework', useCase: 'Üretim kalitesinde AI özellik ve ajan geliştirme', domainRelevance: 'Yüksek talep gören AI mühendisliği' },
      { tool: 'Docker + GitHub Actions + Bulut (AWS/GCP)', useCase: 'Ölçeklenebilir dağıtım ve gözlemlenebilirlik', domainRelevance: 'Junior → Mid geçiş anahtarı' },
    ],
    projects: [
      { title: 'Ölçülebilir Değerlendirme (Eval) Katmanlı AI Uygulaması', scope: 'Gerçek veri seti, doğruluk/gecikme metriği ve otomatik testlerle çalışan web/API servisi', portfolioSignal: 'Basit API sarıcısı değil mühendislik derinliği' },
      { title: 'Yüksek Eşzamanlılık / Veri İşleme Backend Servisi', scope: 'PostgreSQL + önbellek + Docker + CI/CD ile canlıya alınmış proje', portfolioSignal: 'Sistem tasarımı ve üretim disiplini kanıtı' },
    ],
  },
  industrial_ops: {
    frame: 'Operasyon araştırması, talep tahmini, tedarik zinciri optimizasyonu ve no-code/Python tabanlı iş süreci otomasyonu.',
    tools: [
      { tool: 'Python (PuLP / OR-Tools / pandas) + SQL', useCase: 'Rota, stok, çizelgeleme ve kârlılık optimizasyonu', domainRelevance: 'Endüstri mühendisliğinde yüksek kaldıraç' },
      { tool: 'Power BI / Tableau + İleri Excel', useCase: 'KPI takibi, darboğaz tespiti ve senaryo analizi', domainRelevance: 'Yönetim karar desteği' },
      { tool: 'n8n / Power Automate + LLM API', useCase: 'Raporlama, sipariş ve operasyon süreçlerini otomatikleştirme', domainRelevance: 'AI destekli süreç verimliliği' },
    ],
    projects: [
      { title: 'Stok ve Talep Tahmini Optimizasyon Modeli', scope: 'Gerçek perakende/üretim verisiyle güvenlik stoğu ve maliyet azaltım simülasyonu', portfolioSignal: 'Doğrudan ölçülebilir iş etkisi kanıtı' },
      { title: 'İş Süreci Otomasyon & Darboğaz Panosu', scope: 'SQL + BI + otomatik uyarı akışıyla uçtan uca operasyon prototipi', portfolioSignal: 'ERP / Operasyon / Danışmanlık geçiş gücü' },
    ],
  },
  electrical_electronics: {
    frame: 'Gömülü sistemler, sinyal işleme, kestirimci bakım için uç (edge) AI modelleri ve MATLAB/Simulink tabanlı simülasyon hızlandırma.',
    tools: [
      { tool: 'MATLAB / Simulink + Python (SciPy)', useCase: 'Kontrol döngüsü, sinyal/görüntü işleme ve donanım doğrulama', domainRelevance: 'Savunma & otomotiv Ar-Ge standardı' },
      { tool: 'KiCad / Altium + Edge AI (TensorFlow Lite / ONNX)', useCase: 'PCB tasarımı ve mikrodenetleyicide gerçek zamanlı anomali tespiti', domainRelevance: 'Donanım + AI nadir uzmanlık kesişimi' },
      { tool: 'LLM Destekli Datasheet & Standart Analizi', useCase: 'Bileşen seçimi ve test senaryosu oluşturma', domainRelevance: 'Ar-Ge tasarım döngüsünü hızlandırır' },
    ],
    projects: [
      { title: 'Mikrodenetleyici (STM32/ESP32) + Sensör Anomali Prototipi', scope: 'Gerçek zamanlı veri toplama, filtreleme ve hata tespiti çalışan donanım/yazılım demosu', portfolioSignal: 'Savunma ve gömülü sistem mülakatlarında çok güçlü' },
      { title: 'Çok Katmanlı PCB Tasarımı ve Simülasyon Dosyası', scope: 'Şematik, yerleşim, güç/termal analiz ve dokümantasyon portföyü', portfolioSignal: 'Doğrulanmış donanım mühendisliği kanıtı' },
    ],
  },
  mechanical_aero_energy: {
    frame: 'Generative CAD/FEA optimizasyonu, sayısal simülasyon, enerji/karbon modelleme ve kestirimci bakım analitiği.',
    tools: [
      { tool: 'SolidWorks / CATIA / Ansys + Generative Design', useCase: 'Mukavemet, akışkan (CFD) ve ağırlık optimizasyonu', domainRelevance: 'Havacılık, savunma ve üretim Ar-Ge standardı' },
      { tool: 'Python / MATLAB Mühendislik Analizi', useCase: 'Test verisi otomasyonu, termal ve enerji fizibilitesi', domainRelevance: 'Geleneksel CAD kullanıcısından ayrışma' },
      { tool: 'PVsyst / Power BI / SKDM Karbon Araçları', useCase: 'Enerji verimliliği ve yeşil dönüşüm raporlaması', domainRelevance: 'Hızla büyüyen enerji/iklim segmenti' },
    ],
    projects: [
      { title: 'CAD + FEA/CFD Tasarım Optimizasyon Portföyü', scope: 'Gerçek bir mekanik/havacılık/enerji parçasının yük, güvenlik katsayısı ve ağırlık iyileştirmesi', portfolioSignal: 'Mülakatlarda somut mühendislik muhakemesi kanıtı' },
      { title: 'Test Verisi veya Enerji Verimliliği Otomasyon Betiği', scope: 'Python/MATLAB ile deney veya üretim verisinden otomatik performans raporu', portfolioSignal: 'Dijital mühendislik adaptasyonu' },
    ],
  },
  law: {
    frame: 'Yapay zekâ destekli mevzuat/içtihat taraması, sözleşme risk incelemesi, KVKK/GDPR ve AB Yapay Zekâ Yasası (AI Act) uyumluluğu.',
    tools: [
      { tool: 'LegalTech & AI Sözleşme İnceleme İş Akışları', useCase: 'Riskli madde tespiti, kırmızı çizgi özeti ve emsal karar sınıflandırması', domainRelevance: 'Büro ve şirket hukuk müşavirliğinde hız çarpanı' },
      { tool: 'KVKK / GDPR / EU AI Act Uyum Matrisleri', useCase: 'Teknoloji şirketleri için veri işleme ve AI risk değerlendirmesi', domainRelevance: 'Yüksek ücretli ve hızla büyüyen niş alan' },
      { tool: 'NotebookLM / Yapılandırılmış Mevzuat Bilgi Tabanı', useCase: 'Karmaşık dava dosyası ve doktrin sentezi (kaynak doğrulamalı)', domainRelevance: 'Halüsinasyon kontrolüyle güvenli AI kullanımı' },
    ],
    projects: [
      { title: 'AI Ürünleri İçin KVKK + AB Yapay Zekâ Yasası Uyum Vaka Analizi', scope: 'Bir SaaS/FinTek ürünü üzerinden veri envanteri, aydınlatma ve risk sınıflandırması', portfolioSignal: 'Standart hukuk mezunu havuzundan belirgin ayrışma' },
      { title: 'İngilizce Ticari Sözleşme İnceleme & Risk Şerhi Çalışması', scope: 'SaaS / yatırım sözleşmesinde kritik sorumluluk maddelerinin analizi', portfolioSignal: 'Uluslararası hukuk bürosu ve kurumsal uyum sinyali' },
    ],
  },
  medicine_health: {
    frame: 'Klinik karar destek sistemlerini (CDSS) eleştirel değerlendirme, tıbbi görüntüleme AI sınırlarını anlama ve kanıta dayalı literatür sentezi.',
    tools: [
      { tool: 'PubMed / Consensus / Elicit + Zotero', useCase: 'Sistematik literatür taraması ve klinik kılavuz sentezi', domainRelevance: 'Akademik yayın ve uzmanlık araştırması hızı' },
      { tool: 'R / Python / SPSS Biyoistatistik', useCase: 'Klinik çalışma verisi analizi ve sağkalım/regresyon testleri', domainRelevance: 'Akademik tıp ve uluslararası klinik araştırma avantajı' },
      { tool: 'Klinik Karar Destek (CDSS) & Medikal AI Değerlendirme', useCase: 'AI tanı çıktılarında yanlış pozitif/negatif ve önyargı denetimi', domainRelevance: 'Geleceğin hekimliğinde zorunlu klinik okuryazarlık' },
    ],
    projects: [
      { title: 'Sistematik Derleme / Vaka Sunumu veya Biyoistatistik Çalışması', scope: 'Bir öğretim üyesi danışmanlığında ulusal/uluslararası kongre bildirisi veya makale', portfolioSignal: 'Akademik tıp, yurt dışı eşdeğerlik (USMLE/PLAB) ve Ar-Ge sinyali' },
      { title: 'Klinik Karar Destek AI Doğruluk Değerlendirme Notu', scope: 'Seçili uzmanlık alanında güncel AI tanı araçlarının klinik güvenilirlik incelemesi', portfolioSignal: 'Dijital sağlık ve klinik liderlik vizyonu' },
    ],
  },
  business_design_social: {
    frame: 'Veri analitiği, kullanıcı/pazar araştırması sentezi, AI destekli hızlı prototipleme ve CRM/pazarlama/operasyon otomasyonu.',
    tools: [
      { tool: 'SQL + GA4 / Looker Studio / Power BI', useCase: 'Büyüme, dönüşüm, kohort ve iş performansı ölçümü', domainRelevance: 'Karar mekanizmalarında sayısallaştırılmış etki' },
      { tool: 'Figma / AI Prototipleme + Kullanıcı Araştırma Sentezi', useCase: 'Hızlı ürün akışı ve tasarım sistemi doğrulaması', domainRelevance: 'Modern ürün ve tasarım ekipleri standardı' },
      { tool: 'n8n / HubSpot / Notion AI Otomasyonları', useCase: 'Tekrarlayan pazarlama, İK ve raporlama iş akışları', domainRelevance: 'Rutin görev otomasyonuna karşı kaldıraç' },
    ],
    projects: [
      { title: 'Gerçek Veri ve Metriklerle Vaka / Büyüme / Ürün Portföyü', scope: 'Problemi veriyle tanımlayan, deney/prototip ve ölçülebilir sonuç içeren 2 vaka çalışması', portfolioSignal: 'Teorik CV yerine kanıtlanmış iş yargısı' },
      { title: 'AI Destekli Araştırma veya CRM İş Akışı Prototipi', scope: 'Müşteri/kullanıcı geri bildirimlerini otomatik analiz eden çalışan akış', portfolioSignal: 'Yeni nesil hibrit uzman profili' },
    ],
  },
};

const ROLE_SEEDS: CompactRoleSeed[] = [
  // === FİNANS VE EKONOMİ (17) ===
  { id: 'investment_banking_analyst', name: 'Investment Banking Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 66, selectivity: 92, salary: 68000, auto: 46, trans: 84, opp: 90, skills: ['DCF & M&A Finansal Modelleme', 'Muhasebe / UFRS & Şirket Değerleme', 'İleri Excel + Sunum Disiplini'], preferredPools: ['finance_econ', 'industrial_ops', 'business_design_social'], keywords: ['ib', 'yatırım bankacılığı', 'm&a'] },
  { id: 'equity_research_analyst', name: 'Equity Research Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 62, selectivity: 86, salary: 58000, auto: 56, trans: 88, opp: 92, skills: ['Hisse Değerleme & Sektör Analizi', 'Python/Veri ile Temel Araştırma', 'CFA Seviye 1+ Disiplini'], preferredPools: ['finance_econ', 'industrial_ops'], keywords: ['hisse', 'araştırma', 'borsa'] },
  { id: 'quantitative_analyst', name: 'Quantitative Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'fintech', demand: 78, selectivity: 95, salary: 82000, auto: 32, trans: 86, opp: 96, skills: ['Python / C++ & Sayısal Hesaplama', 'Olasılık, Stokastik Süreçler & İstatistik', 'Finansal Türev & Risk Modelleme'], preferredPools: ['finance_econ', 'cs_software', 'industrial_ops'], keywords: ['quant', 'kantitatif', 'nicel'] },
  { id: 'quantitative_researcher', name: 'Quantitative Researcher', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'fintech', demand: 74, selectivity: 97, salary: 92000, auto: 28, trans: 88, opp: 97, skills: ['İleri İstatistik, Zaman Serileri & ML', 'Python / C++ Araştırma Altyapısı', 'Piyasa Mikroyapısı & Sinyal Tasarımı'], preferredPools: ['finance_econ', 'cs_software', 'industrial_ops'], keywords: ['quant research', 'alfa', 'algoritmik'] },
  { id: 'portfolio_manager', name: 'Portfolio Manager', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 60, selectivity: 91, salary: 72000, auto: 40, trans: 82, opp: 91, skills: ['Varlık Dağılımı & Portföy Optimizasyonu', 'Makroekonomi & Risk Yönetimi', 'SPK / CFA Lisans Yetkinliği'], preferredPools: ['finance_econ', 'industrial_ops'], keywords: ['portföy', 'fon yönetimi'] },
  { id: 'risk_analyst', name: 'Risk Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 76, selectivity: 74, salary: 52000, auto: 54, trans: 82, opp: 88, skills: ['Kredi / Piyasa Riski (VaR, PD/LGD)', 'SQL + Python Risk Modelleme', 'BDDK / Basel Regülasyon Bilgisi'], preferredPools: ['finance_econ', 'industrial_ops', 'cs_software'], keywords: ['risk', 'kredi riski', 'frm'] },
  { id: 'financial_analyst', name: 'Financial Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 78, selectivity: 66, salary: 46000, auto: 58, trans: 83, opp: 88, skills: ['Bütçe, Nakit Akışı & FP&A Modelleme', 'SQL + Power BI Finansal Raporlama', 'UFRS & Mali Tablo Analizi'], preferredPools: ['finance_econ', 'business_design_social', 'industrial_ops'], keywords: ['finansal analist', 'fp&a', 'bütçe'] },
  { id: 'corporate_finance_specialist', name: 'Corporate Finance Specialist', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 72, selectivity: 72, salary: 50000, auto: 52, trans: 80, opp: 86, skills: ['Sermaye Yapısı & Finansman Modelleme', 'M&A / Fizibilite ve Değerleme', 'Kurumsal Mali Raporlama'], preferredPools: ['finance_econ', 'business_design_social', 'industrial_ops'], keywords: ['kurumsal finans'] },
  { id: 'treasury_analyst', name: 'Treasury Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 70, selectivity: 74, salary: 52000, auto: 52, trans: 78, opp: 85, skills: ['Likidite, Kur & Faiz Riski (Hedging)', 'Para ve Sermaye Piyasası Araçları', 'SQL / Python Hazine Analitiği'], preferredPools: ['finance_econ', 'industrial_ops'], keywords: ['hazine', 'fx', 'likidite'] },
  { id: 'private_equity_analyst', name: 'Private Equity Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 52, selectivity: 95, salary: 74000, auto: 42, trans: 81, opp: 89, skills: ['LBO Modelleme & Due Diligence', 'Sektör & Operasyonel Değer Yaratma', 'Yatırım Komitesi Sunumu'], preferredPools: ['finance_econ', 'industrial_ops', 'business_design_social'], keywords: ['pe', 'özel sermaye'] },
  { id: 'venture_capital_analyst', name: 'Venture Capital Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'girisimcilik_startup', demand: 55, selectivity: 90, salary: 58000, auto: 44, trans: 82, opp: 90, skills: ['Birim Ekonomi (SaaS/Startup Metrikleri)', 'Pazar Boyutlandırma & Deal Sourcing', 'Teknoloji Trend & Kurucu Değerlendirme'], preferredPools: ['finance_econ', 'industrial_ops', 'cs_software', 'business_design_social'], keywords: ['vc', 'girişim sermayesi', 'startup'] },
  { id: 'financial_controller', name: 'Financial Controller', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'uretim', demand: 74, selectivity: 64, salary: 48000, auto: 62, trans: 82, opp: 84, skills: ['Maliyet Muhasebesi & ERP (SAP FI/CO)', 'UFRS / Vergi ve İç Kontrol', 'Otomatik Raporlama & BI'], preferredPools: ['finance_econ', 'business_design_social'], keywords: ['kontrolör', 'mali kontrol', 'sap'] },
  { id: 'actuary', name: 'Actuary', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 72, selectivity: 80, salary: 56000, auto: 48, trans: 80, opp: 89, skills: ['Olasılık, Hayat/Elementer Fiyatlama', 'Python / R Aktüeryal Modelleme', 'Aktüerya Sınavları & Regülasyon'], preferredPools: ['finance_econ', 'industrial_ops'], keywords: ['aktüer', 'sigorta'] },
  { id: 'trader', name: 'Trader', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 56, selectivity: 91, salary: 68000, auto: 55, trans: 88, opp: 92, skills: ['Piyasa Mikroyapısı & Emir İcra Stratejisi', 'Python ile Backtest & Risk Limiti', 'Makro Haber ve Oynaklık Yönetimi'], preferredPools: ['finance_econ', 'cs_software', 'industrial_ops'], keywords: ['trading', 'piyasa', 'algoritmik'] },
  { id: 'data_analyst_finance', name: 'Data Analyst (Finance)', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'fintech', demand: 82, selectivity: 72, salary: 54000, auto: 50, trans: 85, opp: 92, skills: ['SQL + Python Finansal Veri İşleme', 'Power BI / Tableau Karar Panoları', 'Finansal KPI & Anomali Analizi'], preferredPools: ['finance_econ', 'industrial_ops', 'cs_software'], keywords: ['veri analisti', 'finans veri'] },
  { id: 'investment_analyst', name: 'Investment Analyst', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'finans_bankacilik', demand: 68, selectivity: 82, salary: 56000, auto: 50, trans: 84, opp: 90, skills: ['Çoklu Varlık Değerleme & Makro Analiz', 'Python/Excel Portföy Analitiği', 'Yatırım Tezi Yazımı'], preferredPools: ['finance_econ', 'industrial_ops'], keywords: ['yatırım analisti'] },
  { id: 'financial_engineer', name: 'Financial Engineer', category: 'Finans ve Ekonomi', domainPoolId: 'finance_econ', defaultSectorId: 'fintech', demand: 74, selectivity: 92, salary: 78000, auto: 34, trans: 85, opp: 95, skills: ['Stokastik Kalkülüs & Türev Fiyatlama', 'Python / C++ Sayısal Yöntemler', 'Risk ve Portföy Optimizasyonu'], preferredPools: ['finance_econ', 'cs_software', 'industrial_ops'], keywords: ['finansal mühendislik'] },

  // === YAZILIM VE TEKNOLOJİ (16) ===
  { id: 'software_engineer', name: 'Software Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 84, selectivity: 76, salary: 56000, auto: 36, trans: 88, opp: 95, skills: ['Veri Yapıları, Algoritmalar & Sistem Tasarımı', 'Temiz Kod, Test & Git İş Akışı', 'AI Destekli Mühendislik & Bulut'], preferredPools: ['cs_software', 'electrical_electronics', 'industrial_ops'], keywords: ['swe', 'yazılım mühendisi'] },
  { id: 'backend_developer', name: 'Backend Developer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 83, selectivity: 74, salary: 55000, auto: 38, trans: 86, opp: 94, skills: ['API Tasarımı, Veritabanı (SQL/NoSQL)', 'Ölçeklenebilirlik, Önbellek & Güvenlik', 'Docker / Bulut Dağıtımı'], preferredPools: ['cs_software', 'electrical_electronics'], keywords: ['backend', 'node', 'java', 'go', 'python'] },
  { id: 'frontend_developer', name: 'Frontend Developer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 74, selectivity: 74, salary: 50000, auto: 48, trans: 89, opp: 93, skills: ['TypeScript, React/Next.js & Durum Yönetimi', 'Performans, Erişilebilirlik & Test', 'AI Destekli Hızlı Ürün Arayüzü'], preferredPools: ['cs_software', 'business_design_social'], keywords: ['frontend', 'react', 'web'] },
  { id: 'full_stack_developer', name: 'Full Stack Developer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 82, selectivity: 72, salary: 54000, auto: 40, trans: 88, opp: 95, skills: ['Uçtan Uca TypeScript/API/SQL Mimarisi', 'Ürün Odaklı Hızlı Teslimat', 'AI Entegrasyonu ve Bulut Dağıtım'], preferredPools: ['cs_software', 'industrial_ops'], keywords: ['fullstack', 'full stack'] },
  { id: 'ai_engineer', name: 'AI Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yapay_zeka', demand: 90, selectivity: 86, salary: 72000, auto: 24, trans: 92, opp: 98, skills: ['LLM / RAG / Agent Mimarisi & Eval', 'Python, FastAPI & Vektör/Veri Altyapısı', 'Gecikme, Güvenlik ve Maliyet Optimizasyonu'], preferredPools: ['cs_software', 'finance_econ', 'electrical_electronics'], keywords: ['yapay zeka mühendisi', 'llm', 'agent'] },
  { id: 'ml_engineer', name: 'Machine Learning Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yapay_zeka', demand: 86, selectivity: 88, salary: 74000, auto: 26, trans: 90, opp: 97, skills: ['PyTorch / Scikit-Learn & Model Eğitimi', 'MLOps, Özellik Deposu & Dağıtım', 'İstatistiksel Doğrulama ve Ölçekleme'], preferredPools: ['cs_software', 'finance_econ', 'electrical_electronics'], keywords: ['ml', 'makine öğrenmesi'] },
  { id: 'data_scientist', name: 'Data Scientist', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yapay_zeka', demand: 80, selectivity: 82, salary: 62000, auto: 36, trans: 86, opp: 94, skills: ['İstatistik, Nedensel Çıkarım & Deney Tasarımı', 'Python + SQL + ML Modelleme', 'İş Problemini KPI’a Bağlama'], preferredPools: ['cs_software', 'finance_econ', 'industrial_ops'], keywords: ['veri bilimci'] },
  { id: 'data_engineer', name: 'Data Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 86, selectivity: 78, salary: 64000, auto: 32, trans: 84, opp: 93, skills: ['SQL, Spark/dbt/Airflow Veri Boru Hatları', 'Veri Ambarı & Bulut Mimari', 'Veri Kalitesi ve Akış (Streaming) Sistemleri'], preferredPools: ['cs_software', 'industrial_ops'], keywords: ['veri mühendisi', 'etl', 'spark'] },
  { id: 'cybersecurity_analyst', name: 'Cybersecurity Analyst', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 88, selectivity: 76, salary: 60000, auto: 28, trans: 80, opp: 92, skills: ['Ağ/Uygulama Güvenliği & Tehdit Avcılığı', 'Linux, SIEM/SOC ve Zafiyet Analizi', 'AI Destekli Savunma & Uyumluluk'], preferredPools: ['cs_software', 'electrical_electronics'], keywords: ['siber güvenlik', 'soc', 'pentest'] },
  { id: 'cloud_engineer', name: 'Cloud Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 85, selectivity: 78, salary: 64000, auto: 30, trans: 82, opp: 92, skills: ['AWS / Azure / GCP Mimari', 'Terraform (IaC) ve Ağ Güvenliği', 'Maliyet ve Yüksek Erişilebilirlik'], preferredPools: ['cs_software', 'electrical_electronics'], keywords: ['bulut', 'aws', 'azure'] },
  { id: 'devops_engineer', name: 'DevOps Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 86, selectivity: 78, salary: 64000, auto: 30, trans: 82, opp: 93, skills: ['Kubernetes, Docker & CI/CD Otomasyonu', 'Linux, Gözlemlenebilirlik & SRE', 'Altyapı Kodu (Terraform / Ansible)'], preferredPools: ['cs_software', 'electrical_electronics'], keywords: ['devops', 'sre', 'kubernetes'] },
  { id: 'robotics_engineer', name: 'Robotics Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'electrical_electronics', defaultSectorId: 'savunma_sanayii', demand: 82, selectivity: 84, salary: 64000, auto: 20, trans: 78, opp: 93, skills: ['ROS2, C++/Python & Kontrol Teorisi', 'Algılama (SLAM / Görüntü İşleme)', 'Gömülü Donanım Entegrasyonu'], preferredPools: ['electrical_electronics', 'cs_software', 'mechanical_aero_energy'], keywords: ['robotik', 'otonom', 'ros'] },
  { id: 'embedded_systems_engineer', name: 'Embedded Systems Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'electrical_electronics', defaultSectorId: 'savunma_sanayii', demand: 87, selectivity: 78, salary: 60000, auto: 22, trans: 68, opp: 84, skills: ['C / C++, RTOS ve Mikrodenetleyiciler', 'Haberleşme Protokolleri (CAN, SPI, I2C)', 'Donanım Hata Ayıklama ve Test'], preferredPools: ['electrical_electronics', 'cs_software'], keywords: ['gömülü', 'stm32', 'fpga', 'firmware'] },
  { id: 'blockchain_developer', name: 'Blockchain Developer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'fintech', demand: 60, selectivity: 84, salary: 68000, auto: 34, trans: 84, opp: 90, skills: ['Solidity / Rust Akıllı Sözleşme Güvenliği', 'Kriptografi ve Dağıtık Sistemler', 'Denetim (Audit) ve Web3 Altyapısı'], preferredPools: ['cs_software', 'finance_econ'], keywords: ['web3', 'solidity', 'kripto'] },
  { id: 'ai_researcher', name: 'AI Researcher', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yapay_zeka', demand: 76, selectivity: 96, salary: 84000, auto: 18, trans: 94, opp: 99, skills: ['Derin Öğrenme Teorisi & Matematik', 'PyTorch Deney Altyapısı & Hakemli Yayın', 'Özgün Mimari ve Ölçekleme Araştırması'], preferredPools: ['cs_software', 'finance_econ', 'electrical_electronics'], keywords: ['ai araştırma', 'deep learning'] },
  { id: 'product_engineer', name: 'Product Engineer', category: 'Yazılım ve Teknoloji', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 84, selectivity: 80, salary: 62000, auto: 32, trans: 89, opp: 96, skills: ['Full Stack Mühendislik + Ürün Analitiği', 'Hızlı Deney / A-B Testi & Kullanıcı Empatisi', 'AI Özellik Tasarımı ve Teslimatı'], preferredPools: ['cs_software', 'industrial_ops'], keywords: ['ürün mühendisi'] },

  // === MÜHENDİSLİK (21) ===
  { id: 'industrial_engineer', name: 'Industrial Engineer', category: 'Mühendislik', domainPoolId: 'industrial_ops', defaultSectorId: 'uretim', demand: 82, selectivity: 64, salary: 46000, auto: 40, trans: 78, opp: 88, skills: ['Operasyon Araştırması & İstatistik', 'Python / SQL / Excel Veri Analitiği', 'ERP, Yalın Üretim ve Süreç İyileştirme'], preferredPools: ['industrial_ops'], keywords: ['endüstri mühendisi'] },
  { id: 'mechanical_engineer', name: 'Mechanical Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'uretim', demand: 85, selectivity: 64, salary: 47000, auto: 24, trans: 64, opp: 79, skills: ['CAD/CAM & Sonlu Elemanlar (FEA)', 'Üretim Yöntemleri, Malzeme & Termodinamik', 'Kalite ve Saha Test Doğrulama'], preferredPools: ['mechanical_aero_energy'], keywords: ['makine mühendisi'] },
  { id: 'electrical_engineer', name: 'Electrical Engineer', category: 'Mühendislik', domainPoolId: 'electrical_electronics', defaultSectorId: 'enerji', demand: 86, selectivity: 66, salary: 50000, auto: 22, trans: 62, opp: 78, skills: ['Güç Sistemleri, YG/OG ve Enerji Dağıtımı', 'PLC / SCADA ve Endüstriyel Otomasyon', 'Elektrik Proje ve Standart Uyumu'], preferredPools: ['electrical_electronics', 'mechanical_aero_energy'], keywords: ['elektrik mühendisi'] },
  { id: 'electronics_engineer', name: 'Electronics Engineer', category: 'Mühendislik', domainPoolId: 'electrical_electronics', defaultSectorId: 'savunma_sanayii', demand: 85, selectivity: 72, salary: 54000, auto: 24, trans: 68, opp: 84, skills: ['Analog/Sayısal Devre ve PCB Tasarımı', 'Sinyal İşleme / FPGA / MATLAB', 'Test ve Laboratuvar Ölçüm Sistemleri'], preferredPools: ['electrical_electronics'], keywords: ['elektronik mühendisi', 'pcb'] },
  { id: 'computer_engineer', name: 'Computer Engineer', category: 'Mühendislik', domainPoolId: 'cs_software', defaultSectorId: 'yazilim', demand: 83, selectivity: 74, salary: 55000, auto: 34, trans: 86, opp: 94, skills: ['Bilgisayar Mimarisi, İşletim Sistemleri & Ağ', 'Algoritmalar ve Üretim Seviyesi Kodlama', 'AI / Bulut Sistem Entegrasyonu'], preferredPools: ['cs_software', 'electrical_electronics'], keywords: ['bilgisayar mühendisi'] },
  { id: 'mechatronics_engineer', name: 'Mechatronics Engineer', category: 'Mühendislik', domainPoolId: 'electrical_electronics', defaultSectorId: 'otomotiv', demand: 83, selectivity: 70, salary: 50000, auto: 22, trans: 70, opp: 84, skills: ['Mekanik + Elektronik + Gömülü Entegrasyon', 'PLC / Robotik & Hareket Kontrolü', 'Simülasyon ve Prototipleme'], preferredPools: ['electrical_electronics', 'mechanical_aero_energy'], keywords: ['mekatronik'] },
  { id: 'aerospace_engineer', name: 'Aerospace Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'havacilik', demand: 86, selectivity: 80, salary: 62000, auto: 20, trans: 66, opp: 84, skills: ['Aerodinamik, Yapısal Analiz (FEA/CFD)', 'Uçuş Mekaniği & Sistem Mühendisliği', 'MATLAB/Python Simülasyon ve Sertifikasyon'], preferredPools: ['mechanical_aero_energy', 'electrical_electronics'], keywords: ['uçak', 'uzay', 'havacılık'] },
  { id: 'automotive_engineer', name: 'Automotive Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'otomotiv', demand: 82, selectivity: 68, salary: 49000, auto: 24, trans: 72, opp: 82, skills: ['EV Güç Aktarma, Batarya & Termal Yönetim', 'CAD/CAE & IATF 16949 Kalite', 'Araç Dinamiği ve Test'], preferredPools: ['mechanical_aero_energy', 'electrical_electronics'], keywords: ['otomotiv'] },
  { id: 'civil_engineer', name: 'Civil Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'insaat', demand: 72, selectivity: 58, salary: 43000, auto: 26, trans: 58, opp: 74, skills: ['Yapısal Tasarım, Deprem Yönetmeliği & BIM', 'Şantiye, Metraj ve Maliyet Kontrolü', 'Geoteknik / Altyapı Proje Yönetimi'], preferredPools: ['mechanical_aero_energy'], keywords: ['inşaat mühendisi'] },
  { id: 'chemical_engineer', name: 'Chemical Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'uretim', demand: 78, selectivity: 66, salary: 48000, auto: 26, trans: 62, opp: 78, skills: ['Proses Tasarımı & Aspen/Simülasyon', 'Kalite, İSG ve Enerji Verimliliği', 'Ar-Ge, Polimer/İlaç/Batarya Süreçleri'], preferredPools: ['mechanical_aero_energy'], keywords: ['kimya mühendisi'] },
  { id: 'biomedical_engineer', name: 'Biomedical Engineer', category: 'Mühendislik', domainPoolId: 'electrical_electronics', defaultSectorId: 'saglik_teknolojileri', demand: 76, selectivity: 72, salary: 48000, auto: 24, trans: 72, opp: 86, skills: ['Tıbbi Cihaz Elektroniği & Sinyal/Görüntü İşleme', 'ISO 13485 / MDR Regülasyon Bilgisi', 'Biyomedikal Veri & AI Analitiği'], preferredPools: ['electrical_electronics', 'medicine_health', 'mechanical_aero_energy'], keywords: ['biyomedikal'] },
  { id: 'materials_engineer', name: 'Materials Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'savunma_sanayii', demand: 80, selectivity: 68, salary: 49000, auto: 22, trans: 60, opp: 78, skills: ['Malzeme Karakterizasyonu, Kompozit & Metalurji', 'Hasar Analizi ve Isıl İşlem', 'Savunma/Havacılık/Batarya Malzemeleri'], preferredPools: ['mechanical_aero_energy'], keywords: ['malzeme', 'metalurji'] },
  { id: 'environmental_engineer', name: 'Environmental Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'enerji', demand: 77, selectivity: 62, salary: 45000, auto: 26, trans: 64, opp: 80, skills: ['SKDM (CBAM), ISO 14064 & Karbon Ayak İzi', 'ÇED, Su/Atık Yönetimi ve Çevre Mevzuatı', 'ESG Veri Raporlama'], preferredPools: ['mechanical_aero_energy'], keywords: ['çevre mühendisi', 'esg'] },
  { id: 'energy_systems_engineer', name: 'Energy Systems Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'enerji', demand: 84, selectivity: 68, salary: 52000, auto: 23, trans: 64, opp: 82, skills: ['GES / RES / Depolama Fizibilitesi', 'Enerji Verimliliği Etüdü & SCADA', 'Karbon ve Enerji Piyasası Modelleme'], preferredPools: ['mechanical_aero_energy', 'electrical_electronics'], keywords: ['enerji mühendisi'] },
  { id: 'control_automation_engineer', name: 'Control and Automation Engineer', category: 'Mühendislik', domainPoolId: 'electrical_electronics', defaultSectorId: 'uretim', demand: 87, selectivity: 70, salary: 54000, auto: 20, trans: 68, opp: 85, skills: ['PLC / SCADA (Siemens, Rockwell) & HMI', 'Kontrol Sistemleri, MATLAB & Endüstri 4.0', 'Saha Devreye Alma ve Robotik Hücre'], preferredPools: ['electrical_electronics', 'mechanical_aero_energy'], keywords: ['kontrol', 'otomasyon', 'plc'] },
  { id: 'manufacturing_engineer', name: 'Manufacturing Engineer', category: 'Mühendislik', domainPoolId: 'industrial_ops', defaultSectorId: 'uretim', demand: 86, selectivity: 60, salary: 46000, auto: 26, trans: 66, opp: 80, skills: ['Yalın Üretim (Kaizen / Six Sigma)', 'Üretim Hattı Dengeleme & ERP', 'Otomasyon ve Kalite Mühendisliği'], preferredPools: ['industrial_ops', 'mechanical_aero_energy'], keywords: ['üretim mühendisi'] },
  { id: 'process_engineer', name: 'Process Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'uretim', demand: 82, selectivity: 64, salary: 48000, auto: 28, trans: 66, opp: 82, skills: ['Süreç Optimizasyonu & İstatistiksel Proses Kontrol', 'Verimlilik, Maliyet ve Kalite Analizi', 'Dijital İkiz / Veri Tabanlı İzleme'], preferredPools: ['mechanical_aero_energy', 'industrial_ops'], keywords: ['proses mühendisi'] },
  { id: 'systems_engineer', name: 'Systems Engineer', category: 'Mühendislik', domainPoolId: 'electrical_electronics', defaultSectorId: 'savunma_sanayii', demand: 84, selectivity: 78, salary: 60000, auto: 24, trans: 72, opp: 86, skills: ['Gereksinim Yönetimi, MBSE & Sistem Mimarisi', 'Doğrulama, Entegrasyon ve Risk Yönetimi', 'Çapraz Disiplinli Teknik Koordinasyon'], preferredPools: ['electrical_electronics', 'mechanical_aero_energy', 'cs_software', 'industrial_ops'], keywords: ['sistem mühendisi', 'mbse'] },
  { id: 'rd_engineer', name: 'R&D Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'savunma_sanayii', demand: 82, selectivity: 76, salary: 56000, auto: 22, trans: 74, opp: 88, skills: ['Deney Tasarımı (DoE), Prototipleme & Simülasyon', 'Patent / Literatür Analizi & TÜBİTAK Projeleri', 'Hesaplamalı Modelleme'], preferredPools: ['mechanical_aero_energy', 'electrical_electronics', 'cs_software'], keywords: ['ar-ge', 'r&d'] },
  { id: 'supply_chain_engineer', name: 'Supply Chain Engineer', category: 'Mühendislik', domainPoolId: 'industrial_ops', defaultSectorId: 'lojistik', demand: 82, selectivity: 64, salary: 47000, auto: 38, trans: 76, opp: 86, skills: ['Ağ Tasarımı, Stok ve Talep Tahmini', 'SAP MM/SD & SQL Veri Analizi', 'S&OP ve Küresel Tedarik Risk Yönetimi'], preferredPools: ['industrial_ops'], keywords: ['tedarik zinciri'] },
  { id: 'naval_marine_engineer', name: 'Naval Architect / Marine Engineer', category: 'Mühendislik', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'uretim', demand: 82, selectivity: 66, salary: 54000, auto: 22, trans: 58, opp: 76, skills: ['Gemi Hidrodinamiği, Yapısal CAD & Klas Kuralları', 'Tersane Üretim & Deniz Sistemleri', 'Yeşil Yakıt ve Enerji Verimliliği'], preferredPools: ['mechanical_aero_energy'], keywords: ['gemi', 'denizcilik'] },

  // === İŞLETME VE YÖNETİM (11) ===
  { id: 'management_consultant', name: 'Management Consultant', category: 'İşletme ve Yönetim', domainPoolId: 'business_design_social', defaultSectorId: 'danismanlik', demand: 68, selectivity: 90, salary: 64000, auto: 44, trans: 84, opp: 92, skills: ['Yapılandırılmış Vaka Çözümü & Strateji', 'Finansal / Veri Modelleme (Excel, SQL, Python)', 'Üst Düzey Sunum ve Paydaş İletişimi'], preferredPools: ['industrial_ops', 'finance_econ', 'business_design_social'], keywords: ['yönetim danışmanı', 'mbb', 'strateji'] },
  { id: 'business_analyst', name: 'Business Analyst', category: 'İşletme ve Yönetim', domainPoolId: 'industrial_ops', defaultSectorId: 'yazilim', demand: 82, selectivity: 68, salary: 49000, auto: 46, trans: 82, opp: 90, skills: ['SQL, Veri Görselleştirme ve KPI Tasarımı', 'İş Süreç Analizi & Gereksinim Yazımı', 'AI Destekli Analiz ve Otomasyon'], preferredPools: ['industrial_ops', 'finance_econ', 'business_design_social', 'cs_software'], keywords: ['iş analisti', 'ba'] },
  { id: 'strategy_analyst', name: 'Strategy Analyst', category: 'İşletme ve Yönetim', domainPoolId: 'finance_econ', defaultSectorId: 'danismanlik', demand: 66, selectivity: 82, salary: 54000, auto: 46, trans: 83, opp: 90, skills: ['Pazar & Rekabet Modelleme', 'Birim Ekonomi ve Finansal Senaryo Analizi', 'Yönetim Raporlama'], preferredPools: ['finance_econ', 'industrial_ops', 'business_design_social'], keywords: ['strateji analisti'] },
  { id: 'product_manager', name: 'Product Manager', category: 'İşletme ve Yönetim', domainPoolId: 'industrial_ops', defaultSectorId: 'yazilim', demand: 78, selectivity: 82, salary: 62000, auto: 36, trans: 86, opp: 94, skills: ['Ürün Keşfi, Metrik/Cohort Analizi (SQL)', 'Önceliklendirme, Yol Haritası & AI Ürün Tasarımı', 'Mühendislik ve Tasarım Liderliği'], preferredPools: ['industrial_ops', 'cs_software', 'business_design_social'], keywords: ['ürün yöneticisi', 'pm'] },
  { id: 'project_manager', name: 'Project Manager', category: 'İşletme ve Yönetim', domainPoolId: 'industrial_ops', defaultSectorId: 'yazilim', demand: 76, selectivity: 66, salary: 50000, auto: 44, trans: 78, opp: 86, skills: ['Kapsam, Bütçe, Risk & Çevik (Agile/PMP) Planlama', 'Paydaş ve Tedarikçi Koordinasyonu', 'AI Destekli Takip ve Raporlama'], preferredPools: ['industrial_ops', 'mechanical_aero_energy', 'business_design_social'], keywords: ['proje yöneticisi', 'pmp'] },
  { id: 'business_development_specialist', name: 'Business Development Specialist', category: 'İşletme ve Yönetim', domainPoolId: 'business_design_social', defaultSectorId: 'eticaret', demand: 76, selectivity: 62, salary: 44000, auto: 40, trans: 74, opp: 84, skills: ['B2B Ortaklık, Müzakere ve Satış Hunisi', 'Pazar Genişleme & Gelir Modelleme', 'CRM ve AI Destekli Lead Araştırması'], preferredPools: ['business_design_social', 'industrial_ops', 'finance_econ'], keywords: ['iş geliştirme', 'bd'] },
  { id: 'operations_manager', name: 'Operations Manager', category: 'İşletme ve Yönetim', domainPoolId: 'industrial_ops', defaultSectorId: 'lojistik', demand: 80, selectivity: 66, salary: 50000, auto: 38, trans: 74, opp: 85, skills: ['Süreç Yönetimi, Kapasite ve Maliyet Kontrolü', 'Veri Odaklı Operasyon KPI Takibi', 'Ekip ve Kriz Yönetimi'], preferredPools: ['industrial_ops', 'business_design_social'], keywords: ['operasyon yöneticisi'] },
  { id: 'supply_chain_analyst', name: 'Supply Chain Analyst', category: 'İşletme ve Yönetim', domainPoolId: 'industrial_ops', defaultSectorId: 'lojistik', demand: 81, selectivity: 64, salary: 45000, auto: 46, trans: 79, opp: 88, skills: ['SQL / Excel / Power BI Stok & Lojistik Analitiği', 'Talep Tahmini ve ERP Modülleri', 'Tedarik Maliyet Optimizasyonu'], preferredPools: ['industrial_ops', 'finance_econ', 'business_design_social'], keywords: ['tedarik analisti'] },
  { id: 'marketing_specialist', name: 'Marketing Specialist', category: 'İşletme ve Yönetim', domainPoolId: 'business_design_social', defaultSectorId: 'eticaret', demand: 74, selectivity: 62, salary: 40000, auto: 58, trans: 88, opp: 90, skills: ['Dijital Performans, GA4 & Dönüşüm Analizi', 'Marka Konumlandırma & İçerik Stratejisi', 'AI Destekli Kampanya ve CRM Otomasyonu'], preferredPools: ['business_design_social'], keywords: ['pazarlama', 'dijital pazarlama'] },
  { id: 'growth_manager', name: 'Growth Manager', category: 'İşletme ve Yönetim', domainPoolId: 'business_design_social', defaultSectorId: 'eticaret', demand: 78, selectivity: 78, salary: 56000, auto: 44, trans: 88, opp: 94, skills: ['Deneysel Büyüme, A/B Testi & CRO', 'CAC/LTV, Attribution ve SQL Analitiği', 'Otomasyon ve AI Büyüme İş Akışları'], preferredPools: ['business_design_social', 'industrial_ops', 'cs_software'], keywords: ['growth', 'büyüme'] },
  { id: 'hr_specialist', name: 'Human Resources Specialist', category: 'İşletme ve Yönetim', domainPoolId: 'business_design_social', defaultSectorId: 'danismanlik', demand: 68, selectivity: 62, salary: 39000, auto: 56, trans: 80, opp: 84, skills: ['İK Analitiği (People Analytics) & İş Hukuku', 'Yetenek Kazanımı ve İşveren Markası', 'AI Destekli Değerlendirme & Süreç Otomasyonu'], preferredPools: ['business_design_social'], keywords: ['insan kaynakları', 'ik', 'hr'] },

  // === HUKUK, SAĞLIK, MİMARLIK, TASARIM, AKADEMİ & KAMU ===
  { id: 'tech_privacy_lawyer', name: 'Teknoloji & Veri Koruma Avukatı (KVKK / AI Hukuku)', category: 'Hukuk', domainPoolId: 'law', defaultSectorId: 'danismanlik', demand: 76, selectivity: 78, salary: 52000, auto: 44, trans: 86, opp: 92, skills: ['KVKK, GDPR ve AB Yapay Zekâ Yasası', 'Teknoloji / SaaS Sözleşmeleri & Hukuk İngilizcesi', 'AI Destekli Sözleşme ve Uyum Analizi'], preferredPools: ['law'], keywords: ['teknoloji hukuku', 'kvkk', 'ai hukuku', 'bilişim hukuku'] },
  { id: 'corporate_lawyer', name: 'Şirketler / M&A Avukatı & Hukuk Müşaviri', category: 'Hukuk', domainPoolId: 'law', defaultSectorId: 'danismanlik', demand: 68, selectivity: 78, salary: 48000, auto: 52, trans: 84, opp: 88, skills: ['Ticaret Hukuku, M&A ve Sözleşme Müzakeresi', 'İngilizce Hukuk Yazımı ve Uyumluluk', 'LegalTech & AI Belge İnceleme'], preferredPools: ['law'], keywords: ['avukat', 'şirketler hukuku', 'hukuk müşaviri'] },
  { id: 'litigation_attorney', name: 'Dava Avukatı / Hakimlik-Savcılık Rotası', category: 'Hukuk', domainPoolId: 'law', defaultSectorId: 'kamu', demand: 62, selectivity: 76, salary: 42000, auto: 46, trans: 76, opp: 82, skills: ['Usul Hukuku, İçtihat Araştırması & Savunma', 'Dilekçe ve Duruşma Pratiği', 'AI Destekli İçtihat Sentezi (Doğrulamalı)'], preferredPools: ['law'], keywords: ['dava', 'hakim', 'savcı', 'adliye'] },
  { id: 'clinical_physician', name: 'Klinik Hekim / Uzman Doktor (TUS Rotası)', category: 'Sağlık ve Tıp', domainPoolId: 'medicine_health', defaultSectorId: 'saglik_teknolojileri', demand: 94, selectivity: 72, salary: 85000, auto: 16, trans: 58, opp: 80, skills: ['Klinik Tanı, Hasta Yönetimi ve Uzmanlık (TUS)', 'İngilizce Tıbbi Literatür Takibi', 'Klinik Karar Destek AI Sistemlerini Değerlendirme'], preferredPools: ['medicine_health'], keywords: ['doktor', 'hekim', 'tıp', 'cerrah', 'dahiliye', 'tus'] },
  { id: 'medical_researcher_pharma', name: 'Klinik Araştırmacı / Medikal Bilim Uzmanı (MSL / Pharma)', category: 'Sağlık ve Tıp', domainPoolId: 'medicine_health', defaultSectorId: 'saglik_teknolojileri', demand: 82, selectivity: 78, salary: 68000, auto: 24, trans: 72, opp: 88, skills: ['Klinik Araştırma (GCP), Biyoistatistik & Yayın', 'Farmakovijilans / İlaç Geliştirme', 'AI Literatür ve Klinik Veri Sentezi'], preferredPools: ['medicine_health'], keywords: ['ilaç', 'klinik araştırma', 'msl', 'eczacı', 'biyoteknoloji'] },
  { id: 'healthcare_clinician', name: 'Diş Hekimi / Eczacı / Hemşire / Fizyoterapist', category: 'Sağlık ve Tıp', domainPoolId: 'medicine_health', defaultSectorId: 'saglik_teknolojileri', demand: 86, selectivity: 60, salary: 54000, auto: 18, trans: 52, opp: 74, skills: ['Klinik Uygulama ve Hasta Güvenliği', 'Dijital Sağlık Sistemleri & Sağlık Turizmi Dili', 'Sürekli Mesleki Uzmanlaşma'], preferredPools: ['medicine_health'], keywords: ['hemşire', 'diş hekimi', 'fizyoterapist', 'sağlık'] },
  { id: 'architect_bim', name: 'Mimar / BIM & Sürdürülebilir Yapı Uzmanı', category: 'Mimarlık, Tasarım ve Medya', domainPoolId: 'mechanical_aero_energy', defaultSectorId: 'insaat', demand: 70, selectivity: 68, salary: 44000, auto: 36, trans: 76, opp: 86, skills: ['BIM (Revit), Parametrik Tasarım & Detay', 'Yeşil Bina (LEED/BREEAM) & Maliyet', 'AI Destekli Konsept & Görselleştirme'], preferredPools: ['mechanical_aero_energy', 'business_design_social'], keywords: ['mimar', 'bim', 'revit'] },
  { id: 'ui_ux_product_designer', name: 'UI/UX & Dijital Ürün Tasarımcısı', category: 'Mimarlık, Tasarım ve Medya', domainPoolId: 'business_design_social', defaultSectorId: 'yazilim', demand: 76, selectivity: 74, salary: 52000, auto: 42, trans: 86, opp: 92, skills: ['Kullanıcı Araştırması, Figma Tasarım Sistemleri', 'Etkileşimli Prototipleme & Erişilebilirlik', 'AI Destekli Tasarım & Front-End Okuryazarlığı'], preferredPools: ['business_design_social', 'cs_software'], keywords: ['ux', 'ui', 'tasarımcı', 'figma'] },
  { id: 'game_developer_designer', name: 'Oyun Geliştirici / Oyun Tasarımcısı', category: 'Mimarlık, Tasarım ve Medya', domainPoolId: 'cs_software', defaultSectorId: 'oyun_sektoru', demand: 72, selectivity: 76, salary: 52000, auto: 36, trans: 84, opp: 92, skills: ['Unity / Unreal (C# / C++) ve Oyun Mimarisi', 'Oyun Ekonomisi, Telemetri & LiveOps', 'AI Destekli Prototipleme ve Varlık Akışı'], preferredPools: ['cs_software', 'business_design_social'], keywords: ['oyun', 'unity', 'unreal'] },
  { id: 'academic_researcher', name: 'Akademisyen / Bilimsel Araştırmacı', category: 'Akademi, Eğitim ve Kamu', domainPoolId: 'finance_econ', defaultSectorId: 'egitim_teknolojileri', demand: 60, selectivity: 82, salary: 48000, auto: 28, trans: 74, opp: 88, skills: ['Araştırma Tasarımı, İstatistik & Kodlama (R/Python)', 'Uluslararası Hakemli Yayın & Akademik İngilizce', 'AI Literatür Sentezi ve Açık Veri Bilimi'], preferredPools: ['finance_econ', 'cs_software', 'medicine_health', 'mechanical_aero_energy', 'law', 'business_design_social'], keywords: ['akademisyen', 'doktora', 'araştırmacı'] },
  { id: 'policy_public_specialist', name: 'Kamu / Düzenleyici Kurum Uzmanı (TCMB, SPK, BDDK, Politika)', category: 'Akademi, Eğitim ve Kamu', domainPoolId: 'finance_econ', defaultSectorId: 'kamu', demand: 60, selectivity: 84, salary: 54000, auto: 42, trans: 70, opp: 82, skills: ['Kamu Ekonomisi, Mevzuat & Kurum Sınavları (KPSS/YDS)', 'Veri ve Politika Etki Analizi', 'Raporlama ve Stratejik İletişim'], preferredPools: ['finance_econ', 'law', 'industrial_ops', 'business_design_social'], keywords: ['kamu', 'tcmb', 'spk', 'bddk', 'politika'] },
  { id: 'educator_edtech', name: 'Eğitmen / Öğretim Tasarımcısı / Özel Eğitim Uzmanı', category: 'Akademi, Eğitim ve Kamu', domainPoolId: 'business_design_social', defaultSectorId: 'egitim_teknolojileri', demand: 74, selectivity: 58, salary: 39000, auto: 34, trans: 74, opp: 84, skills: ['Öğretim Tasarımı, Ölçme ve Branş Derinliği', 'AI Destekli Kişiselleştirilmiş Materyal Geliştirme', 'İletişim ve Sınıf/Kurumsal Eğitim Yönetimi'], preferredPools: ['business_design_social'], keywords: ['öğretmen', 'eğitmen', 'edtech', 'özel eğitim'] },
];

export const PROFESSION_CATALOG: ProfessionCatalogEntry[] = ROLE_SEEDS.map((r) => {
  const tpl = DOMAIN_AI_TEMPLATES[r.domainPoolId];
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    domainPoolId: r.domainPoolId,
    defaultSectorId: r.defaultSectorId,
    demandIndex: r.demand,
    selectivityIndex: r.selectivity,
    entrySalaryTry2026: r.salary,
    automationRisk: r.auto,
    transformationRisk: r.trans,
    aiOpportunityScore: r.opp,
    aiDomainFrame: tpl.frame,
    coreSkills: r.skills,
    aiTools: tpl.tools,
    projectIdeas: tpl.projects,
    preferredDomainPools: r.preferredPools,
    keywords: [r.name.toLowerCase(), r.category.toLowerCase(), ...(r.keywords ?? [])],
  };
});

export function resolveProfessionEntry(
  professionId: string,
  customProfessionName: string,
): { entry: ProfessionCatalogEntry; isApproximate: boolean; displayLabel: string } {
  if (professionId !== 'custom_role') {
    const exact = PROFESSION_CATALOG.find((p) => p.id === professionId);
    if (exact) return { entry: exact, isApproximate: false, displayLabel: exact.name };
  }

  const q = customProfessionName.trim().toLowerCase();
  if (q.length > 0) {
    let best: ProfessionCatalogEntry | null = null;
    let bestScore = 0;
    for (const p of PROFESSION_CATALOG) {
      let score = 0;
      if (p.name.toLowerCase().includes(q) || q.includes(p.name.toLowerCase())) score += 5;
      for (const kw of p.keywords) {
        if (q.includes(kw)) score += 3;
      }
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    if (best && bestScore > 0) {
      return {
        entry: best,
        isApproximate: true,
        displayLabel: `${customProfessionName.trim()} (Eşleşen Rol: ${best.name})`,
      };
    }
  }

  const fallback = PROFESSION_CATALOG.find((p) => p.id === 'business_analyst') ?? PROFESSION_CATALOG[0];
  return {
    entry: fallback,
    isApproximate: true,
    displayLabel: customProfessionName.trim()
      ? `${customProfessionName.trim()} (Genel Analist Referansı)`
      : fallback.name,
  };
}
