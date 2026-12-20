import type { AcademicStage, DomainPoolId, DomainQuestionDef } from '../../types/assessment';

export const STAGE_ORDER: Record<AcademicStage, number> = {
  hazirlik: 0,
  sinif_1: 1,
  sinif_2: 2,
  sinif_3: 3,
  sinif_4: 4,
  sinif_5_plus: 5,
  yuksek_lisans: 6,
  doktora: 7,
  mezun: 8,
};

export const DOMAIN_POOL_LABELS: Record<DomainPoolId, string> = {
  medicine_health: 'Tıp ve Sağlık Bilimleri Yetkinlik Havuzu',
  cs_software: 'Bilgisayar, Yazılım ve AI Mühendisliği Havuzu',
  industrial_ops: 'Endüstri Mühendisliği, Veri ve Operasyon Havuzu',
  electrical_electronics: 'Elektrik, Elektronik ve Gömülü Sistemler Havuzu',
  finance_econ: 'Finans, Ekonomi ve Kantitatif Analiz Havuzu',
  law: 'Hukuk ve Regülasyon Yetkinlik Havuzu',
  mechanical_aero_energy: 'Makine, Havacılık, Enerji ve Yapı Mühendisliği Havuzu',
  business_design_social: 'İşletme, Pazarlama, Tasarım ve Sosyal Bilimler Havuzu',
};

