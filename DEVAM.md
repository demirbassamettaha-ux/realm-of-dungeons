# Realm of Dungeons: 2B yandan görünüşlü açık dünya aksiyon RPG (devam notu)

Sen yeni bir sohbetteki Claude'sun. Notun tamamını oku, sonra "Durum" bölümünden devam et. Bana Türkçe, kısa ve sade yaz; ben programcı değilim.

## 1. Ne istiyorum
- Dungeon Blitz tarzında bir oyun: yandan görünüş, hızlı dövüş, kasaba, zindanlar, bosslar, yaratıklar, görevler, eşyalar, sınıflar, binekler. Dünyası büyük ve açık olacak.
- Tarayıcıda çalışacak. PC'de ve telefonda Tosla Arena kadar akıcı ve kaliteli olacak.
- **Özgün oyun:** Dungeon Blitz yalnız tarz için örnek. Adı, karakterleri, haritaları, görselleri, müziği ve metinleri kopyalanmaz.
- Görünüş: dolgun, canlı, profesyonel mobil oyun kalitesi. Neon ve "aşırı dijital" arayüz istemiyorum. Kopyala yapıştır gibi duran, yalnız rengi değişmiş içerik de istemiyorum.

## 2. Tosla Arena'dan al
Depo herkese açık: https://github.com/demirbassamettaha-ux/tosla-arena (oyun: https://demirbassamettaha-ux.github.io/tosla-arena/). Önce `DEVAM.md`, sonra gerektikçe ilgili dosya. Bu depoyu DEĞİŞTİRME, yalnız oku; o oyuna başka sohbette devam ediliyor.

| Lazım olan | Nerede | Not |
|---|---|---|
| Hızlı çizim | `site/cizici.js` | WebGL2 toplu çizici, tuval komutlarını taklit eder. Desteklemediği komutlar var (strokeRect, gölge, filtre, desen) |
| Kemikli/bükülen karakter ve parça | `site/canlan.js`, `site/gfx.js` | Eklemli bükme, takılan eşyayı yerine oturtma |
| Işık ve grafik kademeleri | `site/grafik.js` | Düşük, Orta, Yüksek, Destansı; yavaş cihazda kendini düşürür |
| Dokunmatik ve oyun kolu | `site/dokun.js`, `site/duzen.js` | Tuş yerini oyuncu seçebiliyor |
| Online | `site/ag.js`, `site/baglan.js`, `site/online.js` | MQTT ile buluşma, WebRTC ile bağlantı |
| Google hesabı ve bulut kayıt | `site/hesap.js`, `site/fb/`, `araclar/firestore.rules` | Firebase |
| Mağaza, envanter, görev mantığı | `site/ekonomi/`, `site/ilerleme.js` | Ekrandan bağımsız saf mantık |
| Parça çizme aracı | `araclar/aks500/` | Ekran kartı koduyla 3B görünümlü eşya üretir; silah ve zırh için çok uygun |
| APK ve PC kısayolu | `android/`, `araclar/kurulum/` | İkisi de canlı siteyi açan kabuk, güncelleme istemez |
| Yayınlama | `araclar/site_yap.py` | `site/` → `docs/`, `surum.txt` ile kendini yeniler |

