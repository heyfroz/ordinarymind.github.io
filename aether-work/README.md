# ÆTHER — GitHub Pages + Supabase PDF Library

Bu sürüm mevcut ÆTHER yazı arşivini ve tasarımını korur. PDF arşivi artık IndexedDB yerine **merkezi Supabase Storage + PostgreSQL** kullanır. Böylece ziyaretçiler aynı PDF listesini görür; yalnızca yetkili yönetici yükleme/silme yapabilir.

## Dosya yapısı

```text
aether/
├── index.html                 # Site ve PDF arşivi arayüzü
├── styles.css                 # ÆTHER tasarımı ve ek PDF/yönetici stilleri
├── README.md                  # Bu kurulum rehberi
├── js/
│   ├── data.js                # Yazılar ve mevcut kategoriler
│   ├── main.js                # Ana site davranışları
│   ├── pdf-library.js         # Supabase PDF arşivi, auth, yükleme ve okuma
│   └── supabase-config.js     # Supabase URL ve public/publishable key
└── supabase/
    └── setup.sql              # Tablolar, indeksler, RLS ve Storage politikaları
```

## 1. Supabase projesi oluştur

1. https://supabase.com adresinden hesap aç ve New project oluştur.
2. Proje hazır olunca **Project Settings → API** bölümüne git.
3. Project URL ve `anon` / publishable key değerlerini al.
4. `js/supabase-config.js` dosyasını açıp `SUPABASE_URL` ve `SUPABASE_ANON_KEY` alanlarına bunları yaz.
5. **service_role / secret key'i asla frontend'e koyma.** Bu dosyadaki publishable/anon key'in tarayıcıda görünmesi normaldir; güvenliği RLS politikaları sağlar.

## 2. Veritabanı ve Storage kur

1. Supabase Dashboard → SQL Editor → New query.
2. `supabase/setup.sql` dosyasının tamamını yapıştırıp çalıştır.
3. Dashboard → Authentication → Users bölümünde kendi yönetici kullanıcını oluştur. Güçlü bir parola kullan.
4. SQL Editor'da `setup.sql` dosyasının sonundaki admin INSERT yorumunu aç, `YOUR-ADMIN-EMAIL` yerine Authentication'ta oluşturduğun e-postayı yaz ve çalıştır:

```sql
insert into public.aether_admins (user_id)
select id from auth.users where email = 'admin@example.com'
on conflict do nothing;
```

5. Authentication → Settings bölümünde **Allow new users to sign up** seçeneğini kapat. Yönetici kullanıcılarını yalnızca Dashboard üzerinden sen oluştur.

SQL betiği `aether-pdfs` isimli public bucket oluşturur. Public olması yalnızca yayınlanmış PDF'lerin okunabilmesi içindir; yükleme, güncelleme ve silme işlemleri `aether_is_admin()` RLS kontrolüyle yöneticiye kısıtlanır.

## 3. GitHub Pages'e yayınla

1. Proje dosyalarını GitHub deposunun yayınlanan kök dizinine yükle. `index.html` kök dizinde olmalı; `js/` ve `supabase/` klasörleri de aynı seviyede olmalı.
2. Commit/push yap.
3. Repository → Settings → Pages bölümünde doğru branch ve root (`/`) seçili olsun.
4. `https://KULLANICI.github.io/REPO/` adresini aç. Dosyayı `file:///` ile açma; ES module ve CDN importları HTTP(S) üzerinden çalışmalıdır.

## 4. Kullanım

- Her ziyaretçi PDF arşivini görüntüleyebilir, kategoriye göre filtreleyebilir, başlık/açıklama ve PDF'den çıkarılan metin içinde arayabilir, PDF'yi okuyabilir ve indirebilir.
- Yönetici girişi düğmesiyle Auth kullanıcınla giriş yap.
- Giriş başarılı ve kullanıcı `aether_admins` tablosundaysa PDF yükleme alanı görünür.
- PDF'ler 50 MB ile sınırlıdır; bir seferde en fazla 10 dosya seçilebilir.
- Yönetici PDF metadata ve Storage dosyasını silebilir.
- PDF metin indeksleme PDF.js ile yapılır; ilk 80 sayfa ve en fazla 250.000 karakter alınır. Metin katmanı olmayan taranmış PDF'lerde içerik araması için OCR henüz yoktur; PDF yine görüntülenebilir.

## Güvenlik notları

- `SUPABASE_ANON_KEY` / publishable key frontend'de bulunur; bu bir gizli anahtar değildir.
- `service_role`, secret key, DB parolası veya JWT secret frontend'e eklenmemelidir.
- Yetki veritabanındaki `aether_admins` tablosuyla belirlenir; arayüzde buton gizlemek tek başına güvenlik sayılmaz.
- PDF bucket'ı public olduğu için dosya URL'sini bilen herkes ilgili PDF'yi okuyabilir. Bu, genel ziyaretçilere açık bir kütüphane için bilinçli tercihtir. Özel/ücretli belgeler için private bucket + signed URL mimarisi gerekir.
- Supabase ücretsiz plan limitleri ve dosya depolama/egress koşulları değişebilir; büyüyen arşivde kullanım ve yedekleme planını Dashboard'dan takip et.

## Yerel test

Proje kökünde Python varsa:

```bash
py -m http.server 8000
```

Sonra `http://localhost:8000` adresini aç. Supabase URL/key ve SQL kurulumu tamamlanmadan ortak PDF arşivi etkinleşmez.

## Bilinen sınırlar

- Bu paket frontend ve Supabase SQL kurulumunu sağlar; Supabase projesini senin adına oluşturamaz ve hesap bilgilerini kendiliğinden bilemez.
- Canlı entegrasyon, gerçek Supabase projesine ait URL/key girilip SQL çalıştırıldıktan sonra doğrulanabilir.
- PDF metin araması yükleme anında PDF.js ile çıkarılan metin üzerinden yapılır; OCR ve gelişmiş tam metin sıralaması bu sürümde yoktur.
