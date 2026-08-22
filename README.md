# Fzt. Hasan Hüseyin Ördek — Fizik Tedavi ve Klinik Pilates

Üç sayfalık tanıtım sitesi. Düz HTML + CSS + JavaScript; derleme adımı yok,
dosyaları GitHub'a atmak yayınlamak için yeterli.

**Tasarım:** koyu zemin, büyük tipografi, kaydırmaya bağlı hareket. Kütüphane
kullanılmıyor; tüm animasyonlar `transform` üzerinden ve tek bir `requestAnimationFrame`
döngüsünde çalışıyor.

| Hareket | Nerede | Nasıl |
|---|---|---|
| Kahraman görselin açılışta yakınlaşması | `index.html` üst bölüm | CSS `@keyframes` |
| Başlığın satır satır aşağıdan gelmesi | `index.html` `h1` | CSS `@keyframes` + `overflow:hidden` |
| Kaydırdıkça kelimelerin koyulaşması | Manifesto bölümü | `main.js` → manifestoGuncelle |
| Görselin kabından yavaş kayması | Klinik pilates geniş görseli | `main.js` → paralaksGuncelle |
| Bölümlerin belirerek yerleşmesi | `.bel` sınıflı her öğe | IntersectionObserver |
| Üst barın gizlenip görünmesi, koyu bölümde beyaza dönmesi | Tüm sayfalar | `main.js` → barGuncelle |
| Yatay kaydırmalı raylar (hizmetler, galeri) | `index.html` | `scroll-snap` + sürükleme |

`prefers-reduced-motion` açıksa hareketlerin tamamı devre dışı kalıyor.

## Klasör yapısı

```
index.html                    Ana sayfa (hakkında, hizmetler, klinik pilates, galeri)
sss/index.html                Sık sorulan sorular (`/sss/`)
iletisim/index.html           İletişim, adres, harita (`/iletisim/`)
gizlilik-kvkk/index.html      Gizlilik Politikası
kullanim-kosullari/index.html Kullanım Koşulları
cerez-politikasi/index.html   Çerez Politikası
css/style.css                 Ortak tasarım
js/main.js                    Menü, galeri, animasyonlar ve çerez tercihleri
img/                Web için optimize edilmiş görseller (WebP)
Resimler/           Orijinal WhatsApp fotoğrafları (yedek)
robots.txt          Arama motoru yönergesi
sitemap.xml         Temiz adresleri içeren site haritası
.nojekyll           GitHub Pages'in dosyalara karışmasını engeller
```

### Sayfalar nasıl bağlı?

Ortak parçalar (üst menü, footer, mobil alt bar) her sayfada **ayrı ayrı** duruyor —
derleme adımı olmadığı için şablon sistemi yok. Menüde bir değişiklik yaparsan
**tüm sayfalarda** yapman gerekir.

Ana sayfadaki menü linkleri `#hakkinda` gibi çıpalar; alt sayfalarda aynı bağlantılar
`/#hakkinda` şeklindedir. Sayfalar klasör tabanlı temiz adreslerle açılır; URL'de
`.html` görünmez.

## Yerelde çalıştırma

Klasörde bir terminal açıp:

```bash
python -m http.server 5500
```

Sonra tarayıcıdan `http://localhost:5500` adresine gir.

> `index.html` dosyasına çift tıklayarak da açılır, ama harita ve bazı özellikler
> düzgün çalışmayabilir; sunucu ile açmak daha doğru.

## GitHub Pages'e yayınlama

1. GitHub'da yeni bir repo aç — adı Türkçe karakter içermesin
   (örn. `hasanhuseyinordek-fizyoterapi`).
2. Bu klasörde:

```bash
git init && git add . && git commit -m "Site ilk sürüm"
```

3. Repoyu bağla ve gönder:

```bash
git remote add origin https://github.com/KULLANICI-ADIN/REPO-ADI.git
```

```bash
git branch -M main && git push -u origin main
```

4. GitHub'da **Settings → Pages → Source: Deploy from a branch → main / (root)** seç.
5. Birkaç dakika içinde site `https://KULLANICI-ADIN.github.io/REPO-ADI/` adresinde açılır.

### Güncelleme

Dosyayı değiştir, sonra:

```bash
git add . && git commit -m "Güncelleme" && git push
```

Site 1-2 dakika içinde kendini yeniler.

### Domain bağlama

