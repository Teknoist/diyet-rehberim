# AGENTS.md

Bu depo için yapay zekâ asistanlarına yönelik kısa notlar. Ayrıntılar `README.md` içindedir.

## Kaynaklar

- İçerik (tarifler, günlük planlar, alışveriş listesi, filtreler): `data.js` → `DIET_DATA`.
- Davranış ve render: `app.js`.
- Sabit sayfa metinleri ve iskelet: `index.html`.
- Tema ve özel CSS: `src/input.css`. `styles.css` otomatik üretilir; elle düzenleme.

## Kurallar

- Tarif/plan/alışveriş değişikliklerini yalnızca `data.js` üzerinde yap; mevcut `id` değerlerini değiştirme (localStorage kayıtları bu id'lere bağlı).
- Kategori/market eklemek için `recipeCategories` / `shopFilters` dizilerine `{ id, label }` ekle; butonlar otomatik oluşur.
- Yeni Tailwind sınıfı eklenirse `npm run build:css` çalıştır ve `styles.css` dosyasını güncelle (sınıf adları `index.html`/`app.js` içinde tam metin olmalı).
- Veriler HTML-escape edilerek basılır; `data.js` alanlarına düz metin yaz, HTML etiketi koyma.
- Tüm dosyalar UTF-8 olmalı; Türkçe karakterleri kontrol et.

## Korunacak sağlık kuralları

- Yulaf yok; hindi füme/şarküteri yok; form çayı ve meyan kökü yok.
- Yemekler tuzsuz / çok az tuzlu; günlük tuz < 5 g.
- Günlük hedefler: 2.100–2.300 kcal, 155–170 g protein, en az 3.5 L su (ideal 3.8–4.0 L).
- Tansiyon 160/100 mmHg üzerindeyse veya baş ağrısı/baş dönmesi varsa yürüyüş yok.
- Tıbbi uyarıları ve doktora danışma tavsiyelerini kaldırma.

## Değişiklik sonrası kontrol

- `data.js` geçerli JavaScript olmalı (sayfa konsolda hatsız açılmalı).
- Tarif kalori/protein/porsiyon değerleri günlük plan ve üst özetle tutarlı olmalı.
- Sekmeler, filtreler, su sayacı, günlük plan tikleri ve alışveriş tikleri çalışmalı.
- Türkçe karakterler (ğ, ü, ş, ı, ö, ç, İ) bozulmamış olmalı.
