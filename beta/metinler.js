// HARFLE – oyundaki bütün yazılar bu dosyada.
//
// DÜZELTİRKEN (insan ya da yapay zekâ için kurallar):
//  1. Yalnızca iki nokta ( : ) sağındaki tırnak içindeki yazıları değiştirin. Soldaki adlara dokunmayın.
//  2. {süslü} parantez içindekiler oyunun doldurduğu yerlerdir ({sayi}, {harf} gibi). Aynen kalmalı.
//  3. <b>, </b>, <br>, <a href="...">, <span ...>, <code> gibi etiketler biçimlendirmedir. Aynen kalmalı.
//  4. 🪙 altın simgesine dönüşür. Emojileri yerinde bırakın.
//  5. Yazının içinde düz çift tırnak ( " ) gerekirse önüne ters bölü koyun ( \" ).
//  6. "kisa" notu olan yazılar düğme ya da dar alan içindir; uzatmayın.
//  7. "gizlilik" ve "cerez" bölümleri hukuki metindir: sadeleştirilebilir ama anlam ve kapsam değişmemeli.
//  8. "meta" bölümü bağlantı önizlemesinde görünür; index.html içinde de aynısı durur, değiştirirseniz haber verin.
window.HARFLE_TEXT = {

  // Tarayıcı sekmesi ve bağlantı önizlemesi
  meta: {
    baslik: "Harfle – Günlük Kelime Oyunu",
    aciklama: "Her gün yeni bir Türkçe kelime. 6 tahminde bulabilir misin?"
  },

  // Birçok yerde kullanılan kısa yazılar
  genel: {
    kapat: "Kapat",
    geri: "‹ Geri",
    altin: "altın",
    anaSayfaBaslik: "Ana sayfa",
    anaSayfaEtiket: "Harfle, ana sayfa"
  },

  // Üstteki simgeler, klavye ve oyun alanı
  ust: {
    nasilOynanir: "Nasıl oynanır?",
    ayarlar: "Ayarlar",
    istatistikler: "İstatistikler",
    siralama: "Sıralama",
    gunlukOyun: "Günlük kelime oyunu",
    seri: "Seri",
    seriIpucu: "Serin: {sayi} gün",
    altin: "Altın",
    gun: "#{gun} · {uzunluk} harf",                       // kisa
    arsivGunu: "Arşiv · {tarih} · {uzunluk} harf",        // kisa
    girisYap: "Giriş yap",                                // kisa
    takmaAdSec: "Takma ad seç"                            // kisa
  },
  oyun: {
    tahminler: "Tahminler",
    klavye: "Türkçe klavye",
    sil: "Sil",
    tahminDugmesi: "HARFLE",                              // kisa: klavyenin üstündeki büyük düğme
    ipucuDugmesi: "💡 İpucu",                             // kisa
    renkDogru: "doğru yerde",                             // ekran okuyucu için
    renkYanlisYer: "yanlış yerde",
    renkYok: "yok",
    yetersizHarf: "Yetersiz harf",
    listedeYok: "Kelime listesinde yok",
    harfYok: "Türkçede {harf} harfi olan kelime yok",
    // Kaçıncı tahminde bilindiğine göre tebrik (1. tahmin, 2. tahmin, ... 6. tahmin)
    tebrik: ["İnanılmaz!", "Müthiş!", "Harika!", "Çok iyi!", "Güzel!", "Kıl payı!"],
    dogruKelime: "Doğru kelime: {kelime}"
  },

  // "Nasıl oynanır?" penceresi. Örnek kelimeler KALEM (K yeşil), DENİZ (E sarı), BULUT (T kırmızı).
  yardim: {
    baslik: "Nasıl oynanır?",
    giris: "<b>Gizli kelimeyi bul!</b> <b>6 hakkın</b> var.<br><br>1. Bir kelime yaz.<br>2. <b>HARFLE</b> düğmesine bas.<br>3. Renklere bak ve yeniden dene.<br><br><b>Salı, perşembe, cumartesi:</b> 5 harf.<br><b>Pazartesi, çarşamba, cuma:</b> 6 harf.<br><b>Pazar:</b> 7 harf.<br><br> Uydurma kelime yazamazsın.",
    yesil: "<b>Yeşil:</b> K harfi kelimede var. Yeri de doğru!",
    sari: "<b>Sarı:</b> E harfi kelimede var ama yeri yanlış. Başka kutuda dene.",
    kirmizi: "<b>Kırmızı:</b> T harfi kelimede yok.",
    puan: "<b>Puan</b><br>Kelimeyi bulursan puan alırsın. Ne kadar az denersen o kadar çok puan: ilk denemede 6, son denemede 1.<br><br><b>Uzun kelime, fazla puan</b><br>6 harfli kelime: +2.<br>7 harfli kelime: +4.<br><br><b>Hızlı ol, fazla puan al</b><br>5 harf: 1 dakikadan hızlıysan +2, 3 dakikadan hızlıysan +1.<br>6 harf: 2 dakikadan hızlıysan +2, 4 dakikadan hızlıysan +1.<br>7 harf: 3 dakikadan hızlıysan +2, 5 dakikadan hızlıysan +1.<br><br><b>Seri</b><br>Her gün kelimeyi bulursan serin büyür. 3. günden itibaren her gün +1, 7. günden itibaren her gün +2 puan alırsın.",
    altin: "<b>Altın 🪙</b><br>Kelimeyi ilk denemelerde bulursan altın kazanırsın. Altınla <b>ipucu</b> alabilir ya da <b>serini kurtarabilirsin</b>. Merak ediyorsan yukarıdaki altın sayına dokun.",
    arsiv: "<b>Eski kelimeler</b><br>Logoya dokun, sonra <b>Arşiv</b>'e bas. Eski günlerin kelimelerini de oynayabilirsin. Ama bunlar puan, altın ve seri kazandırmaz.",
    anlam: "<b>Kelimenin anlamı</b><br>Yazdığın bir kelimeye dokun, ne demek olduğunu gör.",
    not: "I ve İ farklı harflerdir. O ve Ö de farklıdır. Şapka yazılmaz: â yerine a yaz. Her gece saat 00.00'da yeni kelime gelir."
  },

  // Kelimeye dokununca açılan anlam penceresi
  anlam: {
    araniyor: "Anlamı aranıyor…",
    yuklenemedi: "Anlam yüklenemedi. İnternetini kontrol edip tekrar dene.",
    kaynak: "Kaynak:",
    sozluk: "Vikisözlük",
    bulunamadi: "Bu kelime için kısa bir açıklama bulunamadı.",
    internetteAra: "İnternette ara",
    aramaSorgusu: "{kelime} ne demek"
  },

  anaSayfa: {
    gunaydin: "Günaydın",                                 // 05.00–12.00
    iyiGunler: "İyi günler",                              // 12.00–18.00
    iyiAksamlar: "İyi akşamlar",                          // 18.00–22.00
    iyiGeceler: "İyi geceler",                            // 22.00–05.00
    selam: "{selam}!",
    selamAdli: "{selam}, {ad}!",
    bekliyor: "Bugünün {uzunluk} harfli bulmacası seni bekliyor.",
    bildin: "Bugünün kelimesini {sayi} tahminde bildin. 🎉",
    bilemedin: "Bugünün kelimesini bulamadın. Yarın yine dene!",
    kalanSure: "Yeni bulmacaya kalan süre",
    coz: "▶ Bugünün bulmacasını çöz",                       // kisa
    gor: "Sonucu gör",                       // kisa
    arsiv: "🗓 Arşiv",
    istatistikler: "📊 İstatistikler",
    gunlukBaslik: "Günlük Kelime",
    turBaslik: "Harfle Dünya Turu",
    turOyna: "▶ Oyna",                                     // kisa
    turDurum: "Sıradaki: {sehir}, {no}. bölüm",
    turBitti: "Bütün bölümleri bitirdin!",
    harita: "🗺 Harita"                                    // kisa
  },

  // Harf çarkı + çapraz bulmaca oyunu (günlük kelimeden ayrı)
  gezegen: {
    baslik: "Harfle Dünya Turu",
    geri: "‹ Geri",
    harita: "‹ Harita",
    anlat: "Harfleri parmağınla birleştir, kelimeleri bul!",
    sehirler: ["İstanbul", "Edirne"],
    bolum: "{sehir} · {no}/{toplam}",
    kilitli: "Bu şehre az kaldı! {sehir} bölümleri bitince açılacak 🙂",
    sesAc: "Sesi aç",
    sesKapat: "Sesi kapat",
    oyna: "{sehir} {no}. bölüm: oyna",                     // kisa
    bitti: "Hazır bölümlerin hepsini bitirdin! Yenileri yolda.",
    yakinlas: "Yakınlaştır",
    uzaklas: "Uzaklaştır",
    karistir: "Harfleri karıştır",
    ipucu: "💡 {sayi}",                                    // kisa
    ipucuEtiket: "İpucu, {sayi} hakkın kaldı",
    ipucuBitti: "Bu bölümde ipucu kalmadı",
    ekstra: "Ekstra: {sayi}",                              // kisa
    ekstraBulundu: "Ekstra kelime! ⭐",
    zatenBulundu: "Bunu zaten buldun",
    yok: "Olmadı",
    kazandin: "Bölüm tamam!",
    sehirBitti: "{sehir} tamam!",
    siradaki: "Sıradaki şehir: {sehir}",
    sonraki: "Sonraki bölüm",                              // kisa
    devam: "Haritaya dön",                                 // kisa
    nasilBaslik: "Nasıl oynanır?",
    nasilGiris: "<b>Kelimeleri bul, dünyayı gez!</b><br><br>1. Parmağını harflerin üstünde kaydır.<br>2. Bir kelime yap ve parmağını kaldır.<br>3. Kelime bulmacada varsa kutulara yazılır.<br>4. Bütün kutuları doldur!",
    nasilKelime: "Kelimeler en az 3 harfli olur.",
    nasilDokun: "İstersen harflere tek tek dokunabilirsin. Bitince çarkın boş bir yerine dokun.",
    nasilDugme: "<b>💡 İpucu:</b> Bir harfi açar. Her bölümde 3 hakkın var.<br><b>🔀 Karıştır:</b> Harflerin yerini değiştirir.<br><b>⭐ Ekstra:</b> Bulmacada olmayan gerçek bir kelime buldun!<br><b>🔊 Ses:</b> Sesi açar ya da kapatır.",
    nasilHarita: "<b>🗺 Harita</b><br>Her şehirde 10 bölüm var. Hepsini bitirince yeni şehir açılır.",
    anladim: "Hadi başlayalım!",                           // kisa
    cark: "Harf çarkı",
    bulmaca: "Bulmaca"
  },

  arsiv: {
    baslik: "Arşiv",
    oncekiAy: "Önceki ay",
    sonrakiAy: "Sonraki ay",
    gunler: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
    oynanmadi: "oynanmadı",
    bilindi: "{sayi} tahminde bilindi",
    bilinemedi: "bilinemedi",
    yarim: "yarım kaldı",
    altiHarfli: "6 harfli",
    yediHarfli: "7 harfli",
    gunEtiketi: "{tarih}, {durum}",
    aciklama: "Yeşil: bildin · Kırmızı: bilemedin · Sarı: yarım · Kesik çizgi: sonradan çözüldü · Köşedeki <b>6</b> ya da <b>7</b>: kelimede kaç harf var.<br>Arşiv oyunları seriye, puana ve sıralamaya sayılmaz."
  },

  istatistik: {
    baslik: "İstatistikler",
    kalanSure: "Yeni kelimeye",
    arsiveDon: "🗓 Arşive dön",
    paylas: "Sonucu paylaş",                              // kisa
    bulmacayaDon: "🧩 Bulmacaya dön",
    oynanan: "Oynanan",                                   // kisa
    guncelSeri: "Güncel seri",                            // kisa
    enIyiSeri: "En iyi seri",                             // kisa
    toplamPuan: "Toplam puan",                            // kisa
    kazanma: "Kazanma oranı · {galibiyet} galibiyet, {maglubiyet} mağlubiyet",
    dagilim: "Tahmin dağılımı",
    ayrintilar: "Ayrıntılar",
    son30: "Son 30 gün",
    son30Aciklama: "Yeşil: bildin (sayı = tahmin) · Kırmızı: bilemedin · Boş: oynamadın",
    altin: "Altın",
    bugunkuPuan: "Bugünkü puan",
    puanDokumu: "tahmin {tahmin} + uzunluk {uzunluk} + hız {hiz} + seri {seri}",
    hepsi: "Hepsi",                                       // kisa
    harf5: "5 harf",                                      // kisa
    harf6: "6 harf",                                      // kisa
    harf7: "7 harf",                                      // kisa
    harfSutunu: "{uzunluk} harf",                         // kisa
    uzunlukBaslik: "Harf sayısına göre",
    kazanmaOrani: "Kazanma",                              // kisa
    puan: "Puan",                                         // kisa
    haftalikPuan: "Bu haftaki puan",
    oyunBasinaPuan: "Oyun başına puan",
    ortalamaTahmin: "Ortalama tahmin",
    ortalamaSure: "Ortalama süre",
    enHizli: "En hızlı çözüm",
    buOyunSuresi: "Bu oyunun süresi",
    acilisKelimesi: "En sık açılış kelimen",
    arsivden: "Arşivden oynanan",
    sariTekrar: "Aynı yere tekrar yazılan sarı harf",
    kirmiziTekrar: "Aynı yere tekrar yazılan kırmızı harf",
    kirmiziBaskaYer: "Başka yerde tekrar kullanılan kırmızı harf",
    buOyunda: "Bu oyunda (sarı / kırmızı / başka yerde)",
    arsivDegeri: "{toplam} ({bilinen} bilindi)",
    acilisDegeri: "{kelime} ({sayi} kez)",
    saniye: "{s} sn",
    dakika: "{d} dk {s} sn",
    saat: "{sa} sa {d} dk",
    gununKelimesi: "Günün kelimesi:",
    gunKelimesi: "#{gun} kelimesi:",
    anlamiGor: "Anlamını gör",
    girisDaveti: "İlerlemeni kaydetmek ve sıralamaya girmek için giriş yap."
  },

  // "Sonucu paylaş" ile kopyalanan metin
  paylasim: {
    bugun: "Bugünün kelimesini",
    arsiv: "Arşivdeki kelimeyi",
    bildim: "{konu} {sayi} tahminde bildim 😊👇",
    bulamadim: "{konu} bulamadım",
    kopyalandi: "Kopyalandı ✓",
    elleKopyala: "Sonucunu kopyala:"
  },

  seri: {
    baslik: "Serin",
    gunlukSeri: "günlük seri",
    bugunTamam: "Bugün tamam! Yarın da gel, serin büyüsün.",
    bugunOlmadi: "Bu kez olmadı. Yarın yeni bir seri başlat!",
    dunKacti: "Dünü kaçırdın. Serini altınla kurtarabilirsin.",
    tehlikede: "Serin tehlikede: bugünün kelimesini bil!",
    basla: "Bugünün kelimesini bil, serin başlasın.",
    bonusIlk: "{kalan} galibiyet sonra her oyunda +1 seri bonusu.",
    bonusVar: "Seri bonusun +1.",
    bonusSonraki: "{kalan} galibiyet sonra bonus +2.",
    bonusEnYuksek: "En yüksek seri bonusundasın: +2.",
    gunBilindi: "bilindi",
    gunBilinemedi: "bilinemedi",
    gunKurtarildi: "kurtarıldı",
    gunBugun: "bugün, henüz bitmedi",
    gunOynanmadi: "oynanmadı",
    enIyi: "En iyi seri",
    toplamGalibiyet: "Toplam galibiyet",
    kurtarilanGun: "Kurtarılan gün",
    aciklama: "Seri, günün bulmacasını gününde bildiğin üst üste günlerdir. Arşiv oyunları sayılmaz. Bir günü kaçırırsan ertesi gün {bedel} altınla kurtarabilirsin."
  },

  altin: {
    baslik: "Altın",
    bakiye: "🪙 {sayi} altının var",
    dugme: "{ad} ({bedel} 🪙)",
    serimiKurtar: "Serimi kurtar",                        // kisa
    dunKacti: "Dün oynamadın. Serin bozulmasın istiyorsan bugün kurtar.",
    ipucun: "Bugünkü ipucun: kelimede {harf} harfi var.",
    ipucuAciklama: "Takıldın mı? İpucu al. Kelimede olan bir harf klavyede sarı olur. Her oyunda bir kez alabilirsin.",
    ipucuAl: "İpucu al",                                  // kisa
    hepsiBulundu: "Kelimedeki bütün harfleri buldun. Şimdi doğru sıraya diz!",
    kurallar: "<b>Altın nasıl kazanılır?</b><br>Bugünün kelimesini ne kadar az denemede bulursan o kadar çok altın alırsın.<br><br><b>5 harfli kelime</b><br>1. denemede bulursan: 3 🪙<br>2. denemede bulursan: 2 🪙<br>3. denemede bulursan: 1 🪙<br><br><b>6 harfli kelime</b><br>1. denemede bulursan: 4 🪙<br>2. denemede bulursan: 3 🪙<br>3. denemede bulursan: 2 🪙<br>4. denemede bulursan: 1 🪙<br><br><b>7 harfli kelime (pazar)</b><br>1. denemede bulursan: 5 🪙<br>2. denemede bulursan: 4 🪙<br>3. denemede bulursan: 3 🪙<br>4. denemede bulursan: 2 🪙<br>5. denemede bulursan: 1 🪙<br><br>Daha geç bulursan altın yok. Eski kelimeler de altın vermez.<br><br><b>Altınla ne yapılır?</b><br><b>İpucu (2 🪙):</b> Kelimedeki bir harfi gösterir.<br><b>Seri kurtarma (5 🪙):</b> Bir gün oynamayı unutursan, ertesi gün serini geri getirir.",
    kazanilan: "+{sayi} 🪙",
    ipucuAlinamadi: "İpucu alınamadı. Lütfen tekrar dene.",
    ipucuSonucu: "İpucu: kelimede {harf} harfi var",
    kurtarilamadi: "Seri kurtarılamadı. Lütfen tekrar dene.",
    kurtarildi: "Serin kurtarıldı: {sayi} 🔥"
  },

  ayarlar: {
    baslik: "Ayarlar",
    ses: "Ses efektleri",
    koyu: "Koyu tema",
    renkKoru: "Renk körü modu (simgeler)"
  },

  siralama: {
    baslik: "Sıralama",
    buHafta: "Bu hafta",                                  // kisa
    seri: "Seri",                                         // kisa
    tumZamanlar: "Tüm zamanlar",                          // kisa
    kullanilamiyor: "Sıralama şu anda kullanılamıyor.",
    yukleniyor: "Yükleniyor…",
    yuklenemedi: "Sıralama yüklenemedi. Biraz sonra tekrar dene.",
    oyuncu: "Oyuncu",
    puan: "Puan",
    galibiyet: "Galibiyet",
    seriSutunu: "Seri",
    enIyi: "En iyi",
    bos: "Henüz kimse yok. İlk sen ol!",
    haftaSifirlanir: "Hafta pazartesi 00.00'da (İstanbul saati) sıfırlanır.",
    puanAciklama: "Puan: tahmin (6–1) + uzun kelime (6 harf +2, 7 harf +4) + hız (en fazla 2) + seri (en fazla 2).",
    kayitsiz: "Kayıt olmadan oynanan oyunlar sıralamaya dahil edilmez.",
    girisYap: "Sıralamaya girmek için giriş yap."
  },

  hesap: {
    googleIleGiris: "Google ile giriş yap",
    girisHatasi: "Giriş yapılamadı. Lütfen tekrar dene.",
    girisYapildi: "Giriş yapıldı",
    girisYapildiAdli: "Giriş yapıldı: {ad}",
    takmaAdDegistir: "Takma adı değiştir",
    cikis: "Çıkış yap",
    takmaAdBaslik: "Takma adını seç",
    takmaAdAciklama: "Sıralamada bu ad görünür. Diğer oyuncular gerçek adını ve e-postanı görmez.",
    takmaAdKutu: "Takma ad",
    takmaAdIpucu: "3–16 karakter",
    kaydet: "Kaydet",
    sonra: "Sonra",
    takmaAdKural: "3–16 karakter: harf, rakam, boşluk veya _ kullan.",
    takmaAdAlinmis: "Bu takma ad alınmış.",
    kaydedilemedi: "Kaydedilemedi. Tekrar dene.",
    takmaAdKaydedildi: "Takma adın kaydedildi",
    digerCihaz: "Oyun diğer cihazındaki haliyle güncellendi",
    bulutaKaydedilemedi: "Buluta kaydedilemedi, sonra tekrar denenecek",
    esitlenemedi: "Bulutla eşitlenemedi. İnternetini kontrol et."
  },

  hesapSil: {
    baslik: "Hesabı sil",
    uyari: "Hesabın, takma adın, tüm oyunların, serin ve puanların kalıcı olarak silinir. Bu işlem geri alınamaz.",
    onay: "Hesabımı kalıcı olarak sil",                   // kisa
    vazgec: "Vazgeç",
    onceGiris: "Hesabını silmek için önce o hesapla giriş yap.",
    hesapsiz: "Hesabın yoksa verilerin yalnızca bu cihazdadır.",
    cihazdanSil: "Bu cihazdaki verileri sil",             // kisa
    siliniyor: "Siliniyor…",
    silinemedi: "Hesap silinemedi. Lütfen tekrar dene.",
    silindi: "Hesabın ve verilerin silindi.",
    tamam: "Tamam"
  },

  altBilgi: {
    telif: "© 2026 Harfle",
    gizlilik: "Gizlilik Politikası",                      // kisa
    cerezler: "Çerezler",                                 // kisa
    hesabiSil: "Hesabı sil",                              // kisa
    surumNotlari: "Sürüm notları"
  },

  // Yalnızca 1 Ocak 2027'de görünür
  yilbasi: {
    serit: "🎉 Mutlu Yıllar! Hoş geldin 2027 🎆",
    anaSayfa: "🥂 Yeni yılın neşeli, serin uzun olsun!",
    istatistik: "🎊 2027'nin ilk günü kutlu olsun!",
    paylasim: "🎆 Mutlu yıllar!"
  },

  // Gizlilik ve çerez sayfalarının ortak yazıları
  sayfa: {
    don: "‹ Harfle'ye dön",
    sorumluYok: "Harfle yöneticisi",
    epostaYok: "henüz eklenmedi",
    ustAdres: "yukarıdaki iletişim adresine"
  },

  // Gizlilik Politikası sayfası. Her satır bir paragraf, başlık ya da liste maddesidir; <ul> satırları listeyi açıp kapatır.
  gizlilik: {
    baslik: "Gizlilik Politikası",
    tarih: "Son güncelleme: 28 Aralık 2026",
    metin: [
      "<p>Bu metin, harfle.tr üzerindeki Harfle oyununda hangi kişisel verilerin, neden ve nasıl işlendiğini 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında açıklar.</p>",
      "<p><b>Veri sorumlusu:</b> <span data-name></span><br><b>İletişim:</b> <span data-mail></span></p>",
      "<h2>Giriş yapmadan oynarsan</h2>",
      "<p>Oyunların, istatistiklerin ve ayarların yalnızca kendi tarayıcında saklanır; Harfle'nin veritabanına gönderilmez.</p>",
      "<h2>Google ile giriş yaparsan</h2>",
      "<ul>",
      "<li><b>Google'dan alınan bilgiler:</b> adın, e-posta adresin, profil fotoğrafının bağlantısı ve Google hesap kimliğin. Google şifren bize ulaşmaz.</li>",
      "<li><b>Oyun verileri:</b> takma adın, tahminlerin, sonuçların, çözüm sürelerin, oyun tarihlerin ve altın harcamaların.</li>",
      "</ul>",
      "<p><b>Amaç:</b> hesabını tanımak, serini ve istatistiklerini cihazlar arasında korumak ve sıralama tablosunu göstermek.</p>",
      "<p><b>Hukuki sebep:</b> istediğin hizmetin sunulması (KVKK m. 5/2-c) ve oyunun güvenli işletilmesine yönelik meşru menfaat (m. 5/2-f).</p>",
      "<p>Sıralamada diğer oyunculara yalnızca <b>takma adın</b> ve puan, seri, galibiyet gibi sayılar gösterilir. Adın ve e-postan diğer oyunculara gösterilmez; oyunun yöneticisi veritabanında görebilir. Veriler satılmaz ve reklam için kullanılmaz.</p>",
      "<h2>Kullanılan hizmetler</h2>",
      "<ul>",
      "<li><b>Supabase:</b> giriş ve veritabanı.</li>",
      "<li><b>Google:</b> giriş düğmesi ve yazı tipleri.</li>",
      "<li><b>GitHub Pages:</b> sitenin barındırılması.</li>",
      "<li><b>jsDelivr:</b> Supabase kütüphanesinin yüklenmesi.</li>",
      "<li><b>Vikisözlük (Wikimedia):</b> yalnızca bir kelimenin anlamına baktığında, o kelime sorgulanır.</li>",
      "</ul>",
      "<p>Bu hizmetler IP adresin ve tarayıcı bilgin gibi teknik verileri işleyebilir. Sunucuları Türkiye dışında olabilir; bu nedenle verilerin yurt dışına aktarılabilir.</p>",
      "<h2>Saklama ve silme</h2>",
      "<p>Verilerin hesabın açık olduğu sürece saklanır. Sayfanın altındaki <a href=\"./#hesabi-sil\">Hesabı sil</a> bağlantısıyla hesabını ve oyun verilerini istediğin zaman silebilirsin. Hizmet sağlayıcıların yedek ve günlük kayıtları bir süre daha kalabilir.</p>",
      "<h2>Hakların</h2>",
      "<p>KVKK'nın 11. maddesi uyarınca verilerinin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltilmesini veya silinmesini isteme, aktarıldığı kişileri öğrenme, işlemeye itiraz etme ve zarara uğrarsan giderilmesini talep etme haklarına sahipsin. Başvurunu <span data-mail></span> iletebilirsin.</p>"
    ]
  },

  // Çerez Bilgilendirmesi sayfası. Her satır bir paragraf, başlık ya da liste maddesidir; <ul> satırları listeyi açıp kapatır.
  cerez: {
    baslik: "Çerez Bilgilendirmesi",
    tarih: "Son güncelleme: 28 Aralık 2026",
    metin: [
      "<p>Harfle reklam ya da analiz çerezi kullanmaz. Oyunun çalışması için tarayıcının <b>yerel depolama</b> alanını kullanır.</p>",
      "<h2>Bu cihazda saklananlar</h2>",
      "<ul>",
      "<li>Oyunların ve istatistiklerin</li>",
      "<li>Ayarların (tema, ses, renk körü modu)</li>",
      "<li>Altın harcamaların</li>",
      "<li>\"Nasıl oynanır?\" penceresini gördüğün bilgisi ve çözmeye başlama saatin</li>",
      "<li>Giriş yaptıysan oturumunun açık kalmasını sağlayan anahtar (Supabase)</li>",
      "</ul>",
      "<h2>Üçüncü taraflar</h2>",
      "<p>Google ile giriş düğmesi Google'dan yüklenir ve Google kendi çerezlerini (örneğin <code>g_state</code>) kullanabilir. Ayrıntılar için <a href=\"https://policies.google.com/technologies/cookies?hl=tr\" target=\"_blank\" rel=\"noopener\">Google'ın çerez açıklamasına</a> bakabilirsin.</p>",
      "<h2>Nasıl silinir?</h2>",
      "<p>Tarayıcının ayarlarından site verilerini temizleyebilirsin. Bu durumda giriş yapmadan oynadığın oyunlar kaybolur. Daha fazlası için <a href=\"gizlilik.html\">Gizlilik Politikası</a>.</p>"
    ]
  },

  // Sürüm notları, en yeni üstte. İlk sürüm 1.0.0.
  // Yeni özellik ortadaki sayıyı (1.9.3 → 1.10.0), küçük düzeltme sondakini (1.9.3 → 1.9.4) artırır.
  // Yeni satır EN ÜSTE eklenir; HTML dosyalarındaki ?v= değerleri de güncellenir.
  surumNotlari: [
    ["2.0.0 beta", "2027-01-02", ["Yeni oyun: Harfle Dünya Turu. Harf çarkıyla bulmaca çöz, İstanbul'dan yola çık.", "İstanbul ve Edirne'de 10'ar bölüm, dünya haritası.", "Şehre özel arka plan çizimleri ve ses efektleri.", "Yeni ana sayfa: her oyunun kendi kartı."]],
    ["1.10.0", "2027-01-01", ["Pazar günleri artık 7 harfli kelime: ilk denemede bilene 5 altın.", "6 harfli kelimeler +2, 7 harfli kelimeler +4 puan kazandırıyor.", "Uzun kelimelerde hız bonusu için daha çok süre var.", "İstatistiklerde 5, 6 ve 7 harfli kelimeler ayrı ayrı görünüyor."]],
    ["1.9.5", "2027-01-01", ["\"Nasıl oynanır?\" ve altın sayfaları daha sade bir dille yeniden yazıldı."]],
    ["1.9.4", "2027-01-01", ["Perde arkası: oyundaki bütün yazılar tek bir dosyada toplandı."]],
    ["1.9.3", "2027-01-01", ["Altın simgesi için emoji yerine özel bir çizim kullanılıyor.", "iPhone'da gümüş görünen para artık her cihazda altın renginde."]],
    ["1.9.2", "2027-01-01", ["Sayfanın altına sürüm numarası eklendi.", "Numaraya dokununca sürüm notları açılıyor."]],
    ["1.9.1", "2027-01-01", ["Güncellemeden sonra bazı telefonlarda sayfanın bozuk görünmesine yol açan önbellek sorunu giderildi."]],
    ["1.9.0", "2027-01-01", ["Üst çubuğa hareketli seri alevi ve gün sayısı eklendi.", "Aleve dokununca son 7 gün, en iyi seri, toplam galibiyet ve sıradaki seri bonusu görünüyor.", "Kurtarılabilecek bir seri varsa aynı pencereden kurtarılabiliyor."]],
    ["1.8.1", "2027-01-01", ["1 Ocak'a özel yılbaşı teması, havai fişekler ve yeni yıl mesajları.", "Paylaşılan sonuçlara yeni yıl dileği eklendi."]],
    ["1.8.0", "2026-12-29", ["Altın sistemi: günün kelimesini az tahminde bilen altın kazanıyor.", "2 altınla oyun başına bir ipucu alınabiliyor.", "Bir gün kaçırıldığında ertesi gün 5 altınla seri kurtarılabiliyor."]],
    ["1.7.1", "2026-12-28", ["Kısa ekranlı telefonlarda kutular büyütüldü.", "Tahmin düğmesinin adı HARFLE oldu.", "Q, W ve X tuşlarına basınca neden yazılmadığını anlatan bir uyarı çıkıyor."]],
    ["1.7.0", "2026-12-28", ["6 harfli kelimeler geldi: bir gün 5, bir gün 6 harf.", "Arşiv takviminde 6 harfli günler işaretleniyor."]],
    ["1.6.2", "2026-12-28", ["Gizlilik sayfasındaki iletişim bilgileri tamamlandı."]],
    ["1.6.1", "2026-12-28", ["Oyun rehberi yeni tahmin düğmesine göre güncellendi."]],
    ["1.6.0", "2026-12-28", ["Klavyenin üstüne geniş bir tahmin düğmesi eklendi; silme tuşu sağ alta taşındı.", "Gizlilik politikası ve çerez bilgilendirmesi sayfaları eklendi.", "Hesap ve oyun verilerini kalıcı olarak silme seçeneği geldi."]],
    ["1.5.1", "2026-12-28", ["Ana sayfada günün saatine ve takma ada göre selamlama.", "İstatistiklerden bulmacaya dönmek için yeni düğme.", "Arşiv ve istatistik düğmeleri renklendirildi."]],
    ["1.5.0", "2026-12-28", ["İstatistikler açılır pencere yerine renkli ve hareketli bir sayfa oldu.", "Yeni yeşil H simgesi."]],
    ["1.4.2", "2026-12-28", ["Kırmızı bir harfin başka bir yerde yeniden kullanılması da istatistiklere eklendi."]],
    ["1.4.1", "2026-12-28", ["Aynı yere tekrar yazılan sarı ve kırmızı harflerin istatistiği eklendi."]],
    ["1.4.0", "2026-12-28", ["Bulmaca bitince açılan ana sayfa ve yeni bulmacaya geri sayım.", "Geçmiş bulmacaları çözmek için arşiv takvimi.", "Daha fazla istatistik ve bağlantı paylaşımında görsel önizleme."]],
    ["1.3.5", "2026-12-28", ["Oyun harfle.tr adresine taşındı."]],
    ["1.3.4", "2026-12-27", ["Günlük sıralamanın yerini haftalık sıralama aldı."]],
    ["1.3.3", "2026-12-27", ["Ayıklama sırasında çıkan yaygın kelimeler tahmin listesine geri eklendi."]],
    ["1.3.2", "2026-12-27", ["Anlamı olmayan veya sözlükte bulunmayan kelimeler tahmin listesinden çıkarıldı."]],
    ["1.3.1", "2026-12-27", ["Kelime listesini ayıklamak için perde arkasında geçici bir araç kullanıldı."]],
    ["1.3.0", "2026-12-27", ["Tahmin edilen bir kelimeye dokununca Vikisözlük'teki kısa anlamı görünüyor."]],
    ["1.2.2", "2026-12-27", ["Paylaşım metnine bulmaca numarası, tarih ve emojiler eklendi."]],
    ["1.2.1", "2026-12-26", ["Kutu çevirme, zıplama ve kutlama gibi görsel efektler."]],
    ["1.2.0", "2026-12-26", ["Hızlı çözenlere bonus: 1 dakika içinde +2, 3 dakika içinde +1 puan.", "Seri bonusu: üst üste 3. galibiyetten itibaren +1, 7.'den itibaren +2 puan."]],
    ["1.1.4", "2026-12-26", ["Giriş hatırlatması paylaş düğmesinin üstüne taşındı."]],
    ["1.1.3", "2026-12-26", ["Oyun rehberi yazıldı."]],
    ["1.1.2", "2026-12-26", ["Google ile giriş, Google'ın kendi düğmesiyle yapılıyor."]],
    ["1.1.1", "2026-12-26", ["Giriş ve sıralama özellikleri etkinleştirildi."]],
    ["1.1.0", "2026-12-26", ["Harf ve sonuç ses efektleri.", "Çözüm süresi tutulmaya başlandı.", "İstatistikler ayrıntılandırıldı."]],
    ["1.0.2", "2026-12-26", ["Paylaşım metnine kaçıncı tahminde bilindiğini söyleyen bir cümle eklendi."]],
    ["1.0.1", "2026-12-26", ["Satırdaki kutulara dokunup harf düzeltme.", "Tam Türkçe Q klavye."]],
    ["1.0.0", "2026-12-26", ["Harfle'nin ilk sürümü: günlük Türkçe kelime bulmacası.", "Türkçe ekran klavyesi, renkli ipuçları, istatistik ve seri takibi.", "Google ile giriş ve sıralama tablosu."]]
  ]
};
