# ÆTHER — Bağımsız Düşünce Arşivi

Bu paket, orijinal ÆTHER tasarımını ve mevcut dört makalesini korur. PDF kütüphanesi eklenmiş ve kod HTML, CSS ve JavaScript dosyalarına ayrılmıştır.

## Dosya yapısı

- `index.html` — Sayfa iskeleti ve erişilebilir arayüz bileşenleri.
- `styles.css` — Tüm tasarım ve responsive stiller.
- `js/data.js` — Mevcut yazılar ve ortak kategori listesi.
- `js/main.js` — Ana sayfa, yazı arşivi, filtreler ve gezinme davranışı.
- `js/pdf-library.js` — PDF içe aktarma, kategori, IndexedDB saklama, arama, görüntüleme ve yedekleme.

## GitHub Pages'e yükleme

1. ZIP'i aç.
2. İçindeki `index.html`, `styles.css` ve `js/` klasörünü GitHub deposunun yayınlanan kök dizinine koy.
3. Mevcut `index.html` dosyanı yedekledikten sonra bununla değiştir.
4. GitHub deposunda **Settings → Pages** bölümünden doğru branch ve klasörün yayınlandığını kontrol et.
5. Siteyi HTTPS üzerinden aç. Projede derleme veya sunucu tarafı kod gerekmez.

## PDF arşivinin çalışma şekli

- PDF dosyaları tarayıcının IndexedDB alanında saklanır; siteye veya GitHub deposuna yüklenmez.
- Kategoriler yazı arşivindeki `CATEGORIES` listesinden gelir: Felsefe, Metafizik, Bilinç, Kuram. Kategori listesini `js/data.js` içinden değiştirirsen PDF kategorileri de aynı listeden güncellenir.
- PDF.js, ilk PDF içe aktarma sırasında jsDelivr üzerinden tembel yüklenir. Kullanılan sürüm `pdfjs-dist@6.5.438` olarak sabitlenmiştir.
- Başlık ve metin çıkarımı tarayıcı içinde yapılır. Arama dizini performans için belgenin ilk 120 sayfası ve en fazla 400.000 karakteriyle sınırlandırılmıştır. Taranmış/görüntü tabanlı PDF'lerde OCR yapılmaz; dosya yine de saklanır ve görüntülenebilir.
- Tek PDF için boyut sınırı 50 MB, tek seferde seçim sınırı 10 dosyadır. Gerçek depolama kapasitesi tarayıcı ve cihaza göre değişir.
- **Yedeği indir** tüm PDF dosyalarını ve metaverilerini tek JSON dosyasında dışa aktarır. **Yedek yükle** bu dosyayı geri alır. Yedek dosyalarını güvenli yerde tut.
- Tarayıcı verisini temizlemek PDF arşivini silebilir. Başka cihazda veya tarayıcıda otomatik eşitleme yoktur; bunun için yedek alıp diğer cihazda geri yükle.

## Yazı / kategori ekleme

Yeni yazıları `js/data.js` içindeki `ARTICLES` dizisine ekle. Kategorileri değiştirmek için aynı dosyadaki `CATEGORIES` sabitini düzenle. PDF arşivinin filtreleri ve belge başına kategori seçimi bu listeyle otomatik eşleşir.

## Geliştirici notları

Bu sürüm statik GitHub Pages ile uyumludur. PDF.js resmi Mozilla projesinin tarayıcı PDF ayrıştırıcısıdır. CDN kullanımı, PDF.js kodunun ilk ihtiyaçta indirilmesini sağlar; PDF belgelerinin içeriği üçüncü taraf bir sunucuya gönderilmez. İnternet bağlantısı yoksa önceden kaydedilmiş PDF'ler açılabilir, ancak PDF.js ile yeni metin indeksleme yapılamaz.
