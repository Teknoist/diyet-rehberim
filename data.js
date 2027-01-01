/*
 * Cep Diyet Rehberim — İçerik Verisi (UTF-8)
 * ==========================================
 * Sitedeki tüm tarifler, günlük planlar ve alışveriş listesi bu dosyadan gelir.
 * İçerik değiştirirken SADECE bu dosyayı düzenlemeniz yeterlidir; HTML/CSS'e dokunmanız gerekmez.
 *
 * Şema:
 *   recipeCategories : [{ id, label }]            Tarif sekmesindeki filtre butonları.
 *   shopFilters      : [{ id, label }]            Alışveriş sekmesindeki market filtreleri.
 *   scenarios        : { "1": [adim], "2": [adim] }
 *       adim = { id, time, title, desc }
 *       id, senaryo içinde benzersiz olmalı. Tarayıcı kaydı "senaryoId:adimId" biçiminde tutulur.
 *   recipes          : [{ id, cat, title, meta, ing, steps }]
 *       id  : kalıcı, tekil anahtar (ASCII, tire ile). Mevcut id'leri değiştirmeyin.
 *       cat : recipeCategories içindeki bir id ("all" hariç).
 *       meta: Porsiyon / kalori / protein / saklama özeti (düz metin).
 *       ing : Malzemeler (düz metin).
 *       steps: Yapılış (düz metin).
 *   shopItems        : [{ id, store, name, info }]
 *       id   : kalıcı, tekil anahtar. Tarayıcıdaki tikler bu id ile saklanır; değiştirmeyin.
 *       store: shopFilters içindeki bir id ("all" hariç).
 *       info : Mağaza, fiyat ve kısa not.
 *
 * Sağlık kuralları (içerik güncellenirken korunmalı):
 *   - Yulaf YOK; hindi füme/şarküteri YOK; form çayı ve meyan kökü YOK.
 *   - Yemekler tuzsuz / çok az tuzlu; günlük tuz < 5 g.
 *   - Günlük hedefler: 2.100–2.300 kcal, 155–170 g protein, en az 3.5 L su.
 *   - Tansiyon 160/100 mmHg üzerindeyse veya baş ağrısı/baş dönmesi varsa yürüyüş yok.
 */