Domain aldıktan sonra: **Settings → Pages → Custom domain** kısmına domaini yaz.
GitHub klasöre bir `CNAME` dosyası ekler. Ardından domain sağlayıcının DNS panelinde:

| Tip | İsim | Değer |
|-----|------|-------|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | KULLANICI-ADIN.github.io |

DNS yayılınca Pages ayarlarından **Enforce HTTPS** kutusunu işaretle.

Domain bağlandıktan sonra **üç HTML dosyasındaki** `canonical` ve `og:image`
etiketlerini, ayrıca `sitemap.xml` ve `robots.txt` dosyalarındaki adresi
gerçek domainle güncelle.

---

## ⚠️ Yayına almadan önce tamamlanacaklar

Üç HTML dosyasında da `TODO` yazan yerler var, hepsi bu listede.
Hepsini birden görmek için: `grep -n TODO *.html`

| # | Konu | Nerede |
|---|------|--------|
| 1 | **Hasan Hüseyin Bey'in portre fotoğrafı** — şu an yerinde geçici olarak tedavi odası fotoğrafı duruyor | `index.html` → Hakkında |
| 2 | **Gerçek özgeçmiş** — üniversite, mezuniyet yılı, deneyim, sertifikalar | `index.html` → Hakkında |
| 3 | **Çalışma saatleri** — şu an "Pzt–Cmt 09:00–19:00" varsayımı yazılı | `iletisim/index.html` + yapısal veri |
| 4 | **İl/ilçe teyidi** — Antakya/Hatay olarak yazıldı | `iletisim/index.html`, footer, yapısal veri |
| 5 | **Seans süresi ve seans sayısı** bilgileri | `sss/index.html` |
| 5b | **Otopark** ve **ödeme / SGK** cevapları — varsayımla yazıldı, teyit şart | `sss/index.html` |
| 6 | **Google Haritalar işletme kaydı** — varsa gömülü haritanın adresini gerçek kayıtla değiştir | `iletisim/index.html` içindeki `iframe` |
| 7 | **Instagram / sosyal medya** hesabı varsa footer'a eklenecek | footer |
| 8 | **Adres etiketleri** — `canonical`, `og:image`, `sitemap.xml` ve `robots.txt` içindeki `ORNEK-DOMAIN.com` yerine gerçek adres yazılacak. Yanlış adres SEO'ya zarar verdiği için şimdilik devre dışı bırakıldı. | `index.html` `<head>`, `sitemap.xml`, `robots.txt` |

## Görselleri yeniden üretmek

`Resimler/` klasörüne yeni fotoğraf eklenirse, Pillow ile küçültüp WebP'ye çevir:

```bash
python -c "from PIL import Image, ImageOps; im=ImageOps.exif_transpose(Image.open('Resimler/yeni.jpeg')).convert('RGB'); im.thumbnail((1400,1400)); im.save('img/yeni.webp','WEBP',quality=80,method=6)"
```

Galeri görselleri için ayrıca `760px`'lik bir `-sm.webp` sürümü üretilmeli.

## Telefon ve WhatsApp bağlantılarının davranışı

- **WhatsApp linkleri** (`wa.me`) her zaman yeni sekmede açılır (`target="_blank"`).
- **Telefon linkleri** (`tel:`) cihaza göre davranır: dokunmatik cihazlarda
  tıklanabilir ve arama ekranını açar; masaüstünde `js/main.js` bağlantıyı
  kaldırır, numara sadece metin olarak kalır. Sebep: masaüstünde `tel:` protokolünü
  karşılayacak uygulama çoğu zaman yok, tıklayınca hiçbir şey olmuyordu.
- Eylem adı taşıyan iki buton (`iletisim/index.html` içindeki **Hemen Ara** ve
  **Konumu Sor**) masaüstünde numarayı gösterir. Bunu `data-tel-metin` özniteliği
  sağlıyor; başka bir butona da aynı davranış isteniyorsa o özniteliği eklemek yeterli.
- Ayrım ekran genişliğine değil `(hover: none), (pointer: coarse)` medya sorgusuna
  bakar; yani tarayıcıyı küçültmek bağlantıyı geri getirmez, gerçek dokunmatik cihaz gerekir.

## Paralaks nasıl ayarlanır

