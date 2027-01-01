# Cep Diyet Rehberim

Telefon için tasarlanmış, tamamen statik ve çevrimdışı çalışan kişisel diyet, tarif ve alışveriş rehberi. Harici CDN, font veya API kullanmaz; tüm CSS ve JS dosyaları deponun içindedir.

**Canlı site:** <https://teknoist.github.io/diyet-rehberim/>

## Bölümler

- **Bugün:** İki farklı akşam senaryosuna göre saat saat günlük plan ve tiklenebilir adımlar.
- **Su & İçecek:** Su sayacı (3.5 L taban / 3.8–4.0 L ideal) ve tansiyon dostu içecek kuralları.
- **Tarifler:** Kahvaltı, meal-prep ana yemekler ve 5 dakikalık ara öğün tarifleri; kategori filtreleri.
- **Alışveriş:** Migros, Şok, BİM, A101, Tarım Kredi, Amazon ve manav listeleri; market filtreleri ve tik takibi.
- **Tansiyon:** Yürüyüş öncesi güvenlik kuralı, adım planı ve tuz sınırı kuralları.

Tikler, su sayacı, seçili sekme ve filtreler tarayıcıda `localStorage` (`cep_diyet_v1`) ile saklanır; sunucuya hiçbir veri gönderilmez.

## Dosya yapısı

| Dosya | Görev |
| :--- | :--- |
| `data.js` | **Tüm içerik:** tarifler, günlük plan adımları, alışveriş ürünleri ve filtre tanımları. |
| `app.js` | Durum yönetimi, kayıt (localStorage), render ve olay dinleyicileri. |
| `index.html` | Sayfa iskeleti ve sabit metinler (üst özet, içecek kuralları, tansiyon sekmesi). |
| `src/input.css` | Tailwind direktifleri, tema renk değişkenleri (`:root`) ve özel stiller. |
| `styles.css` | `src/input.css` + Tailwind'den üretilen derlenmiş CSS. **Otomatik üretilir, elle düzenlenmez.** |
| `tailwind.config.js` | Tailwind'in tarayacağı dosyalar (`index.html`, `app.js`, `data.js`). |
| `package.json` / `package-lock.json` | CSS derleme bağımlılığı (`tailwindcss`) ve komutlar. |
| `.nojekyll` | GitHub Pages'in dosyaları olduğu gibi sunması için. |

## İçerik güncelleme rehberi

### Tarif ekleme / değiştirme

`data.js` içindeki `DIET_DATA.recipes` dizisini düzenleyin:

```js
{
  id: 'tarif-h-yeni-yemek',      // kalıcı, tekil, ASCII ve tireli
  cat: 'ana',                     // recipeCategories içindeki bir id
  packable: true,                 // isteğe bağlı: 🍱 Paketlenebilir rozeti + filtre
  title: 'Tarif H: Yeni Yemek',
  meta: '4 Kap • Kap başı ~580 kcal | 45 g P • Dolap: 4 gün',
  ing: 'Malzemeler...',
  steps: 'Yapılış...'
}
```

- `cat` değerleri: `kahvalti`, `ana`, `acil` (filtreler `recipeCategories` içinde tanımlıdır).
- Yeni bir kategori gerekirse `recipeCategories` dizisine `{ id, label }` ekleyin; filtre butonu otomatik oluşur. Tariflerde `cat` olarak bu yeni id'yi kullanın.
- `packable: true` olan tarifler "🍱 Paketlenebilir" filtresinde görünür ve kartta rozet alır. Kahvaltı ve öğle paketleri için kullanın; akşam yemeklerinde genellikle gerekmez.
- `meta` metninde porsiyon, kalori, protein ve saklama bilgisini tutarlı biçimde yazın.

### Günlük plan adımları

`DIET_DATA.scenarios` altındaki `"1"` (Akşam İşte) ve `"2"` (Akşam Evde) dizilerini düzenleyin. Her adım:

```js
{ id: 's1', time: '08:00 Evde (veya 09:15 İşte)', title: 'Kahvaltı (~460 kcal)', desc: 'Kısa açıklama.' }
```

- `id` senaryo içinde tekil olmalı; tarayıcı kaydı `senaryoId:adimId` biçimindedir (ör. `1:s1`).
- Adım eklemek/silmek serbesttir; mevcut `id`'leri anlamı aynı kalmak şartıyla korumak kullanıcı tiklerinin kaybolmasını önler.
- Yeni bir senaryo eklemek için `scenarios` altına yeni bir anahtar ve `index.html` içindeki senaryo butonlarına aynı `data-scenario` değerine sahip yeni bir buton ekleyin.