const DIET_DATA = {
  recipeCategories: [
    { id: 'all', label: 'Tümü' },
    { id: 'kahvalti', label: 'Kahvaltı' },
    { id: 'ana', label: 'Meal-Prep Ana' },
    { id: 'acil', label: '5 Dk / Ara' }
  ],

  shopFilters: [
    { id: 'all', label: 'Tümü' },
    { id: 'migros', label: 'Migros' },
    { id: 'sok', label: 'Şok' },
    { id: 'bim', label: 'BİM' },
    { id: 'a101', label: 'A101' },
    { id: 'tarimkredi', label: 'Tarım Kredi' },
    { id: 'amazon', label: 'Amazon' },
    { id: 'manav', label: 'Manav' }
  ],

  scenarios: {
    1: [
      { id: 's1', time: '08:00 Evde (veya 09:15 İşte)', title: 'Kahvaltı (~460 kcal)', desc: '4 Yumurta Muffin + 2 Tam Buğday Ekmek + Söğüş (veya Lavaş Dürüm / 2 Haşlanmış Yumurta + 80 g Lor)' },
      { id: 's2', time: '09:30 – 13:00', title: 'Espresso + 1. Matara (1.5 L Su)', desc: 'Tok karnına maks 1 tek şuruplu espresso. 13:00’e kadar ilk 1.5 L suyu bitir.' },
      { id: 's3', time: '12:30 – 15:00 (Esnek)', title: 'Öğle: Meal-Prep Kap #1 (~580 kcal)', desc: 'Tavuk+Bulgur, Mercimek Yemeği, Nohut Güveç veya Fırın Tavuk kabını ısıt.' },
      { id: 's4', time: '15:30 – 16:30', title: 'Ara Öğün + Çay/Maden Suyu (~250 kcal)', desc: '200 g Süzme Yoğurt + 15 Çiğ Badem. Yanına Yeşil Çay (17:00 öncesi) veya Damla Minera + 1 tk bal.' },
      { id: 's5', time: '17:45 – 19:00 (İşten Çıkmadan)', title: 'Akşam: Meal-Prep Kap #2 + Ev Ayranı (~650 kcal)', desc: '2. kabı ye + 100 g yoğurt/150 ml su tuzsuz ayran. 18:30’a kadar 2. matara (3.5 L) bitsin.' },
      { id: 's6', time: 'Gün İçi / Akşam', title: 'Yürüyüş (20–35 dk) + Gece Bitki Çayı', desc: 'Tansiyon <160/100 ise yürü. 20:30 sonrası Papatya, Rezene, Nane, Teekanne Meyveli veya Mavi Kelebek.' }
    ],
    2: [
      { id: 's1', time: '08:00 Evde (veya 09:15 İşte)', title: 'Kahvaltı (~460 kcal)', desc: '4 Yumurta Muffin + 2 Tam Buğday Ekmek + Söğüş (veya Lavaş Dürüm / 2 Haşlanmış Yumurta + 80 g Lor)' },
      { id: 's2', time: '09:30 – 13:00', title: 'Espresso + 1. Matara (1.5 L Su)', desc: 'Tok karnına maks 1 tek şuruplu espresso. 13:00’e kadar ilk 1.5 L suyu bitir.' },
      { id: 's3', time: '12:30 – 15:00 (Esnek)', title: 'Öğle: Meal-Prep Kap #1 + Ev Ayranı (~660 kcal)', desc: 'Pişmiş kabını ısıtıp tuzsuz ev ayranıyla tüket.' },
      { id: 's4', time: '16:30 – 17:30 (İşte)', title: 'Ara Öğün (~260 kcal)', desc: '200 g Süzme Yoğurt + 15 Badem (+ istersen 1 şişe Damla Minera + 1 tk bal). Eve aç gitmeni önler.' },
      { id: 's5', time: '20:15 – 20:45 (Evde)', title: 'Akşam: Meal-Prep Kap #2 + Bol Salata (~580 kcal)', desc: 'Buzdolabında hazır bekleyen kabı ısıt + taze yeşillik/limon. Su hedefini 3.8–4.0 L’ye tamamla.' },
      { id: 's6', time: '21:30 Sonrası', title: 'Yürüyüş & Gece Kapanışı', desc: 'Kafeinsiz bitki çayı (Papatya / Teekanne Meyveli / Mavi Kelebek). Çok acıkırsan 150 g cacık.' }
    ]
  },

  recipes: [
    {
      id: 'firin-sebzeli-yumurta-muffin',
      cat: 'kahvalti',
      title: 'Fırında Sebzeli Yumurta Muffin',
      meta: '3 Günlük (12 adet) • Porsiyon: 4 adet + 2 ekmek • ~460 kcal | 28 g P • Dolap: 4 gün',
      ing: '6 L yumurta, 4 yk (~120 g) yağsız lor, 1 kapya biber, maydanoz/dereotu, 1 tk zeytinyağı, baharat.',
      steps: 'Doğranmış biber, yeşillik ve loru 12’li muffin kalıbına koy. Çırpılmış baharatlı yumurtayı dök. 180°C fırında 18–20 dk pişir. Sabah 4 muffin + 2 dilim tam buğday ekmek + söğüş ile ye.'
    },
    {
      id: 'tavuklu-lorlu-lavas-durum',
      cat: 'kahvalti',
      title: 'Tavuklu & Lorlu Tam Buğday Lavaş Dürüm',
      meta: '1 Günlük • ~470 kcal | 35 g P • Akşamdan sarılabilir',
      ing: '1 tam buğday lavaş (~65 g), 2 yumurta, 70 g pişmiş tavuk göğsü dilimi, 40 g yağsız lor, kuru roka/marul.',
      steps: 'Yumurtayı omlet yap; tavuk, lor ve kuru yeşillikle lavaşa sar. Sabah tost makinesinde 2 dk bastır.'
    },
    {
      id: 'sifir-pisirmeli-sabah-cantasi',
      cat: 'kahvalti',
      title: 'Sıfır Pişirmeli Sabah Çantası',
      meta: '2 Dk • ~460 kcal | 28 g P',
      ing: '2 önceden haşlanmış yumurta, 80 g yağsız lor (kekik + 1 tk zeytinyağı), 2 dilim tam buğday ekmek, domates, salatalık, 5 ceviz.',
      steps: 'Hepsini kaba/çantaya koyup işte veya evde tüket.'
    },
    {
      id: 'tarif-a-tavuk-mercimekli-bulgur',
      cat: 'ana',
      title: 'Tarif A: Tavuk Göğsü + Mercimekli Bulgur',
      meta: '4 Kap • Kap başı ~600 kcal | 57 g P • Dolap: 4 gün / Buzluk: 3 hafta',
      ing: '800 g tavuk göğsü, 200 g (1.25 sb) bulgur, 120 g (3/4 sb) yeşil mercimek, 4 yk zeytinyağı, kimyon, kekik, sarımsak tozu.',
      steps: 'Mercimeği 15 dk diri haşlayıp süz. Tencerede 1 yk yağla bulgur + mercimeği çevir, 3 sb sıcak su ve kimyonla demle. Kuşbaşı tavuğu kalan yağ/baharatla soteleyip ocaktan alırken 2 yk sıcak su ekle (kurumaz). 4 kaba böl.'
    },
    {
      id: 'tarif-b-firin-kofte-basmati',
      cat: 'ana',
      title: 'Tarif B: Fırın Köfte + Basmati + Köz Sebze',
      meta: '4 Kap • Kap başı ~575 kcal | 44 g P • Dolap: 4 gün / Buzluk: 4 hafta',
      ing: '720 g az yağlı kıyma, 200 g basmati pirinç, 2 kabak, 2 kapya biber, 2 yk tam buğday unu, 2–3 yk zeytinyağı, soğan, kimyon.',
      steps: 'Kıymayı rendelenmiş soğan, un ve baharatla yoğurup köfte yap. İri sebzelerle tepsiye diz, 200°C’de 25 dk pişir. Basmatiyi ayrı demle. 4 kaba paylaştır.'
    },
    {
      id: 'tarif-c-yesil-mercimek-yemegi',
      cat: 'ana',
      title: 'Tarif C: Tavuklu/Kıymalı Yeşil Mercimek Yemeği',
      meta: '6 Kap • Yanı: 150 g yoğurt + 1 ekmek • ~560 kcal | 44 g P • Buzluk: 4 hafta',
      ing: '600 g minik tavuk göğsü veya az yağlı kıyma, 300 g yeşil mercimek, 2 soğan, 2 kapya biber, 2 domates rendesi, 3 yk zeytinyağı, kimyon, nane.',
      steps: 'Mercimeği 10 dk haşlayıp kara suyunu süz. Soğan, biber ve eti yağda kavur; domates, baharat ve mercimeği ekleyip sıcak suyla 20–25 dk tuzsuz pişir. 3 kabı dolaba, 3 kabı buzluğa kaldır.'
    },
    {
      id: 'tarif-d-kuru-nohut-fasulye',
      cat: 'ana',
      title: 'Tarif D: Tavuklu/Etli Kuru Nohut veya Fasulye',
      meta: '6 Kap • Yanı: 120 g basmati veya 2 ekmek • ~600 kcal | 42 g P • Buzluk: 4 hafta',
      ing: '350 g kuru nohut/fasulye (geceden ıslatıp tuzsuz haşla), 600 g kuşbaşı tavuk/et, 2 soğan, 2 biber, 2 domates rendesi, 3 yk zeytinyağı, kimyon.',
      steps: 'Soğan-biber-et-domatesi kavurup haşlanmış bakliyatı ekle, sıcak suyla 20 dk özleştir. Konserveden %80 daha az tuzludur. 3 dolap + 3 buzluk kabına böl.'
    },
    {
      id: 'tarif-e-firin-tavuk-kok-sebze',
      cat: 'ana',
      title: 'Tarif E: Tek Tepsi Fırın Tavuk & Kök Sebze',
      meta: '5 Kap • Kap başı ~530 kcal | 47 g P • Dolap: 4 gün / Buzluk: 3 hafta',
      ing: '900 g derisiz tavuk, 2 kabak, 2 havuç, 1 brokoli, 2 orta patates (kabuklu küp), 3 yk zeytinyağı, kekik, sarımsak, limon.',
      steps: 'Tüm malzemeyi tepside yağ, limon ve baharatla harmanla. 200°C’de 30–35 dk pişir. 5 kaba böl.'
    },
    {
      id: 'tarif-f-nohutlu-ton-baligi',
      cat: 'acil',
      title: 'Tarif F (5 Dk Acil): Nohutlu Ton Balığı Kasesi',
      meta: 'Haftada maks 1–2 kez • ~600 kcal | 47 g P',
      ing: '1 büyük kutu (160 g) veya 2×75 g iyice süzülmüş ton balığı, 200 g bol suda yıkanmış nohut konservesi, bol yeşillik, 1 yk zeytinyağı, limon, 1 ekmek.',
      steps: 'Nohutu mutlaka 30–60 sn soğuk suda yıka (tuzu azaltır), tonu süzüp salata ile karıştır.'
    },
    {
      id: 'tarif-g-tavuklu-yogurt-kasesi',
      cat: 'acil',
      title: 'Tarif G (Geç Akşam): Tavuklu Yoğurt Kasesi',
      meta: '5 Dk • ~540 kcal | 45 g P',
      ing: '250 g süzme yoğurt, 120 g pişmiş tavuk göğsü, salatalık, dereotu, 1 yk zeytinyağı, 2 tam buğday ekmek veya 3 patlak.',
      steps: 'Hepsini kasede karıştır; hafif ve tok tutan geç akşam öğünüdür.'
    },
    {
      id: 'brokoli-tavuk-patates-tepsi',
      cat: 'ana',
      title: 'Brokolili Tavuk & Patates Tepsisi',
      meta: 'Fırında • Birkaç öğünlük hazırlanabilir',
      ing: '1 orta brokoli, 500 g tavuk, 2 patates, 1 soğan, 2 yk zeytinyağı, yoğurt, limon, kekik, karabiber.',
      steps: 'Patates ve soğanı küp doğrayıp az yağ ve baharatla 200°C fırında 15 dk başlat. Tavuk parçalarını ekleyip 10 dk daha pişir. Brokoli çiçeklerini ekleyip sebzeler yumuşayana ve tavuk tamamen pişene kadar yaklaşık 15 dk daha fırınla. Yoğurt ve limonla servis et.'
    },
    {
      id: 'bruksel-lahanasi-nohut-tepsi',
      cat: 'ana',
      title: 'Brüksel Lahanalı Nohut Tepsisi',
      meta: 'Ekonomik • Etsiz ana yemek veya garnitür',
      ing: '400 g Brüksel lahanası (taze veya donuk), 1 kutu haşlanmış nohut, 1 patates, 1 küçük soğan, 1–2 yk zeytinyağı, kimyon, karabiber, limon.',
      steps: 'Taze lahanaları yıkayıp ikiye böl; donuk kullanıyorsan çözdürmeden de pişirebilirsin. Patates ve soğanla birlikte yağ ve baharatla harmanla. 200°C fırında 20 dk pişir, nohudu ekleyip 15–20 dk daha fırınla. Limon sıkarak servis et.'
    },
    {
      id: 'brokoli-yogurtlu-corba',
      cat: 'ana',
      title: 'Brokoli & Yoğurtlu Sebze Çorbası',
      meta: 'Tencere yemeği • Yanına ekmekle servis edilebilir',
      ing: '1 küçük brokoli, 1 patates, 1 havuç, 1 küçük soğan, 3–4 yk yoğurt, 1 yk un (isteğe bağlı), su, nane, karabiber.',
      steps: 'Soğanı az yağla yumuşat. Küp patates ve havucu ekleyip üzerini geçecek kadar su koy; 10 dk pişir. Brokoliyi ekleyip tüm sebzeler yumuşayana kadar pişir. Yoğurdu bir kasede sıcak çorba suyuyla ılıştırıp tencereye yavaşça ekle; kaynatmadan ısıt ve nane serp.'
    },
    {
      id: 'muzlu-tarcinli-yogurt',
      cat: 'acil',
      title: 'Muzlu Tarçınlı Yoğurt Kasesi',
      meta: '5 dakika • Pişirme gerektirmez',
      ing: '1 muz, 1 kase sade yoğurt, tarçın, isteğe göre 1 yk ceviz veya fındık.',
      steps: 'Muzu dilimle, yoğurdun üzerine ekle. Tarçın serp; istersen ceviz veya fındıkla tamamla. Muz çok olgunsa çatalla ezip yoğurda karıştırabilirsin.'
    },
    {
      id: 'muzlu-yumurta-pankek',
      cat: 'kahvalti',
      title: 'İki Malzemeli Muzlu Yumurta Pankek',
      meta: '10–12 dakika • Tavada hazırlanır',
      ing: '1 olgun muz, 2 yumurta, isteğe göre tarçın; tavayı yağlamak için az miktarda yağ.',
      steps: 'Muzu çatalla ezip yumurtalarla çırp. Hafif yağlanmış yapışmaz tavaya küçük parçalar halinde dök. Kısık-orta ateşte iki tarafını da pişir; içinin de tamamen piştiğinden emin ol. Tarçınla servis et.'
    },
    {
      id: 'ara-ogun-secenekleri',
      cat: 'acil',
      title: 'Ara Öğün Seçenekleri (Günde 1–2)',
      meta: '175–240 kcal | 9–16 g P',
      ing: '200 g Süzme Yoğurt + 15 Çiğ Badem | VEYA 250 ml Ev Ayranı + 15 Badem | VEYA 250 ml Kefir + 1 tk Chia + 1 Elma | VEYA 2 Patlak + 50 g Lor.',
      steps: 'Akşamdan küçük kavanoz/kilitli poşete hazırlayıp çantana at.'
    }
  ],

  shopItems: [
    { id: 'm1', store: 'migros', name: 'Piliç Bonfile (Banvit/Uzman Kasap/Gedik)', info: 'Migros • 289,95 TL/kg' },
    { id: 'm2', store: 'migros', name: 'Yumurta (Keskinoğlu 15’li L / Güres 30’lu)', info: 'Migros • 109,95 – 189,95 TL' },
    { id: 'm3', store: 'migros', name: 'Onur Yağsız Lor Peyniri (500 g)', info: 'Migros • 79,50 TL (Düşük tuzlu)' },
    { id: 'm4', store: 'migros', name: 'Sütaş Süzme Yoğurt (750 g) / Migros (900 g)', info: 'Migros • Money 139,95 TL / 165,50 TL' },
    { id: 'm5', store: 'migros', name: 'Aly Tam Buğday Lavaş (6’lı) & İhe Tam Buğday Ekmek', info: 'Migros • 89,50 TL (Money) & 60,00 TL' },
    { id: 'm6', store: 'migros', name: 'Damla Minera Maden Suyu (6×200 ml)', info: 'Migros • 80,95 TL (~40 mg/L Na — En Güvenlisi)' },
    { id: 'm7', store: 'migros', name: 'Çaykur Yeşil Çay (25’li) & Doğadan Ihlamur/Rezene', info: 'Migros • 54,95 TL & 91–94 TL (Money)' },
    { id: 's1', store: 'sok', name: 'Anadolu Mutfağı Esmer Bulgur (1 kg)', info: 'Şok • 40,90 TL' },
    { id: 's2', store: 'sok', name: 'Anadolu Mutfağı Basmati Pirinç (1 kg)', info: 'Şok • 115,00 TL' },
    { id: 's3', store: 'sok', name: 'Anadolu Mutfağı Yeşil Mercimek (1 kg)', info: 'Şok • 59,90 TL' },
    { id: 's4', store: 'sok', name: 'Mis Laktozsuz Yoğurt (750 g) & Mis Lor (500 g)', info: 'Şok • 79,90 TL & 77,50 TL' },
    { id: 's5', store: 'sok', name: 'Uno Anadolu Tam Buğday Ekmek (350 g) / Protortilla', info: 'Şok • 45,00 TL / 99–129 TL' },
    { id: 's6', store: 'sok', name: 'Amigo Çiğ Badem (150 g) / Ceviz (150 g) / Folife Chia', info: 'Şok • 119–134 TL / 125 TL / 76 TL' },
    { id: 's7', store: 'sok', name: 'Folife Karabuğday Patlağı (100 g) & Deren Papatya Çayı', info: 'Şok • 49,95 TL & 38,50 TL (Form alma!)' },
    { id: 'a1', store: 'amazon', name: 'LAV Duo 6’lı Sızdırmaz Cam Saklama Kabı (1000 cc)', info: 'Amazon • 999,00 TL' },
    { id: 'a2', store: 'amazon', name: 'Uzspace 1.5 L Pipetli Matara', info: 'Amazon • 1.179,00 TL' },
    { id: 'a3', store: 'amazon', name: 'Esperado Şekersiz Vanilya Şurubu (750 ml)', info: 'Amazon • 364,90 TL' },
    { id: 'a4', store: 'amazon', name: 'Züber %100 Fıstık Ezmesi (315 g)', info: 'Amazon • 221,50 TL' },
    { id: 'a5', store: 'amazon', name: 'Dardanel Light Ton (2×140 g) / SuperFresh 12-24’lü', info: 'Amazon • 549,00 TL / 640–995 TL' },
    { id: 'a6', store: 'amazon', name: '1 kg Çiğ Badem (799 TL) & 1 kg Ceviz İçi (734,90 TL)', info: 'Amazon • Ekonomik stok' },
    { id: 'bim1', store: 'bim', name: 'Yerli Muz (1 kg)', info: 'BİM • 87,00 TL/kg • 01.01.2027 fiyat karşılaştırması; mağazaya göre değişebilir' },
    { id: 'a1011', store: 'a101', name: 'Brokoli (kg)', info: 'A101 Kapıda • 149,50 TL/kg • çevrimiçi listelenen fiyat' },
    { id: 'a1012', store: 'a101', name: 'Muti Dondurulmuş Brokoli (450 g)', info: 'A101 Kapıda • 84,50 TL • çevrimiçi listelenen fiyat' },
    { id: 'm8', store: 'migros', name: 'Brüksel Lahanası (400 g)', info: 'Migros Toptan • 119,90 TL • teslimat mağazasına göre değişebilir' },
    { id: 'v1', store: 'manav', name: 'Salatalık, Domates, Kapya & Yeşil Biber', info: 'Manav / Pazar • Haftalık' },
    { id: 'v2', store: 'manav', name: 'Kabak, Havuç, Brokoli, 2–3 Patates, Soğan', info: 'Manav / Pazar • Fırın ve yemekler için' },
    { id: 'v3', store: 'manav', name: 'Roka, Marul, Maydanoz, Dereotu, Limon, Elma', info: 'Manav / Pazar • Taze salata & ara öğün' }
  ]
};
