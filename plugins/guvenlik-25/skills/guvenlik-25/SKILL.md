---
name: guvenlik-25
description: Bir projeye 25 maddelik güvenlik denetimi ve sertleştirme uygular (kimlik doğrulama, API anahtarları, veritabanı, HTTPS, hash, sunucu doğrulaması, XSS, kayıt/izleme, yönetim yolları, parametreli sorgu, ortam değişkenleri, istek sınırı, CORS, güvenlik başlıkları, çerezler, CSRF, şifre sıfırlama, yükleme sınırları, fiyat/ödeme doğrulama, debug, bağımlılıklar, kullanılmayan paketler, açık dosyalar, git sızıntısı, anahtar rotasyonu), korumaları sınar ve rapor yazar. Kullanıcı "güvenliği sağla", "güvenlik ayarlarını yap", "güvenlik denetimi", "güvenlik açıklarını kapat", "hacker girmesin", "security audit" ya da "25 maddeyi uygula" dediğinde kullan.
---

# 25 Maddelik Güvenlik Denetimi ve Sertleştirme

Kullanıcı bir projede güvenliği sağlamamı istediğinde bu 25 maddeyi **o projeye** uygularım:
her maddeyi denetler, açıkları düzeltir, korumaları sınar ve rapor yazarım.
Çerçeveye göre uyarlarım (Laravel, Node/Express, Next.js, Django, Rails, Go vb.).
Aşağıdaki "Laravel" notları örnektir, başka yığında karşılığını bulurum.

## Çalışma şekli

1. **Keşif.** Yığını, giriş noktalarını (rotalar, API'ler, webhook'lar, cron, kuyruk),
   kimlik doğrulama yöntemini, dosya yüklemelerini ve ödeme akışlarını çıkar.
2. **Paralel denetim.** Proje büyükse maddeleri 3–4 alt ajana böl (salt okuma,
   `dosya:satır` + önem + istismar senaryosu + somut düzeltme ile rapor):
   - A: 1, 5, 9, 12, 15, 16, 17 (kimlik, oturum, yetki, sınır, CSRF, sıfırlama)
   - B: 6, 7, 10, 18, 19 (doğrulama, XSS, SQL, yükleme, para)
   - C: 2, 3, 4, 8, 11, 13, 14, 20 (sırlar, DB, HTTPS, kayıt, env, CORS, başlık, debug)
   - Kendim: 21–25 (bağımlılık, paket, açık dosya, git geçmişi, rotasyon)
3. **Doğrula, sonra düzelt.** Ajan bulgularını kodda kendim teyit et; yanlış alarmı
   düzeltme. Düzeltmeleri en az değişiklikle yap, mevcut yapıyı bozma.
4. **Sına.** Otomatik testler yaz (ör. `tests/Feature/Security*Test.php`) ve çalışan
   sunucuya gerçek istekler at (başlıklar, 403/404/419/429 yanıtları, açık dosyalar).
5. **Raporla.** Projede `GUVENLIK-RAPORU.md`: her madde için durum
   (✅ zaten vardı / 🔧 düzeltildi / ⚠️ sunucuda/elle yapılmalı), kanıt ve kalan riskler.

## Sınırlar

- Commit, push, deploy, anahtar iptali, hesap silme, canlı sunucuda değişiklik:
  **kullanıcı onayı olmadan yapma.** Sızan anahtarı ben iptal edemem; nerede
  iptal edileceğini ve neyle değiştirileceğini söylerim.
- `.env` değerlerini sohbete yazma; yalnızca anahtar adlarını ve "ayarlı/boş" bilgisini ver.
- Git geçmişini yeniden yazmak (filter-repo, force push) geri döndürülemez: önce sor.

## 25 madde ve neye bakılır

1. **Sağlam kimlik doğrulama** — güçlü şifre kuralı, 2FA (mümkünse zorunlu), pasif
   kullanıcı her istekte reddedilir, hesap numaralandırma yok (aynı hata mesajı),
   oturum açınca session regenerate, "beni hatırla" güvenli.
2. **API anahtarlarını gizle** — kodda/JS'de/public'te gömülü anahtar yok
   (`NEXT_PUBLIC_`/`VITE_` önekli gizli anahtar, özellikle Supabase service-role yok); DB'deki
   anahtarlar şifreli (Laravel: `encrypted` cast); formlara geri basılmaz (maskele);
   loglara yazılmaz; istemciye yalnızca gerçekten herkese açık anahtar gider.
3. **Veritabanını güvenli hale getir** — root değil, yalnızca o DB'ye yetkili kullanıcı;
   Supabase/Firebase'de her tabloda RLS/kurallar açık ve sahiplik kontrollü;
   DB dışarıya kapalı (127.0.0.1/özel ağ); strict mode; hassas sütunlar şifreli;
   yedekler şifreli ve web kökü dışında.
4. **HTTPS'i zorunlu kıl** — production'da şema https'e zorlanır, HTTP→HTTPS
   yönlendirme, HSTS, güvenli çerez. (Laravel: `URL::forceScheme('https')`,
   `.htaccess`/nginx yönlendirmesi.)
5. **Şifreleri hash'le** — bcrypt/argon2 (Laravel: `hashed` cast); geri döndürülebilir
   saklama yok. Üçüncü taraf parolaları (cPanel vb.) hash değil **şifreli** saklanır.
6. **Formları sunucuda doğrula** — her yazma işlemi FormRequest/validate'ten geçer;
   `$request->all()` ile toplu atama yok; uzunluk, tür, enum, sayı aralığı, `exists`.
