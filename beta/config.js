// BETA ayarları: deneme sürümü gerçek veritabanına bağlanmaz.
// Harfle ayarları. Supabase bilgilerinizi buraya yapıştırın.
// Boş bırakırsanız oyun misafir modunda çalışır (giriş ve sıralama kapalı olur).
// Buraya ASLA "sb_secret_..." anahtarını yazmayın.
window.HARFLE_CONFIG = {
  SUPABASE_URL: "",   // beta: veritabanı ve giriş kapalı
  SUPABASE_KEY: "",   // beta: veritabanı ve giriş kapalı

  // Google OAuth İstemci Kimliği (herkese açıktır). "Client secret" buraya YAZILMAZ.
  GOOGLE_CLIENT_ID: "",   // beta: veritabanı ve giriş kapalı

  // Gizlilik sayfasında görünür. Herkese açık olacağını unutmayın.
  CONTROLLER_NAME: "Harfle Yönetim Ekibi",   // veri sorumlusu: adınız soyadınız
  CONTACT_EMAIL: "info@harfle.tr",     // iletişim e-postası

  // 1 numaralı bulmacanın tarihi (İstanbul saati).
  // supabase.sql içindeki tarihle AYNI olmalı.
  START_DATE: "2026-12-26",

  // 6 harfli kelimelerin ilk günü. Bu günden itibaren bir gün 6, bir gün 5 harf.
  // supabase.sql içindeki tarihle AYNI olmalı.
  SIX_START: "2026-12-30",
  SEVEN_START: "2027-01-03",                  // bu günden itibaren pazarları 7 harf (supabase.sql ile AYNI)
};