## 3. Öğrendiklerimiz (aynı hataları yapma)
- **Ölçüt telefon Samsung Galaxy A13.** İlk günden ona göre yap. Tosla Arena'da en çok zaman sonradan hızlandırmaya gitti.
- Kare başına çok sayıda ayrı tuval çizimi telefonu boğar. Resimleri atlaslarda topla, toplu çiz, ekranda olmayanı çizme ve hesaplama.
- Fizik sabit adımla (saniyede 60) çalışsın, çizim ondan ayrı olsun. Eski cihazda ışığı küçük tuvalde hesapla, çizgiyi net bırak.
- Resimleri istendikçe yükle, kullanılmayanı bellekten at. Büyük dünya parça parça (bölge bölge) yüklenmeli.
- Tosla'daki tek ortak ad alanı büyük oyunda sorun çıkarır. Burada ES modülleri kullan.
- Oynanıştaki rastgelelik tohumlu olsun, yoksa online'da iki taraf farklı şey görür.
- **Aynı adres tuzağı:** GitHub Pages'te iki oyun aynı kök adresi paylaşır, tarayıcı kayıtları da ortaktır. Bütün kayıt anahtarlarına bu oyuna özel bir ön ek koy; `tosla-` ile başlayanlara dokunma, `localStorage.clear()` kullanma.
- WebView içinde Google girişi yasaktır, giriş tarayıcıda açılıp geri dönmeli (`hesap.js` çözümü).
- Bir oyuncunun gerçek cihazını burada deneyemezsin. Denemediğini "çalışıyor" diye anlatma.
- Depo herkese açık olacaksa içine şifre, imza anahtarı, kişisel bilgi koyma. APK imzası depoya girmez.

## 4. Oyun planı (öneri, değiştirebilirim)
**Dünya:** Yan yana ve üst üste bağlı bölgeler. Kapıdan geçince yeni bölge arkada yüklenir, oyuncu dünyayı kesintisiz sanır. Hedef 8 bölge: başlangıç kasabası ve çayır, orman, bataklık, maden, çöl, buz dağı, lanetli şehir, ejder yurdu. Gizli geçitler, ışınlanma taşları, gündüz ve gece.

**Sınıflar:** Savaşçı, Büyücü, Suikastçı; sonra Okçu ve Şifacı. Her birinin kendi silahı, 4 aktif yeteneği, bir özel gücü ve yetenek ağacı.

**Dövüş:** 3 vuruşluk kombo, havada vuruş, atılma, savuşturma, savurma. Vuruş hissi önemli: kısa donma, sarsıntı, hasar yazısı, ses.

**Düşman ve boss:** Her bölgede kendine özgü yaratıklar ve en az bir büyük boss. Bossun saldırısı önceden belli olur ve bölüm bölüm değişir.

**Zindan:** Elle tasarlanmış odaların tohumla dizilişi, 3 zorluk, sonunda boss ve sandık.

**Eşya:** Silah, kask, zırh, eldiven, çizme, yüzük, kolye. Nadirlikler, rastgele özellikler, geliştirme. Takılan eşya karakterin üstünde görünür.

**Diğer:** Ana görev ve yan görevler, binekler, evcil hayvan, demirci, tüccar, günlük görev, başarım, harita.

**Online:** GitHub Pages yalnız dosya sunar, oyun sunucusu değildir. Ücretsiz başlangıç: tek kişilik dünya ve 2-4 kişilik ortak grup; grubu kuranın cihazı düşmanları ve ganimeti yönetir, kayıt Firebase'de durur. Yüzlerce kişinin aynı anda gezdiği dünya için sonradan ayrı bir sunucu ve büyük olasılıkla aylık ücret gerekir. Oyun mantığını çizimden ve ağdan ayrı yaz ki sunucuya taşınabilsin. Sunucu olmadan hile tam önlenemez; oyuncular arası ticareti ve sıralamayı buna göre düşün.

## 5. Aşamalar (sırayla, her biri oynanabilir ve yayında)
1. **Çekirdek:** çizici, girdi, kamera, zemin ve çarpışma, bir sınıf (Savaşçı), 2 düşman, tek küçük alan. Amaç dövüş hissi ve A13'te akıcılık.
2. **İlk gerçek dilim:** kasaba, çayır bölgesi, bir zindan, bir boss, eşya düşmesi, envanter, seviye, kayıt. Kalite ölçüsü bu dilimdir; ben beğenmeden içerik çoğaltma.
3. Büyücü ve Suikastçı, yetenek ağacı, görev sistemi, tüccar ve demirci.
4. Online grup, arkadaş, Google hesabı.
5. Yeni bölgeler, bosslar, binekler; bölge bölge eklenir.
6. APK ve PC kısayolu, ses, son cila.

