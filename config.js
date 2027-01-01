// Harfle ayarları. Supabase bilgilerinizi buraya yapıştırın.
// Boş bırakırsanız oyun misafir modunda çalışır (giriş ve sıralama kapalı olur).
// Buraya ASLA "sb_secret_..." anahtarını yazmayın.
window.HARFLE_CONFIG = {
  SUPABASE_URL: "https://pvxvjvvkaorlkkoivqng.supabase.co",   // örn. "https://abcdefgh.supabase.co"
  SUPABASE_KEY: "sb_publishable_K1S1h4M2Dl6_Q8Dqc2psvQ_3A92RqHM",   // "sb_publishable_..." ile başlayan anahtar

  // Google OAuth İstemci Kimliği (herkese açıktır). "Client secret" buraya YAZILMAZ.
  GOOGLE_CLIENT_ID: "814959235369-gfuh7mhjoql1gve83iov4sq2vae92mmj.apps.googleusercontent.com",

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
