# MatFit Site Gym — Devam Notları

Son güncelleme: 9 Aralık 2026
Bu dosya, bir sonraki çalışmada nereden devam edeceğimizi hatırlamak için.

## Proje nerede?

- **Klasör:** `Masaüstü\matfitsitegym`. Tek spor sitesi bu. Eski `bütproje` ve yedekleri silindi.
- **GitHub:** https://github.com/zekeriyacindemir/MATFIT-Fullstack (herkese açık, `main` dalı). Son kayıt: `b3a6919`.
- **Canlı site (sadece ön yüz):** https://matfitt.vercel.app (Vercel projesi `matfitt`, hesap `zekeriyacindemir`). GitHub'a her yüklemede kendiliğinden güncellenir.

## Nasıl çalıştırılır?

```bash
cd Masaüstü/matfitsitegym
docker compose up -d          # backend + mongo + redis + rabbitmq
cd frontend
npm run dev                   # http://localhost:3000
```

- Backend kodu değişirse: `docker compose up -d --build backend`
- Durdurmak için: ön yüz terminalinde Ctrl+C, sonra `docker compose stop`
- Bilgisayarın belleği az. Ön yüz sunucusu arada kendiliğinden kapanabilir.

## Kullandığımız teknolojiler

| Parça | Teknoloji | Nerede |
|---|---|---|
| Ön yüz | React 19, TypeScript, Vite, MUI, Motion, Lenis | `frontend/` (yerelde :3000, canlıda Vercel) |
| Backend | Node.js 24, Express, Mongoose 9, JWT | Docker `matfitsitegym-backend` (:5000) |
| Veritabanı | MongoDB 6 | Docker `matfitsitegym-mongo` (bu bilgisayardan: `localhost:27018`) |
| Giriş sayacı | Redis 7 | Docker `matfitsitegym-redis` |
| Kayıt kuyruğu | RabbitMQ 3 | Docker `matfitsitegym-rabbitmq` (panel :15672) |
| Otomatik kontrol | GitHub Actions | `.github/workflows/ci-cd.yml` |

## Neler yaptık? (8–9 Aralık 2026)

**Arayüz:** unitedofweb.com tarzında, siyah-beyaz, modern bir tasarıma geçildi.
- Açılış ekranı ve sayfa geçiş perdesi
- Yüzen beyaz menü ve fareye tepki veren noktalı arka plan
- SSS bölümü
- Bütün sayfalar yeni tasarıma uyumlu

**Eklenenler:**
- Ana sayfada kullanıcının kendi yapay zekâ videoları (hero1, hero2). Sırayla oynuyor, mobilde kırpılmadan gösteriliyor.
- **Hakkında** sayfası (menüde ve alt bilgide bağlantısı var). Rakamlar veritabanından canlı geliyor.
- **Yönetim paneli** (`/admin`, sadece yöneticiler): üyelere bakiye yükleme ve mağazaya ürün ekleme.
- Antrenörler sayfası: yüksek çözünürlüklü fotoğraflar (`frontend/public/trainers/`) ve tek satırlık branş seçimi.
- Halter şeklinde imleç (logodaki halter ve kırmızı nokta).
- Mağazaya 10 yeni ürün (toplam 12).

**Backend düzeltmeleri:**
- Yetki kontrolleri eklendi (yönetici işlemleri, sahiplik kontrolü).
- Bakiye ve stok işlemleri artık güvenli (atomik), hata olursa geri alınıyor.
- Giriş denemesi sınırı gerçekten çalışır hâle getirildi.
- Dosya yükleme sadece resim türlerini ve en fazla 2 MB'ı kabul ediyor.
- Arama kutusu kötü niyetli girdiye karşı korumalı.
- Yeni uçlar: `/api/membership/my`, `/api/reservations/my`, `/api/health`.

**Taşıma ve yayın:**
- Proje `matfitsitegym` adıyla yeni klasöre taşındı. Docker adları güncellendi, veritabanı aktarıldı.
- `.env` (gizli anahtar) GitHub'a hiç gitmedi.
- GitHub'a yüklendi; otomatik kontrol (CI) başarılı.
- Vercel'in derleme hatası düzeltildi (`frontend/vercel.json`, `@types/node`). Canlı sitede yeni tasarım yayında.
- Eski kopyalar silindi: `bütproje` ve yedek klasörü, eski Docker konteynerleri, veritabanı alanları ve imajları.