7. **XSS koruması** — escape'li çıktı; `{!! !!}`/`x-html`/`innerHTML`/`v-html`/
   `dangerouslySetInnerHTML` tek tek incelenir; SVG yüklemesi yok; CSP.
8. **Şüpheli hareketleri kaydet ve izle** — başarısız giriş, kilitlenme, 2FA hatası,
   403'ler, rol/şifre/ayar değişikliği, yedek indirme/geri yükleme, dışa aktarma,
   kullanıcı silme kaydedilir; kayıtlar yalnızca yöneticiye açık; eşik aşımında uyarı.
9. **Yönetim yollarına erişimi kısıtla** — her rota auth + yetki (policy/izin);
   IDOR yok; rol atamada yetki yükseltme yok (kullanıcı kendi `is_admin`/`role`
   alanını değiştiremez); server action ve API rotaları yetkiyi kendisi kontrol eder
   (yalnızca middleware yetmez; istemcinin ayarladığı çerez/başlıktaki role güvenilmez);
   başkalarının verisi tarayıcıda filtrelenmez; tehlikeli işlemlerde şifre onayı.
10. **Parametreli sorgular** — `DB::raw`/`whereRaw`/`orderByRaw`, şablon dizeli sorgular
    ve Supabase/PostgREST `.or()`/`.filter()` dizeleri içinde kullanıcı girdisi yok; sıralama sütunları beyaz listeli.
11. **Ortam değişkenlerini kontrol et** — `.env` git'te yok; `.env.example` gerçek
    değer içermez; production değerleri doğru (APP_ENV, APP_DEBUG, APP_URL, APP_KEY,
    LOG_LEVEL, DB kullanıcısı, SESSION_SECURE_COOKIE); eksik değişkende uygulama
    güvenli tarafta kalır.
12. **İstek sınırı** — giriş, 2FA, şifre sıfırlama, herkese açık uçlar, pahalı
    işlemler (dışa aktarma, içe aktarma, harici sorgu) için throttle.
13. **CORS'u kısıtla** — API yoksa CORS kapalı; varsa yalnızca bilinen kökenler,
    `*` + credentials yok.
14. **Güvenlik başlıkları** — CSP, HSTS, X-Frame-Options/frame-ancestors,
    X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP;
    `X-Powered-By`/sunucu sürümü gizli; hata ve indirme yanıtlarında da geçerli.
15. **Oturum çerezleri** — Secure, HttpOnly, SameSite=Lax/Strict, makul ömür,
    oturum verisi şifreli, şifre değişince diğer oturumlar kapanır.
16. **CSRF** — tüm durum değiştiren istekler POST/PUT/DELETE + token; GET ile silme
    /çıkış yok; CSRF muafiyetleri gerekçeli (ör. imzalı webhook).
17. **Süreli şifre sıfırlama** — token kısa ömürlü (≤60 dk), tek kullanımlık,
    istek sınırlı; e-posta var/yok bilgisi sızdırılmaz.
18. **Yükleme türü ve boyutu** — MIME + uzantı beyaz listesi, `max` boyut, görsel
    boyut sınırı, dosya adı sunucuda üretilir, yüklemeler çalıştırılamaz konumda,
    özel dosyalar yetki kontrolüyle servis edilir, path traversal yok.
19. **Fiyat ve ödeme doğrulama** — tutarlar sunucuda hesaplanır, istemciden gelen
    toplam güvenilmez; negatif/aşırı değer, indirim > tutar, ödeme > bakiye engellenir;
    para birimi beyaz listeli; ödeme durumu değişimi yetkili; decimal kullanılır.
20. **Yayında debug kapalı** — APP_DEBUG=false; `dd`/`dump`/`var_dump`/`phpinfo`
    kalıntısı yok; debug araçları (debugbar, telescope) production'da kapalı;
    hata mesajı (`$e->getMessage()`) kullanıcıya gösterilmez.
21. **Açığı olan bağımlılıkları güncelle** — `composer audit`, `npm audit`
    (veya pip-audit, bundle audit); yamalı sürüme yükselt, testleri çalıştır.
22. **Kullanılmayan paketleri kaldır** — kodda referansı olmayan paketleri bul;
    kaldırmadan önce config/provider/script kullanımını da kontrol et.
23. **Açıkta kalan dosyaları bul** — web kökünde `.env`, `.git`, yedek (`*.bak`,
    `*.sql`, `*.zip`), log, `phpinfo`, `composer.json`, `storage` bağlantısı,
    test/debug betiği; çalışan sunucuya istek atarak doğrula.
24. **Git geçmişinde sızıntı ara** — tüm commitlerde anahtar/şifre/token kalıpları
    (`git log -p --all`, gitleaks/trufflehog varsa onlar); `.env` hiç commitlenmiş mi.
25. **Sızan anahtarları iptal et ve değiştir** — bulunan her sırrı listele, nerede
    iptal edileceğini (sağlayıcı paneli) ve yenisinin nereye konacağını yaz; APP_KEY
    değişirse şifreli verilerin etkileneceğini belirt; geçmiş temizliğini onaya bağla.

## Rapor şablonu

```markdown
# Güvenlik Raporu — <proje> — <tarih>
Özet: X düzeltildi, Y zaten vardı, Z sunucuda yapılmalı. Testler: N geçti.
| # | Madde | Durum | Kanıt / dosya | Not |
## Düzeltilen açıklar (önem sırasıyla)
## Sınama sonuçları (otomatik testler + canlı istekler)
## Canlıya almadan önce elle yapılacaklar
## Kalan riskler
```
