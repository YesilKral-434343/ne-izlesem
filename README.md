# NE İZLESEM? — Cloudflare Pages yayına alma

Bu sürüm Cloudflare Pages + Pages Functions için hazırlandı. Arayüz statik olarak dağıtılır; TMDB anahtarı sunucu tarafındaki Cloudflare ortam değişkeninde tutulur. Anahtar tarayıcıya gönderilmez.

## Neler eklendi?
- Menüde belirgin **Ne İzlesem?** rastgele seçim düğmesi: popüler filmler ve diziler arasından rastgele seçim yapıp detayını açar.
- Cloudflare Pages Functions ile güvenli TMDB API vekili.
- Otomatik `/robots.txt` ve `/sitemap.xml`.
- Arama motoru başlık/açıklama, Open Graph, favicon ve güvenlik başlıkları.
- Mobil uyumlu arayüz ve yerel izleme listesi.
- Ayrı animasyon alanında 5 aile dostu film: Coco, Ters Yüz (Inside Out), Oyuncak Hikâyesi (Toy Story), Kayıp Balık Nemo ve Zootropolis (Zootopia).

## Cloudflare'da ücretsiz yayınlama

### 1) GitHub'a yükle
1. https://github.com adresinde ücretsiz hesap aç veya giriş yap.
2. Yeni bir repository oluştur. Örneğin `ne-izlesem`.
3. Bu ZIP'i bilgisayarında çıkar.
4. İçindeki dosyaları GitHub repository'ye yükle. `.env` dosyası YÜKLEME; bu projede gerçek anahtar `.env` dosyasında tutulmuyor.
   - `functions` klasörünü de mutlaka yükle; API güvenliği ve sitemap/robots bunun içinde.

### 2) Cloudflare Pages'e bağla
1. https://dash.cloudflare.com adresine ücretsiz hesapla giriş yap.
2. Sol menüden **Workers & Pages** bölümüne gir.
3. **Create application** → **Pages** → **Connect to Git** seç.
4. GitHub hesabını bağla ve `ne-izlesem` deposunu seç.
5. Framework preset: **Vite**
6. Build command: `npm run build`
7. Build output directory: `dist`
8. Deploy düğmesine bas.
9. Cloudflare sana `proje-adin.pages.dev` biçiminde herkese açık bir adres verir. Proje adı müsait değilse farklı bir ad seç.

### 3) TMDB anahtarını güvenli ekle
1. Cloudflare Dashboard → Workers & Pages → projen → Settings → Variables and Secrets (arayüzde isim biraz değişebilir).
2. **Add variable** veya **Add secret** seç.
3. Variable name: `TMDB_READ_ACCESS_TOKEN`
4. Value: TMDB hesabındaki **API Read Access Token**.
5. Mümkünse **Secret / Encrypt** olarak kaydet.
6. Save et ve projeyi yeniden deploy et.

API anahtarını bana, GitHub'a, HTML/JS dosyalarına veya herkese açık bir yere yapıştırma. Sadece Cloudflare'daki Secret alanına ekle.

## Google'da bulunması için
1. Site yayına çıktıktan sonra kendi `https://...pages.dev` adresini kullan.
2. https://search.google.com/search-console/ adresine gir.
3. Siteyi **URL prefix** yöntemiyle ekle ve sahipliği doğrula.
4. Search Console → Sitemaps bölümüne `sitemap.xml` yazıp gönder.
5. URL Inspection bölümünden ana sayfanın adresini girip **Request indexing** seç.
6. Google'ın taraması günler veya haftalar sürebilir. Dizine eklenme ve arama sıralaması garanti edilemez. Faydalı, özgün içerik ve sitene verilen gerçek bağlantılar zamanla görünürlüğe katkı sağlar.

## Ücret konusu
- Cloudflare Pages'in ücretsiz planı statik dosyaları barındırabilir; Functions kullanımı ayrıca ücretsiz Workers kotasına tabidir ve limitleri vardır.
- TMDB'nin API şartları ve ücretsiz/ticari kullanım koşulları ayrıca geçerlidir.
- `proje-adin.pages.dev` ücretsizdir. `neizlesem.com` gibi özel alan adı almak için genellikle alan adı ücreti ödenir.
- Google'da listelenmek için reklam satın almak zorunda değilsin; ancak ücretsiz yayın, sınırsız trafik veya Google'da ilk sırayı garanti etmez.

## Yerelde çalıştırma (isteğe bağlı)
Node.js LTS kur. Terminalde proje klasöründe:
```bash
npm install
npm run dev
```
Not: Yerel Vite sunucusu Pages Functions'ı tek başına çalıştırmaz. API fonksiyonları için Cloudflare Pages yerel geliştirme ortamı (`wrangler pages dev`) veya Cloudflare üzerinde dağıtım gerekir.