- **README yenilendi (9 Aralık, `b3a6919`):** tanıtım, ekran görüntüleri (`docs/screenshots/`), mimari şema, güvenlik ve kurulum. Ekran görüntüsü sadece herkese açık sayfalardan alındı.

- **Tanıtım modu (9 Aralık):** Backend'e ulaşılamayınca (canlı site) ön yüz `frontend/src/lib/demo.ts` içindeki örnek verileri gösteriyor (8 antrenör, 3 paket, 12 ürün). Giriş, kayıt ve satın alma "tanıtım sürümü" mesajı veriyor. Sol altta "Tanıtım sürümü" etiketi var. Mantık `frontend/src/lib/api.ts` içinde. Backend yüklenince kendiliğinden gerçek verilere geçer. Not: Panelden eklenen ürünler tanıtım sürümünde görünmez; görünmesi için `demo.ts` güncellenmeli.
- **Karar (9 Aralık):** Site şimdilik kullanılmayacak, vitrin olarak duracak. Backend'i internete taşımak, kullanıma açılırken yapılacak.

## Yapılacaklar (sırayla)

1. ~~Güvenlik açıklarını kapatmak~~ **Yapıldı (9 Aralık):** `npm audit fix` + Mongoose 8 → 9 (MongoDB sürücüsü 7.9). `new: true` ayarları `returnDocument: "after"` yapıldı. Backend açıkları: 0. Giriş, kayıt, bakiye, satın alma, üyelik, puanlama, arama ve profil denendi, çalışıyor. GitHub'a yüklendi (`34e894c`), CI başarılı.
2. **Backend'i internete taşımak (site kullanıma açılırken):** Canlı sitede şu an antrenörler, paketler, ürünler, giriş ve kayıt çalışmıyor, çünkü backend sadece bu bilgisayarda. Ücretsiz seçenekler:
   - Render (backend)
   - MongoDB Atlas (veritabanı)
   - Upstash (Redis)
   - CloudAMQP (RabbitMQ)

   Kullanıcının bu servislerde hesap açması gerekiyor. Sonra Vercel'deki ön yüz `/api` isteklerini bu backend'e yönlendirmeli.
3. **Canlıya çıkmadan önce güvenlik ayarları:**
   - Güçlü bir `JWT_SECRET` belirlemek.
   - RabbitMQ şifresini değiştirmek (`admin/admin123`, açık depoda yazılı).
   - MongoDB'ye şifre koymak.
   - `CLIENT_ORIGIN`'e canlı site adresini eklemek.
4. ~~E-postayı gizlemek~~ **Karar (9 Aralık):** Kayıtlarda Gmail adresinin görünmesi sorun değil, gizlenmeyecek. Git ayarı olduğu gibi kalıyor.
5. ~~Docker portlarını kısıtlamak~~ **Yapıldı (9 Aralık):** Bütün portlar `127.0.0.1:` ile sadece bu bilgisayara açık, Wi-Fi'dan erişilemediği denendi. Docker'daki MongoDB bu bilgisayarda **27018** portunda, çünkü 27017'yi Windows'taki ayrı MongoDB servisi kullanıyor. Compass ile sitenin veritabanına bakmak için: `mongodb://localhost:27018`.
6. **Vercel temizliği:** Eski kopyalar `matfitfrontendd`, `matfits` ve `frontend` panelden silinebilir.
7. **Test kullanıcısı:** `test231166` yerel veritabanında duruyor, silinebilir.
8. **İsteğe bağlı:**
   - GitHub deposunu `matfitsitegym` olarak yeniden adlandırmak.
   - ~~Node 20 → güncel sürüm~~ **Yapıldı (9 Aralık):** `Dockerfile` ve GitHub Actions Node 24'te (desteği Nisan 2028'e kadar). Actions araçları da güncellendi (checkout v7, setup-node v7, setup-buildx v4).
   - Ürün düzenleme ve silme ekranı eklemek (şu an sadece ekleme var).

## Güvenlik durumu

Kapsamlı bir güvenlik testi (sızma testi) yapılmadı. Yapılanlar:
- Kod incelenirken bulunan açıklar düzeltildi (yukarıdaki backend düzeltmeleri).
- `.env`'nin GitHub'da olmadığı doğrulandı.
- `npm audit` çalıştırıldı:
  - Ön yüz: 0 açık
  - Backend: 0 açık (9 Aralık'ta kapatıldı)

Sonuç: Yerelde kullanım için sorun yok. İnternete açmadan önce 3. madde mutlaka yapılmalı.