export const DOMAIN_QUESTION_BANK: DomainQuestionDef[] = [
  // =========================================================================
  // 1. TIP VE SAĞLIK (Python veya yazılım projesi ASLA sorulmaz!)
  // =========================================================================
  {
    id: 'med_literature',
    poolId: 'medicine_health',
    label: 'İngilizce tıbbi literatürü (PubMed, güncel kılavuzlar) ne düzeyde takip edebiliyorsun?',
    minStageOrder: 0,
    weight: 1.2,
    options: [
      { value: 15, label: 'Henüz takip edemiyorum' },
      { value: 45, label: 'Çeviri yardımıyla temel düzeyde' },
      { value: 78, label: 'Kılavuz ve makaleleri rahatça okuyorum' },
      { value: 98, label: 'Eleştirel okuma ve literatür sentezi yapıyorum' },
    ],
  },
  {
    id: 'med_research',
    poolId: 'medicine_health',
    label: 'Bilimsel araştırma projelerine veya akademik yayın/kongre çalışmalarına katıldın mı?',
    minStageOrder: 1,
    weight: 1.1,
    options: [
      { value: 20, label: 'Henüz katılmadım' },
      { value: 52, label: 'Öğrenci kulübü / vaka tartışması seviyesinde' },
      { value: 82, label: 'Aktif araştırma projesinde / kongre bildirisinde yer aldım' },
      { value: 98, label: 'Hakemli yayın veya ulusal/uluslararası sunumum var' },
    ],
  },
  {
    id: 'med_ai_cdss',
    poolId: 'medicine_health',
    label: 'Tıpta AI destekli klinik karar destek ve literatür araçlarını değerlendirme becerin nedir?',
    helper: 'Kodlama değil; klinik güvenilirlik, yanlış pozitif/negatif riski ve kanıt denetimi becerisi.',
    minStageOrder: 0,
    weight: 1.1,
    options: [
      { value: 15, label: 'Bilgim yok' },
      { value: 45, label: 'Temel farkındalığım var' },
      { value: 76, label: 'Literatür/triyaj araçlarını eleştirel değerlendirebiliyorum' },
      { value: 96, label: 'Biyoistatistik/CDSS sınırlarını analiz edebiliyorum' },
    ],
  },
  {
    id: 'med_clinical',
    poolId: 'medicine_health',
    label: 'Klinik rotasyon, gözlemcilik (observership) veya hastane pratiği deneyimin ne düzeyde?',
    helper: 'Yalnızca klinik sınıflar (3. sınıf ve üzeri) ile mezunlara gösterilir.',
    minStageOrder: 3,
    weight: 1.5,
    options: [
      { value: 20, label: 'Sınırlı / henüz başlamadı' },
      { value: 55, label: 'Standart fakülte klinik stajları' },
      { value: 84, label: 'Aktif klinik + gönüllü poliklinik/acil pratiği' },
      { value: 98, label: 'Yurt içi/yurt dışı ek klinik observership + güçlü referans' },
    ],
  },
  {
    id: 'med_specialty_readiness',
    poolId: 'medicine_health',
    label: 'Uzmanlık (TUS / DUS / USMLE / PLAB) veya akademik klinik hedefin ne kadar net?',
    minStageOrder: 3,
    weight: 1.3,
    options: [
      { value: 30, label: 'Henüz kararsızım' },
      { value: 60, label: 'İlgi duyduğum branşlar var, hazırlık başlangıçta' },
      { value: 84, label: 'Hedef branşım ve sınav planım net' },
      { value: 96, label: 'Sistematik sınav/denklik hazırlığı + branş araştırması yapıyorum' },
    ],
  },

  // =========================================================================
  // 2. BİLGİSAYAR, YAZILIM & AI MÜHENDİSLİĞİ
  // =========================================================================
  {
    id: 'cs_languages',
    poolId: 'cs_software',
    label: 'Programlama dillerinde (Python, TypeScript, C++, Java, Go vb.) uygulama yetkinliğin nedir?',
    minStageOrder: 0,
    weight: 1.4,
    options: [
      { value: 15, label: 'Başlangıç / temel sözdizimi' },
      { value: 48, label: '1 dilde ders ödevi ve küçük betikler' },
      { value: 78, label: '1–2 dilde uçtan uca çalışan projeler' },
      { value: 98, label: 'Çoklu dilde testli, üretim kalitesinde kod' },
    ],
  },
  {
    id: 'cs_dsa',
    poolId: 'cs_software',
    label: 'Veri yapıları, algoritmalar ve teknik mülakat problem çözme yeterliliğin nedir?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 20, label: 'Henüz almadım / başlangıç' },
      { value: 50, label: 'Temel yapıları biliyorum' },
      { value: 80, label: 'Orta seviye algoritma problemlerini rahat çözüyorum' },
      { value: 96, label: 'İleri algoritma + zaman/bellek karmaşıklığı optimizasyonu' },
    ],
  },
  {
    id: 'cs_git_projects',
    poolId: 'cs_software',
    label: 'Git / GitHub akışı ve gerçek kullanıcıya/probleme yönelik yazılım projelerin ne durumda?',
    minStageOrder: 0,
    weight: 1.3,
    options: [
      { value: 15, label: 'GitHub veya gerçek projem yok' },
      { value: 45, label: 'Temel Git + birkaç ders projesi' },
      { value: 78, label: 'Düzenli commit’li 2+ özgün proje' },
      { value: 98, label: 'Canlıda çalışan, testli/CI’lı veya açık kaynak katkılı portföy' },
    ],
  },
  {
    id: 'cs_ai_dev',
    poolId: 'cs_software',
    label: 'AI destekli uygulama geliştirme (API, RAG, ajan, model entegrasyonu) deneyimin nedir?',
    minStageOrder: 1,
    weight: 1.2,
    options: [
      { value: 15, label: 'Hiç geliştirmedim' },
      { value: 45, label: 'Sadece kod yardımı alıyorum' },
      { value: 78, label: 'LLM/ML API entegreli çalışan proje yaptım' },
      { value: 98, label: 'Eval, prompt/agent mimarisi veya ML boru hattı kurdum' },
    ],
  },
  {
    id: 'cs_architecture',
    poolId: 'cs_software',
    label: 'Yazılım mimarisi, veritabanı tasarımı, bulut ve sistem tasarımı bilgin ne düzeyde?',
    helper: '3. sınıf ve üzeri / mezun adaylar için belirleyicidir.',
    minStageOrder: 3,
    weight: 1.4,
    options: [
      { value: 20, label: 'Çok sınırlı' },
      { value: 50, label: 'Temel REST API ve ilişkisel veritabanı' },
      { value: 80, label: 'Docker, kimlik doğrulama, önbellek ve temiz mimari' },
      { value: 98, label: 'Ölçeklenebilir dağıtık sistem, CI/CD ve bulut gözlemlenebilirliği' },
    ],
  },

  // =========================================================================
  // 3. ENDÜSTRİ MÜHENDİSLİĞİ & OPERASYON
  // =========================================================================
  {
    id: 'ie_python_sql_excel',
    poolId: 'industrial_ops',
    label: 'Python, SQL ve ileri Excel veri analizi yetkinliğin hangi seviyede?',
    minStageOrder: 0,
    weight: 1.5,
    options: [
      { value: 18, label: 'Sadece temel Excel' },
      { value: 48, label: 'İleri Excel + başlangıç SQL veya Python' },
      { value: 80, label: 'Excel + SQL + Python ile veri analizi yapabiliyorum' },
      { value: 98, label: 'Python, SQL, BI (Power BI/Tableau) ile uçtan uca analitik' },
    ],
  },
  {
    id: 'ie_stats_opt',
    poolId: 'industrial_ops',
    label: 'İstatistik, olasılık ve yöneylem araştırması (optimizasyon) bilgin ne düzeyde?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 22, label: 'Henüz başlangıç / temel ders aşaması' },
      { value: 54, label: 'Teorik temel iyi, uygulamam sınırlı' },
      { value: 82, label: 'Doğrusal programlama, regresyon ve simülasyon uyguluyorum' },
      { value: 96, label: 'Gerçek veriyle optimizasyon / stokastik model kurabiliyorum' },
    ],
  },
  {
    id: 'ie_erp_process',
    poolId: 'industrial_ops',
    label: 'ERP sistemleri (SAP vb.), iş süreçleri ve tedarik/operasyon akışları bilgin nedir?',
    minStageOrder: 2,
    weight: 1.1,
    options: [
      { value: 20, label: 'Bilgim yok' },
      { value: 52, label: 'Kavramsal düzeyde süreç ve yalın üretim bilgisi' },
      { value: 80, label: 'Süreç haritalama / KPI tasarımı veya ERP modül pratiği' },
      { value: 96, label: 'Gerçek firma verisiyle süreç iyileştirme / ERP uygulaması' },
    ],
  },
  {
    id: 'ie_ai_automation',
    poolId: 'industrial_ops',
    label: 'AI araçlarıyla raporlama, veri analizi veya iş süreçlerini otomatikleştirebiliyor musun?',
    minStageOrder: 1,
    weight: 1.2,
    options: [
      { value: 15, label: 'Hayır' },
      { value: 45, label: 'Sadece formül/kod sormak için kullanıyorum' },
      { value: 78, label: 'Veri analizi ve rapor üretimini AI ile hızlandırıyorum' },
      { value: 96, label: 'Python veya no-code (n8n/Power Automate) ile süreç otomatikleştirdim' },
    ],
  },
  {
    id: 'ie_real_project',
    poolId: 'industrial_ops',
    label: 'Gerçek bir veri analizi, optimizasyon veya finansal modelleme projesi geliştirdin mi?',
    minStageOrder: 2,
    weight: 1.3,
    options: [
      { value: 18, label: 'Henüz yapmadım' },
      { value: 50, label: 'Yalnızca küçük ders ödevi' },
      { value: 80, label: '1 gerçek veri seti veya şirket vaka projesi' },
      { value: 98, label: '2+ ölçülebilir çıktılı proje / yarışma derecesi / bitirme projesi' },
    ],
  },

  // =========================================================================
  // 4. ELEKTRİK, ELEKTRONİK, HABERLEŞME, KONTROL & MEKATRONİK
  // =========================================================================
  {
    id: 'ee_circuits',
    poolId: 'electrical_electronics',
    label: 'Devre analizi, analog/sayısal elektronik tasarım ve ölçüm bilgin ne düzeyde?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 20, label: 'Temel giriş düzeyi' },
      { value: 52, label: 'Ders ve laboratuvar düzeyinde' },
      { value: 80, label: 'Kendi devremi tasarlayıp simüle/test edebiliyorum' },
      { value: 96, label: 'Karmaşık donanım tasarımı ve hata ayıklama deneyimim var' },
    ],
  },
  {
    id: 'ee_matlab_sim',
    poolId: 'electrical_electronics',
    label: 'MATLAB, Simulink veya Python ile mühendislik/sinyal simülasyonu kullanabiliyor musun?',
    minStageOrder: 1,
    weight: 1.2,
    options: [
      { value: 15, label: 'Kullanmıyorum' },
      { value: 48, label: 'Temel komutlar ve ders uygulamaları' },
      { value: 80, label: 'Kontrol, sinyal veya güç sistemi simülasyonu kuruyorum' },
      { value: 96, label: 'İleri modelleme ve otomatik kod/veri analizi yapıyorum' },
    ],
  },
  {
    id: 'ee_embedded',
    poolId: 'electrical_electronics',
    label: 'Gömülü sistemler (C/C++, STM32, Arduino, FPGA, PLC) konusunda deneyimin nedir?',
    minStageOrder: 1,
    weight: 1.4,
    options: [
      { value: 15, label: 'Deneyimim yok' },
      { value: 45, label: 'Temel Arduino / giriş düzeyi mikrodenetleyici' },
      { value: 80, label: 'STM32 / ESP32 / PLC veya RTOS ile çalışan proje' },
      { value: 98, label: 'Endüstriyel protokoller (CAN/SPI/FPGA) ile üretim/yarışma projesi' },
    ],
  },
  {
    id: 'ee_pcb',
    poolId: 'electrical_electronics',
    label: 'PCB tasarımı (KiCad, Altium vb.) veya saha güç/otomasyon proje deneyimin var mı?',
    minStageOrder: 2,
    weight: 1.2,
    options: [
      { value: 18, label: 'Henüz yok' },
      { value: 50, label: 'Temel şematik / tek katmanlı deneme' },
      { value: 80, label: 'Üretime gönderilmiş çok katmanlı PCB veya PLC panosu' },
      { value: 96, label: 'Test edilmiş gerçek donanım ürünü / TEKNOFEST-savunma projesi' },
    ],
  },

  // =========================================================================
  // 5. FİNANS, EKONOMİ & KANTİTATİF ANALİZ
  // =========================================================================
  {
    id: 'fin_modeling',
    poolId: 'finance_econ',
    label: 'Finansal tablo analizi, değerleme (DCF/çarpan) ve Excel modelleme yetkinliğin nedir?',
    minStageOrder: 1,
    weight: 1.4,
    options: [
      { value: 18, label: 'Temel muhasebe / başlangıç' },
      { value: 50, label: 'Bilanço ve gelir tablosu okuyabiliyorum' },
      { value: 80, label: 'Sıfırdan 3-tablo ve DCF değerleme modeli kurabiliyorum' },
      { value: 98, label: 'Gerçek şirketlerle yatırım tezi, M&A/risk modeli hazırladım' },
    ],
  },
  {
    id: 'fin_quant_python',
    poolId: 'finance_econ',
    label: 'Python, SQL, R veya ekonometri araçlarıyla finansal veri ve istatistiksel modelleme yapabiliyor musun?',
    minStageOrder: 0,
    weight: 1.5,
    options: [
      { value: 15, label: 'Kod/veri aracım yok' },
      { value: 45, label: 'Temel istatistik + başlangıç Python/SQL' },
      { value: 80, label: 'Python/SQL ile zaman serisi, risk veya portföy analizi yapıyorum' },
      { value: 98, label: 'Stokastik modelleme, ML veya algoritmik backtest sistemleri kuruyorum' },
    ],
  },
  {
    id: 'fin_markets',
    poolId: 'finance_econ',
    label: 'Sermaye piyasaları, makroekonomi, türev ürünler ve risk metriklerine hâkimiyetin nedir?',
    minStageOrder: 1,
    weight: 1.2,
    options: [
      { value: 20, label: 'Genel haber takibi düzeyinde' },
      { value: 52, label: 'Temel faiz, kur, tahvil ve hisse dinamiklerini biliyorum' },
      { value: 80, label: 'Türevler, portföy teorisi ve risk metriklerini (VaR/Sharpe) uyguluyorum' },
      { value: 96, label: 'SPK / CFA / FRM müfredatı düzeyinde derin hâkimiyet' },
    ],
  },
  {
    id: 'fin_cases',
    poolId: 'finance_econ',
    label: 'Finans/yatırım vaka yarışmaları, öğrenci fonu veya somut analiz raporların var mı?',
    minStageOrder: 2,
    weight: 1.1,
    options: [
      { value: 20, label: 'Yok' },
      { value: 50, label: 'Ders içi raporlar' },
      { value: 80, label: 'Vaka yarışması / finans kulübü araştırma raporu' },
      { value: 96, label: 'CFA Research Challenge / yayınlanmış araştırma veya açık kaynak model' },
    ],
  },

  // =========================================================================
  // 6. HUKUK (Python / yazılım geliştirme sorulmaz!)
  // =========================================================================
  {
    id: 'law_research',
    poolId: 'law',
    label: 'Mevzuat, doktrin ve Yargıtay/Danıştay/AYM içtihat araştırması yetkinliğin nedir?',
    minStageOrder: 0,
    weight: 1.4,
    options: [
      { value: 20, label: 'Başlangıç düzeyindeyim' },
      { value: 52, label: 'Temel kanun ve karar taraması yapabiliyorum' },
      { value: 82, label: 'Karmaşık uyuşmazlıklarda sistematik içtihat sentezi yapıyorum' },
      { value: 96, label: 'Karşılaştırmalı hukuk (AB/uluslararası kaynak) taraması yapabiliyorum' },
    ],
  },
  {
    id: 'law_drafting',
    poolId: 'law',
    label: 'Dava dilekçesi, hukuki mütalaa veya ticari sözleşme inceleme/hazırlama deneyimin var mı?',
    minStageOrder: 2,
    weight: 1.4,
    options: [
      { value: 18, label: 'Henüz yok' },
      { value: 50, label: 'Yalnızca ders/kurgusal dava (moot court) çalışması' },
      { value: 82, label: 'Stajda dilekçe ve sözleşme taslağı hazırladım' },
      { value: 98, label: 'Ticari/teknoloji sözleşmelerinde aktif redline & müzakere desteği' },
    ],
  },
  {
    id: 'law_english_terms',
    poolId: 'law',
    label: 'İngilizce hukuk terminolojisine ve uluslararası sözleşme/regülasyon metinlerine hâkim misin?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 15, label: 'Hayır' },
      { value: 45, label: 'Temel düzeyde sözlük yardımıyla' },
      { value: 80, label: 'GDPR / sözleşme metinlerini rahatça anlayıp özetliyorum' },
      { value: 98, label: 'İngilizce hukuki metin ve sözleşme yazabiliyorum' },
    ],
  },
  {
    id: 'law_ai_tools',
    poolId: 'law',
    label: 'AI destekli hukuki araştırma ve sözleşme analizi araçlarını kaynak doğrulayarak kullanabiliyor musun?',
    minStageOrder: 1,
    weight: 1.2,
    options: [
      { value: 15, label: 'Kullanmıyorum' },
      { value: 45, label: 'Genel soru soruyorum (doğrulama sürecim yok)' },
      { value: 80, label: 'İçtihat/sözleşme taramasında halüsinasyon kontrolüyle kullanıyorum' },
      { value: 96, label: 'LegalTech / yapılandırılmış sözleşme inceleme akışı uyguluyorum' },
    ],
  },

  // =========================================================================
  // 7. MAKİNE, HAVACILIK, ENERJİ, İNŞAAT, KİMYA, MALZEME, MİMARLIK
  // =========================================================================
  {
    id: 'mech_cad_cae',
    poolId: 'mechanical_aero_energy',
    label: 'Alanına özgü tasarım/simülasyon yazılımlarında (SolidWorks, CATIA, Ansys, AutoCAD/Revit, Aspen, PVsyst) seviyen nedir?',
    minStageOrder: 1,
    weight: 1.5,
    options: [
      { value: 18, label: 'Henüz kullanmıyorum' },
      { value: 50, label: 'Temel 2B/3B modelleme (ders seviyesi)' },
      { value: 82, label: 'İleri modelleme + analiz/simülasyon (FEA/CFD/BIM/Proses)' },
      { value: 98, label: 'Gerçek mühendislik projesinde doğrulama ve optimizasyon yaptım' },
    ],
  },
  {
    id: 'mech_computation',
    poolId: 'mechanical_aero_energy',
    label: 'Hesaplamalı analiz araçlarını (MATLAB, Python, ileri Excel) mühendislik verisi için kullanıyor musun?',
    minStageOrder: 1,
    weight: 1.2,
    options: [
      { value: 18, label: 'Kullanmıyorum' },
      { value: 48, label: 'Sadece temel Excel hesapları' },
      { value: 80, label: 'MATLAB veya Python ile veri/test analizi yapıyorum' },
      { value: 96, label: 'Otomatik simülasyon, fizibilite veya kestirimci analiz kuruyorum' },
    ],
  },
  {
    id: 'mech_standards_lab',
    poolId: 'mechanical_aero_energy',
    label: 'Saha, laboratuvar, üretim takımı (TEKNOFEST/Formula/İHA vb.) veya uluslararası standart deneyimin nedir?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 20, label: 'Yalnızca teorik dersler' },
      { value: 52, label: 'Standart fakülte laboratuvarları' },
      { value: 82, label: 'Mühendislik proje takımı veya aktif saha/üretim pratiği' },
      { value: 98, label: 'Yarışma/Ar-Ge prototipi + kalite/standart (ISO/AS9100/LEED) bilgisi' },
    ],
  },

  // =========================================================================
  // 8. İŞLETME, PAZARLAMA, TASARIM, İLETİŞİM, EĞİTİM & SOSYAL BİLİMLER
  // =========================================================================
  {
    id: 'biz_tools',
    poolId: 'business_design_social',
    label: 'Alanına özgü profesyonel araçlarda (GA4, CRM, Figma, SPSS/BI, araştırma araçları) yetkinliğin nedir?',
    minStageOrder: 0,
    weight: 1.4,
    options: [
      { value: 18, label: 'Henüz başlangıç' },
      { value: 50, label: 'Temel ofis/sunum araçları' },
      { value: 80, label: 'Alan içi uzman araçları düzenli kullanıyorum' },
      { value: 96, label: 'Araçları veri/otomasyon akışına bağlayıp çıktı üretiyorum' },
    ],
  },
  {
    id: 'biz_quant_metrics',
    poolId: 'business_design_social',
    label: 'Kararlarını sayısal metriklerle (ROI, dönüşüm, anket/istatistik, birim ekonomi) destekleyebiliyor musun?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 20, label: 'Sayısal analiz tarafım zayıf' },
      { value: 52, label: 'Temel tablo ve grafik yorumlayabiliyorum' },
      { value: 82, label: 'KPI ve veri analiziyle karar önerisi hazırlıyorum' },
      { value: 96, label: 'SQL/BI veya istatistiksel testlerle ölçülebilir iş etkisi üretiyorum' },
    ],
  },
  {
    id: 'biz_portfolio_case',
    poolId: 'business_design_social',
    label: 'Alanında gösterebileceğin somut vaka çalışması, kampanya, tasarım veya araştırma portföyün var mı?',
    minStageOrder: 1,
    weight: 1.3,
    options: [
      { value: 18, label: 'Henüz yok' },
      { value: 50, label: 'Sadece ders sunumları' },
      { value: 80, label: '1–2 özgün vaka / tasarım / araştırma çalışması' },
      { value: 98, label: 'Ölçülebilir sonuçlu, yayında/canlı profesyonel portföy' },
    ],
  },
];

