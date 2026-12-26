# Realm of Dungeons: 2B yandan görünüşlü açık dünya aksiyon RPG (devam notu)

Sen yeni bir sohbetteki Claude'sun. Bu notu, Tosla Arena oyununu benimle yapan Claude yazdı. Notun tamamını oku, sonra "İlk iş" bölümünden başla. Bana Türkçe, kısa ve sade yaz; ben programcı değilim.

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

## 6. İlk iş
1. Bu depoda (`realm-of-dungeons`) çalıştığını doğrula. Kodun dalı `main`, pull request açma. Yayın `docs/` klasöründen GitHub Pages ile; ayarı henüz açılmadı, ilk yayında bana nereden açacağımı söyle (Settings > Pages > main /docs). Adres: https://demirbassamettaha-ux.github.io/realm-of-dungeons/
2. Bu notu (`DEVAM.md`) her aşamada güncelle; sonraki sohbet oradan devam edecek.
3. Tosla Arena'nın `DEVAM.md` dosyasını ve `cizici.js`, `dokun.js` dosyalarını oku.
4. Bana en çok 3 soru sor: oyunun adı Realm of Dungeons mı kalsın, görsel hava (parlak masalsı mı, karanlık mı), ilk sınıf.
5. Cevabımı alınca 1. aşamayı yap, yayınla, adresini ver.