### Alışveriş listesi

`DIET_DATA.shopItems` dizisindeki her ürün:

```js
{ id: 'm8', store: 'migros', name: 'Ürün adı', info: 'Migros • 00,00 TL' }
```

- `store`, `shopFilters` içindeki bir id olmalıdır (`migros`, `sok`, `amazon`, `manav`).
- `id` değerleri kullanıcı tiklerinin anahtarıdır; mevcut id'leri değiştirmeyin. Ürünü kaldırırsanız eski tik otomatik olarak yok sayılır.
- Yeni market eklemek için `shopFilters` dizisine `{ id, label }` ekleyin; filtre butonu otomatik oluşur. Ürünlerin `store` alanında yeni id'yi kullanın.

### Sabit metinler

Üst özet kartı, su sayacı başlığı, içecek kuralları ve tansiyon sekmesindeki metinler `index.html` içindedir. Renkler ve tema `src/input.css` içindeki `:root` değişkenlerindedir.

## AI / bakım kuralları

İçerik veya plan güncellemesi yapacak yapay zekâ asistanları için:

1. **Önce `data.js` dosyasını okuyun.** Tarif, plan ve alışveriş değişikliklerini yalnızca burada yapın; gerekmedikçe `index.html` ve `app.js` yapısını değiştirmeyin.
2. **Mevcut `id` değerlerini değiştirmeyin.** Kullanıcının tarayıcısındaki tikler ve testler bu id'lere bağlıdır.
3. **Sağlık kurallarını koruyun:**
   - Yulaf yok; hindi füme/şarküteri yok; form çayı ve meyan kökü yok.
   - Yemekler tuzsuz / çok az tuzlu; günlük tuz hedefi 5 g'ın altında.
   - Günlük hedefler: 2.100–2.300 kcal, 155–170 g protein, en az 3.5 L su (ideal 3.8–4.0 L).
   - Tansiyon 160/100 mmHg üzerindeyse veya baş ağrısı/baş dönmesi varsa yürüyüş önerilmez.
   - Tıbbi uyarıları ve doktora danışma tavsiyelerini kaldırmayın.
4. **Tutarlılık kontrolü yapın:** Bir tarifin kalori/protein/porsiyon değerleri ile günlük plan toplamları ve üst özet kartındaki hedefler birbiriyle çelişmemelidir. Yeni tarif eklerken `meta` alanını ve plan adımlarındaki referansları güncelleyin.
5. **Güvenli metin:** `data.js` alanları `app.js` tarafından HTML-escape edilerek basılır; düz metin yazın, HTML etiketi koymayın.
6. **CSS sınıfı eklediyseniz** (`index.html` veya `app.js` içinde yeni bir Tailwind sınıfı), `npm install` sonrası `npm run build:css` çalıştırıp `styles.css` dosyasını da commit'leyin. Yalnızca `data.js` metni değiştiyse CSS derlemesi gerekmez.
7. **Bitirme kontrolü:** Sayfayı tarayıcıda açın; konsolda hata olmamalı, sekmeler/filtreler/su sayacı/tikler çalışmalı ve Türkçe karakterler (ğ, ü, ş, ı, ö, ç, İ) düzgün görünmelidir. Dosyalar UTF-8 kodlanmalıdır.

## Geliştirme

Node.js ve npm kurulu bir ortamda:

```bash
npm install          # Tailwind'i kurar
npm run build:css    # src/input.css + Tailwind -> styles.css
npm run watch:css    # geliştirirken CSS'i izler
```

- Tarayıcıda yerel önizleme için `index.html` dosyasını doğrudan açabilirsiniz; sayfa `file://` üzerinden de çalışır.
- `styles.css` üretilmiş bir dosyadır; değişiklikleri `src/input.css` içinde yapın.
- Tailwind'in sınıfları görebilmesi için sınıf adları `index.html` veya `app.js` içinde **tam ve düz metin** olarak yazılmalıdır (ör. `'opacity-' + değer` gibi birleştirme yapılmamalıdır).

## Yayınlama (GitHub Pages)

Site `main` dalının kök dizininden yayınlanır. Değişiklikleri `main` dalına push etmek yeterlidir; GitHub Pages derleme adımı olmadan `index.html` dosyasını doğrudan sunar. Derlenmiş `styles.css` depoda hazır tutulduğu için Pages'te ayrıca build gerekmez.