/**
 * Bölüm, hedef meslek ve sınıf seviyesine göre kullanıcıya sorulacak
 * dinamik alan sorularını çözer. İlgisiz soruları ve sınıfına uygun olmayan
 * üst düzey kriterleri otomatik eler!
 */
export function resolveDynamicQuestions(
  departmentPool: DomainPoolId,
  professionPool: DomainPoolId,
  stage: AcademicStage,
): {
  primaryPool: DomainPoolId;
  bridgePool: DomainPoolId | null;
  questions: DomainQuestionDef[];
} {
  const stageNum = STAGE_ORDER[stage];

  const primaryQuestions = DOMAIN_QUESTION_BANK.filter(
    (q) => q.poolId === departmentPool && q.minStageOrder <= stageNum,
  );

  // Eğer hedef meslek farklı bir havuzdansa (örn. Endüstri Müh. -> Quantitative Analyst [finance_econ])
  // en kritik 2 köprü sorusunu ekle, ilgisizleri ekleme!
  let bridgePool: DomainPoolId | null = null;
  let bridgeQuestions: DomainQuestionDef[] = [];

  if (professionPool !== departmentPool) {
    // Tıp veya Hukuk öğrencisi kendi alanındaysa zaten eşit olur; farklı alana geçiyorsa sadece en kritik 2 köprü sorusu
    bridgePool = professionPool;
    bridgeQuestions = DOMAIN_QUESTION_BANK.filter(
      (q) => q.poolId === professionPool && q.minStageOrder <= stageNum,
    )
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 2);
  }

  return {
    primaryPool: departmentPool,
    bridgePool,
    questions: [...primaryQuestions, ...bridgeQuestions],
  };
}