Dünya içeriği veri dosyalarında dursun (bölge, düşman, eşya, görev). Yeni bölge eklemek kod yazmayı gerektirmesin.

## 6. Durum (26 Aralık 2026)
**1, 2 ve 3. aşama bitti, 5. aşamanın dünyası kuruldu (27 Aralık 2026).** Bütün görseller kullanıcının ChatGPT resimlerinden kesilip hareketlendiriliyor.
**Büyük dünya:** tek uzun harita (`dunya`, 88.000 birim, eskisinin yaklaşık on katı), kesintisiz yürünür. Dokuz bölge: Kuzgun Limanı, Kuzgun Çayırları, Külçam Ormanı, Eski Savaş Alanı, Sazlık Bataklığı, Demirdağ Geçidi, Buzdiş Dağları, Kızılçöl, Lanetli Topraklar. **Yürürken hiçbir yere kendiliğinden girilmez** (kullanıcının açık isteği): zindana mağara ağzından ya da kapıdan, "Gir" tuşuyla girilir. Dokuz zindan: Kurt İni, Kara Orman, Örümcek Mağarası, Unutulmuş Mahzen, Batık Tapınak, Terk Edilmiş Maden, Buz Mağarası, Kum Tapınağı, Kara Kale; her birinde yan oda, gizli yer, kor ateşi, boss ve sandık var. Ana yolda ayrıca 3 gizli mağara var.
**Görevler:** 50 görev (12 ana hikâye, 38 yan). Türler: öldür, arena, bul/kurtar, keşfet, sandık, konuş. `gorev.js` durumu ve sayımı, `gorev_ekran.js` harita ve defteri, yön okunu yapar. Görev sırası, yeri ve seviyesi `dene_mantik.mjs` ile baştan sona sınanır.
**Kişiler:** 46 kişi (görev veren, tüccar, demirci, şifacı, gezen köylü, asker). Dükkân (`dukkan_ekran.js`) seviyeye göre 6 mal ve iksir satar; demircinin yanında geliştirme beşte bir ucuz. Can iksiri en çok 5 tane, 8 sn bekler.
**Beceriler:** her sınıfın iki beceri tuşu var (`siniflar.json` içinde `saldiri.g1`, `g2`; ikincisi 5. seviyede). `anim` hangi hareketin oynayacağını, `kay` ileri atılmayı söyler.
**Müzik:** her bölgenin kendi havası, ezgisi, çalgısı ve ortam sesi var (`ses.js` `HAVA`, `ORTAM`); mağara ve zindanda yankı var.
Eski kayıt bozulmaz: `kasaba` başlangıca, `orman` ve `kale` ormandaki kampa taşınır, eski üç görev yeni ana hikâyenin ilk üçüne çevrilir.
**Animasyonlar baştan yazıldı** (kullanıcı eskisini "aşırı kötü" buldu): oyuncu, dört goblin türü, göz ve at. Kare arası yumuşak eğri, hareketten harekete hızını koruyan geçiş, yaylı kafa/kol/kılıç, hıza uyan adım, bükülen at bacağı ve kuyruk. Ölen herkes ragdoll olur, silahı elinden düşer.
**Altı sınıf oynanıyor:** Savaşçı, Okçu (kodda `nisanci`), Büyücü, Suikastçı, Barbar, Paladin. Her birinin kendi gövdesi, silahı, 3-4 vuruşluk kombosu, havadan vuruşu, savunması ve özel gücü var:
| Sınıf | Savunma tuşu | Özel güç |
|---|---|---|
| Savaşçı | kalkan, tam anında savuşturma | yer sarsıntısı |
| Okçu | geri takla (ok atar, darbe almaz) | ok yağmuru |
| Büyücü | her yönü tutan küre | yıldırım fırtınası |
| Suikastçı | düşmanın arkasına gölge adımı, sonraki vuruş çok sert | gölge dansı |
| Barbar | nara: sersemletir, 5 sn öfke | dönerek kasırga |
| Paladin | çok dayanıklı kalkan | düşmanı yakan, can veren ışık |