Bir görselin kaydırmayla kayması için kabına `data-paralaks="8"` yazılır — bu değer
**kabın yüksekliğinin yüzdesi** demektir, piksel değil. Görselin `scale()` değeriyle
kazandığı taşma payı bu yüzdeden büyük olmak zorunda, yoksa kaydırınca kenarda boşluk
görünür:

| Öğe | Paralaks | Görsel ölçeği | Taşma payı |
|---|---|---|---|
| `.genis-gorsel` | %10 | `scale(1.24)` | %12 |

Hakkında bölümündeki görselde paralaks **yok** — sabit duruyor, sayfayla birlikte akıyor.

Yüzde kullanmak şart: sabit piksel değeri, kabın yüksekliği ekrana göre değiştiği için
dar ekranlarda boşluk açıyordu.

## Renk paleti

Kartvizitteki lacivert/mavi ailesi. Koyu bölümler siyah değil lacivert.

| Değişken | Değer | Nerede |
|---|---|---|
| `--siyah` | `#0A2247` | En koyu lacivert; kahraman bölüm, alt bilgi |
| `--koyu` | `#0F2E5F` | Koyu bölümlerin gradyan başlangıcı |
| `--kagit` | `#EAF4FB` | Buz mavisi bölüm zemini: Hakkında, kapanış, konum |
| `--kagit-cizgi` | `rgba(15,46,95,.18)` | Buz mavisi bölümlerin üst sınırı |
| `--mavi` | `#146BA3` | Butonlar, bağlantılar, küçük yazı |
| `--mavi-parlak` | `#1B84C7` | Kartvizitin mavisi; dekoratif, büyük öğeler |
| `--mavi-acik` | `#5EB6E8` | Koyu zemin üstündeki vurgular |

`--mavi` neden kartvizitin tonundan koyu: `#1B84C7` beyaz zeminde küçük yazıda 4.06,
buz zeminde 3.64 kontrast veriyordu — WCAG AA eşiği 4.5. `#146BA3` ile bu değerler
5.74 ve 5.14'e çıktı. Kartvizitin tonu `--mavi-parlak` olarak duruyor.

### Bölüm sırası ve zemin renkleri

Komşu iki bölüm asla aynı zeminde olmamalı; kapanış bölümü ile alt bilgi
başlangıçta ikisi de lacivertti ve birbirine karışıyordu.

| Bölüm | Zemin |
|---|---|
| Kahraman | lacivert `#0A2247` |
| Manifesto | beyaz |
| Hakkında | buz mavisi `#EAF4FB` |
| Hizmetler | beyaz |
| Klinik Pilates | lacivert gradyan |
| Kliniğimiz | beyaz |
| **Kapanış** | **buz mavisi `#EAF4FB`** + üstte 1px çizgi |
| Alt bilgi | lacivert `#0A2247` + üstte 3px çizgi |

## Yatay raylar (hizmetler, galeri)

`grid-auto-flow: column` + `scroll-snap`. Sütun genişliği için **yüzde ile birlikte
`minmax(0, ...)` kullanılmamalı**: alt sınır 0 olunca tarayıcı sütunları çökertiyor
ve kartlar 62px'e düşüyor. Ya gerçek bir alt sınır (`minmax(330px, 33%)`) ya da
doğrudan `vw` verilmeli.

| Kırılım | Hizmet kartı | Galeri karesi |
|---|---|---|
| 1081px ve üstü | `minmax(330px, 33%)` | `minmax(260px, 26%)` |
| 761–1080px | `minmax(300px, 54%)` | `minmax(240px, 38%)` |
| 421–760px | `82vw` | `64vw` |
| 420px ve altı | `86vw` | `70vw` |

Rayın dikey `padding`'i de şart: `overflow-x:auto`, `overflow-y`'yi de `auto`
yaptığı için hover'da 6px kalkan kart üstten kırpılıyordu. İçeriden pay verilip
dışarıdan negatif `margin` ile geri alınıyor.

## Notlar

- Sağlık hizmeti tanıtımında sonuç vaat eden ifadeler ("kesin çözüm", "garantili
  tedavi") ve hasta öncesi/sonrası fotoğrafları mevzuata takılabilir. Metinler
  bilgilendirici tonda yazıldı, bu şekilde korunması önerilir.
- Telefon numarası üç sayfada da birden fazla yerde geçiyor (menü butonu, hero,
  iletişim kartları, mobil alt bar, footer). Değişirse üç dosyada birden
  `905394882176` ve `0539 488 21 76` araması yapman gerekir.