Sınıf "Kahramanını seç" ekranından seçilir (ilk açılışta, başlıkta ve Duraklat'ta). Her kahramanın seviyesi, altını, görevi ve yeri ayrı kaydedilir. Oyundaki Paladin çekiç taşır (`silahlar` resmi), seçim resminde kılıç var (`siniflar` resmi böyle).
**Yetenek ağacı var:** her sınıfta 3 dal, dal başına 4 yetenek (en son olan "usta" yetenek dövüşü değiştirir), toplam 72. Her seviye 1 puan verir; bütün ağaç 24 puan, yani 25. seviyede dolar. Bir dalın 2., 3. ve 4. yeteneği o dala 2, 4, 6 puan verilince açılır. Ekran sağ üstteki simgeyle, Y tuşuyla ya da Duraklat'tan açılır; oyun o sırada durur. Puanları geri almak puan başına 10 altın ister (altının ilk kullanımı). Eski kayıtlar puanlarını seviyesine göre kendiliğinden alır.
**Eşya ve çanta var:** 101 eşya. Giyim: 15 göğüslük, 10 eldiven, 10 çizme; `kim` alanı ağır (a), hafif (h), cüppe (c) der, sınıfın `kumas` alanıyla eşleşir. `araclar/ciz/zirh.py` bunları kahraman, kişi ve düşman resimlerinden elle çizilen sınırla keser. Silah ve kalkan 66 (12 kılıç, 11 asa, 10 yay, 11 balta, 11 kalkan, 11 hançer), hepsi kullanıcının resimlerinden kesildi. Beş nadirlik (Sıradan, Seyrek, Nadir, Destansı, Efsane), seviye, rastgele özellikler, +5'e kadar geliştirme; Destansı ve Efsane olanların özel gücü var (köz, ayaz, zehir, kanama, gök gürültüsü, kutsal ışık, kalkanlarda can suyu, diken, donuk bakış, ejder nefesi). Savaşçı ve Paladin kılıç ve kalkan, Suikastçı iki ayrı hançer, öbürleri tek silah takar. Düşmanlar yalnız kahramanın takabildiği eşyayı düşürür, Kargaz iki güçlü eşya bırakır, görevler de eşya verir. Çanta 30 yer: takma, çıkarma, geliştirme, satma, toplu satma (I tuşu, sağ üstteki sandık, Duraklat menüsü). Takılan eşya karakterin elinde, tuşlarda ve cesedin düşürdüğü silahta görünür. Her kahramanın çantası kendi kaydındadır; eşyasız eski kayıtlar açılır. Kask, zırh, eldiven, çizme, yüzük, kolye için kullanıcının resmi yok.
**Kanatlı Göz yarı boya indi** (kullanıcı istedi): `goz.js` içindeki `OLC` görüntüyü, `dusmanlar.json` vuruş kutusunu belirler.
**Sıradaki iş:** Kullanıcının yeni dünya hakkındaki yorumunu ve A13'teki FPS'i al (Duraklat > FPS göster); gerçek telefonda denenmedi, sesler kulakla dinlenmedi. Yapılmayanlar: kask, yüzük ve kolye (kullanıcıdan resim gerek), giyilen zırhın kahramanın üstünde görünmesi (şimdi yalnız çantada ve yerde görünür, gücü işler), gündüz gece döngüsü, evcil hayvan, zindan zorluk kademeleri, online grup, bulut kayıt, dokunmatik tuş yerleşimini seçme.
**Ders:** Yeni görsel, kullanıcının verdiği resimlerin tarzında olmalı; koddan 3B görsel üretmeye dönme.

**Ders (animasyon):** Kılıç yürürken ve koşarken hep öne bakar, asla ters dönmez. Sağa sola dönerken karakteri inceltme veya çömeltme, küçülmüş görünüyor; dönüş tek karede olur. Tek kareye bakıp karar verme: art arda kareleri şerit yapıp bak. Ceset yalnız görüntüdür, mantığı etkilemez. Ragdoll'da eklem düzeltmesi iki yana kütleye göre paylaştırılmazsa ceset kendiliğinden fırlar; yere değme sınaması platformun altındaki uzvu yukarı ışınlamamalı.

**Ders (sınıflar):** Kol vuruş hazırlığında yüzün önünden geçmesin (üst kol 160 derecenin üstü ya da 60'ın altı). Cüppe genişliği dizlere ve ayaklara göre her karede hesaplanır (`B.en`, `B.kay`). Yeni bir hareketi her sınıfta kare şeridi yapıp bak; aynı açı farklı silahta kötü durabilir.

**Ders (büyük dünya):** Bölge dosyalarını elle değiştirme; `araclar/dunya/yap.mjs` üretir (`cd araclar/dunya && node yap.mjs`), görevler `gorev.mjs`, düşmanlar `dusman.mjs` içindedir. Uzun harita `bolum` parçalarına ayrılır, yalnız yakındaki parçanın resimleri bellekte durur (ölçülen en çok 135 MB). Tek resimden bükülen yaratıkta kol gövdenin önündeyse lastik gibi uzar; `canli.js` `ayir` bunu önler. Uzak vuruşlu sınıfta dibe giren düşman ıskalanıyordu, `cikis` düzeltti. Müzikteki rüzgâr süzgecinin katsayısı sıfırın altına inerse ses patlar.

**Kullanıcının kararları:** ad Realm of Dungeons; görsel hava karanlık fantezi (sisli, loş, meşale ışıklı); ilk sınıf Savaşçı.

### Dosyalar
| Yer | İş |
|---|---|
| `site/js/mantik/` | Saf oyun mantığı: `dunya.js` (oyuncu, düşman, arena, at, kişi, kapı, seviye, görev, kayıt özeti, olay listesi), `alan.js` (zemin, platform), `rasgele.js` (tohumlu), `yetenek.js` (ağaç kuralları, sınıf verisine işleme). Ekranı, sesi, ağı bilmez; online'a hazır: her oyuncunun girdisi tek sayı (tuş maskesi) |
| `site/js/gorunum/` | `sahne.js` (kamera, katmanlar, ışık, olaydan efekte), `kukla.js` (iskelet, yaylar, biniş duruşu, pelerin, kılıç izi), `ceset.js` (ragdoll), `esnek.js` (eğri, yay ve bükülen parça yardımcıları), `at.js` (dört bacaklı at: yürüyüş, tırıs, dörtnal, atlayış), `goz.js` (uçan göz ve cesedi), `hareket.js` (animasyon kareleri; kılıç açısı 0 yukarı, −90 ileri), `efekt.js` |
| `site/js/cizici.js` | WebGL2 toplu çizici, karede 30-40 çağrı |
| `site/js/ses.js` | Bütün efektler ve müzik kodla üretilir, ses dosyası yok |
| `site/js/girdi.js`, `ana.js`, `index.html`, `stil.css` | Klavye, dokunmatik, oyun kolu; döngü, göstergeler, ayarlar |
| `site/js/mantik/esya.js`, `site/veri/esyalar.json` | Eşya kuralları (üretim, güç, fiyat, kayıt denetimi, sınıf kopyasına işleme) ve eşya verisi (ad, nadirlik, güç, düşme şansı) |
| `site/js/esya_ekran.js` | Çanta ekranı |
| `araclar/ciz/esya.py` | Eşyaları resimlerden keser: elde tutulan parça `g/e_<tür>`, çanta simgesi `g/s/e_<tür>`. Eşya kodu (k8, h3…) kayıtlarda durur, sırası değişmez; yenisi sona eklenir |
| `site/js/gorunum/canli.js`, `hava.js` | Tek resimden bükülen insan ve yaratık (`veri/canli`), yağmur, kar, toz gibi havalar |
| `araclar/dunya/` | Dünya, zindan, görev ve düşman üreticisi |
| `site/js/yetenek_ekran.js` | Yetenekler ekranı (yatayda dallar satır, dikeyde sütun) |
| `site/veri/` | Sınıf, düşman, yetenek (`yetenekler.json`), görev (`gorevler.json`) ve bölge (`bolge/*.json`), dünya haritası (`harita.json`) verileri. `parcalar.json` üretilir, elle değiştirilmez |
| `araclar/kaynak/` | Kullanıcının resimleri. Kullanılanlar: `siniflar, silahlar, goblinler, goz, orman`, ayrıca eski `liman`, `at`, `reis`. `b_*` büyütülmüş, `a_*` kenar maskesi. Eski kale ve iskelet resimleri kullanılmıyor |
| `araclar/ciz/` | `kesim.py` karakter parçaları (çokgen ve eklem noktaları), `orman.py` orman parçaları, zemin, gökyüzü; `cevre.py` ortak yardımcılar. `kasaba.py` liman parçaları, reis, yüzler. Öbür beş sınıf `kesim.SINIF` içinde, her biri ayrı `g/k_*.webp` atlasıdır ve yalnız seçilince yüklenir; simgeler ve seçim resimleri `simge` ile çıkar (`g/s/<önek>_yuz|vur|sav|boy`). Üretmek için: `python3 araclar/ciz/paket.py kar sinif kasaba orman` (yalnız değişen de yazılabilir). `yetenek.py` yetenek simgeleri (`g/s/yet_<önek>.webp`, resimlerden kesit ve fırça darbesi gibi mat işaret; parlak düz çizgi neon duruyor, yapma). `arka.cjs` sis, alev, duman. `arac/` yeni resim büyütme ve maske çıkarma (modeller depoda değil) |

### Deneme ve yayın
- `node araclar/dene_mantik.mjs [sınıf] [tohum]`: ekransız; harita ve görev verisini denetler, 50 görevi baştan sona yapar, bot her haritada gezip dövüşür.
- `node araclar/dene_esya.mjs`: eşya verisi, rastgele üretim, çanta komutları ve kaydı ekransız sınar.
- `node araclar/dene_yetenek.mjs`: her yeteneğin etkisini, kuralları ve kaydı ekransız sınar.
- `node araclar/dene.cjs <çıktı klasörü> <senaryo.js>`: tarayıcıda dener, resim çeker. `TEL=1` telefon, `DIK=1` dik ekran, `KUCUK=1` küçük pencere, `KAYIT='{...}'` hazır kayıtla açar, `HIZLI=6` altı adımda bir çizer, `KLASOR=docs` yayın sürümü. Sayfada `ROD` deneme kapısı var.
- `python3 araclar/site_yap.py`: `site/` → `docs/`, sürüm damgası. Sonra `main`e gönder. `docs/` elle değiştirilmez.

### Teknik kurallar
- Eşya: `esyaIsle` takılı eşyayı `p.s.ek` içine yazar (`silah` hasar katı, `azalt` alınan hasar katı, `vur` özel güçler). Arayüz yalnız `D.komut` ile ister: tak, cikar, sat, topluSat, gelistir, goruldu. Yere düşen eşya `D.korlar` içinde `tur:'esya'`, `sahip` kimin göreceğidir. `Kukla.kusan` eldeki parçayı değiştirir, tür resmi ilk gerektiğinde yüklenir.
- Yetenek: `yetenekler.json` içinde `et: [[yol, işlem, değer]]`. İşlem `%` kademe başına yüzde, `+` ekle, `=` koy, `r` kademeye göre seç; yolda `*` hepsi. `sinifYap` sınıf verisinin oyuncuya özel kopyasını kurar, dövüş kodu yalnız `p.s` okur (genel etkiler `p.s.ek`). Vuruşa eklenebilenler: `yak` (yanma, zehir, kanama, ışık), `yavas`, `sicra` (zincir şimşek), `dalga` (ek mermi), `art` (ardından gelen alan etkisi), `cek`; mermiye `gudum`, `del`, `aci`, `alan`. Kayıtta `yet` 12 sayılık listedir; bozuksa ya da puanı aşıyorsa sıfırlanır. Düğüm sırasını değiştirme, eski kayıtlar kayar.
- `E.halka` son değeri verilmezse dik, dolu balon gibi görünür; yerdeki halkalar için .24-.3 ver.
- Sınıf verisi `siniflar.json`: `saldiri` içinde `mermi`, `sutun`, `yagmur`, `yildirim`, `sifa`, `golge`, `tekrar`, `yuru` alanları vuruşun türünü söyler; `savun.tur` kalkan, geri, golge ya da kukre. İskelet ve duruşlar `hareket.js` içindeki `ISKELET` ve `D/H` tablolarında: `ikiel` iki elle tutar, `cift` ikinci hançer, `yay` kiriş ve ok, `cuppe` etek.
- Resimde alevi olan eşyanın alev yeri `parcalar.json` içindeki `alev` listesine kendiliğinden yazılır. Parça adları bütün atlaslarda tek olmalı (`kaya1` çakışmıştı, ormanınki `okaya1`).
- Ağaç, dal ve gövde tepeleri yumuşak silinir; yoksa dik ekranda düz kesik görünür. Aynı dalı aynalayıp yan yana koyma, yüz gibi duruyor.
- Öne konan büyük gölge ağaç ve eğrelti dövüşü kapatıyor, kullanma.
- Köprü ve iskele ağzında toprak `zemin()` içinde yumuşak şevle biter. Dik ekranda manzara gökyüzünü dolduracak kadar büyütülür.
- Pelerin kenarının koyu dikişi ve yumuşaklığı resmin içindedir (`kesim.pelerin`); kodda ayrıca kenar çizme, testere dişi yapar.
- Bölge nesnesine `renk:[k,y,m]` verilirse o parça o renkle çizilir.
- Köprü gibi yerlerde bölge dosyasındaki `iskele` zemin resmini kaldırır, yürünen yüzey kalır.
- Düşman verisi: `ucar` uçar, `mermi` ok atar (kalkanla durur, tam zamanında kalkan geri yollar), `bey` boss çubuğu çıkarır ve canı azalınca yardımcı çağırır, `soy` görev sayımı içindir.
- Fizik saniyede 60 sabit adım. Her adımdan önce `ox0, oy0` eski yer olarak saklanır, çizim arayı doldurur.
- Mantık `olay` listesi üretir; ses ve efekt yalnız oradan doğar.
- Işık haritası kare başında küçük tuvalde çizilir; kare ortasında hedef değiştirme (telefonda pahalı).
- Otomatik grafik: kare süresi 20 ms'yi 2 sn aşarsa önce çözünürlük, sonra kademe iner; `rod-ayar` içinde saklanır.
- Kayıt anahtarları `rod-` ile başlar.
- Çevrimdışı çalışan her şey online'da da aynı çalışacak biçimde yazılır.
- Fare: sol tık vurur, sağ tık kalkan. Klavye ve fare tuşları Duraklat > Tuşları değiştir'den seçilir (`rod-ayar.tus`, liste `girdi.js` içindeki `EYLEM`).
- Ayrı bekleyen işler: dokunmatik tuşların yerini oyuncunun seçmesi.
- Bölge dosyasındaki `gor` o yerin resimlerini, sis ve ışık rengini, görüş yüksekliğini söyler. Bölge değişince eski resimler bellekten atılır; `kar`, `sis`, `alev` ortaktır.
- Son oynanan kahramanın kaydı `rod-kayit`, her kahramanınki ayrıca `rod-kayit-<sınıf kodu>` içindedir (seviye, deneyim, altın, görev, bölge; biçim numarası `v`). Yeni alan eklerken eski kaydı bozma. Arayüzün oyunu değiştiren istekleri `D.komut` ile gider; online'da da bu yol kullanılacak.
- Zeminde eğim kullan, liman gibi rahat yerlerde basamak koyma; at basamakta takılır.
