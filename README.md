<div align="center">

# MatFit

**Antrenörü, üyeliği ve alışverişi tek yerde toplayan modern bir spor salonu uygulaması**

[![CI/CD](https://github.com/zekeriyacindemir/MATFIT-Fullstack/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/zekeriyacindemir/MATFIT-Fullstack/actions/workflows/ci-cd.yml)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

[Canlı arayüz](https://matfitt.vercel.app) · [Özellikler](#özellikler) · [Mimari](#mimari) · [Kurulum](#kurulum)

![MatFit ana sayfa](docs/screenshots/anasayfa.jpg)

</div>

## Proje hakkında

Bir spor salonuna gelen herkes aynı üç soruyu soruyor: *Kiminle çalışacağım, ne kadar ödeyeceğim ve ilerlediğimi nasıl göreceğim?* MatFit bu soruların cevabını tek bir hesapta topluyor.

Üye, antrenörünü branşına göre seçip randevu alıyor, paketini bakiyesiyle satın alıyor ve kalan günlerini panelinden takip ediyor. Salon yöneticisi ise üyelere bakiye yüklüyor ve mağazaya ürün ekliyor.

Bu projede bir web uygulamasının bütün katmanlarını kendim kurdum:
- REST API ve veritabanı tasarımı
- Önbellek ve mesaj kuyruğu
- Docker ile çalışan servisler
- Otomatik kontrol (CI/CD)
- Siyah-beyaz, hareketli, modern bir arayüz

> **Not:** Canlı sitede şu an sadece arayüz yayında. Backend henüz bir sunucuya taşınmadı. Giriş, kayıt ve veri gerektiren sayfaları denemek için projeyi [yerelde çalıştırabilirsiniz](#kurulum).

## Ekran görüntüleri

| Antrenörler | Üyelik paketleri |
|---|---|
| ![Antrenörler](docs/screenshots/antrenorler.jpg) | ![Üyelik paketleri](docs/screenshots/uyelik.jpg) |
| **Mağaza** | **Hakkında** |
| ![Mağaza](docs/screenshots/magaza.jpg) | ![Hakkında](docs/screenshots/hakkinda.jpg) |

## Özellikler

### Üyeler için
- **Hesap:** kayıt olma, giriş yapma, profil düzenleme, profil fotoğrafı yükleme
- **Antrenörler:** isimle arama, branşa göre filtreleme, randevu alma
- **Üyelik:** 45 gün, 90 gün ve 1 yıllık paketler; kalan gün takibi
- **Mağaza:** sepet, bakiyeyle satın alma, stok takibi, promosyon kodları ve kampanyalar
- **Etkileşim:** ürünlere yorum yapma, ürünlere ve antrenörlere puan verme
- **İçerik:** antrenman, beslenme ve motivasyon içerikleri
- **Arama:** ürün, antrenör, antrenman ve kampanyalarda tek kutudan arama

### Yöneticiler için
- `/admin` paneli (sadece yönetici rolü)
- Üyelere bakiye yükleme
- Mağazaya yeni ürün ekleme
- Giriş sayısı ve kayıt kuyruğu istatistikleri

### Arayüz
- Açılış ekranı ve sayfa geçiş animasyonları
- Ana sayfada sırayla oynayan arka plan videoları
- Fareye tepki veren noktalı arka plan
- Halter şeklinde özel imleç
- Lenis ile yumuşak kaydırma
- Masaüstü ve mobil uyumlu tasarım

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| **Arayüz** | React 19, TypeScript, Vite, Material UI, Motion, Lenis, React Router, Axios |
| **Backend** | Node.js 24, Express, Mongoose 9, JWT, bcrypt, Multer |
| **Veritabanı** | MongoDB 6 |
| **Önbellek** | Redis 7 |
| **Mesaj kuyruğu** | RabbitMQ 3 |
| **Altyapı** | Docker, Docker Compose, GitHub Actions, Vercel |
| **Güvenlik** | Helmet, express-rate-limit, CORS izin listesi |

## Mimari

```mermaid
flowchart LR
    U[Kullanıcı] --> F[React arayüzü<br/>Vite · Vercel]
    F -- "/api istekleri" --> B[Express API<br/>Node.js 24]
    B --> M[(MongoDB<br/>üyeler · ürünler · randevular)]
    B --> R[(Redis<br/>giriş sayacı)]
    B --> Q[[RabbitMQ<br/>kayıt kuyruğu]]
```

- **Redis:** Her başarılı girişte sayacı artırıyor. Yönetici bu sayıyı `/api/login-count` üzerinden görebiliyor.
- **RabbitMQ:** Yeni kayıt olan kullanıcılar `user_registrations` kuyruğuna gidiyor. Amaç, kayıt sonrası işleri (örneğin hoş geldin e-postası) ana istekten ayırmak.
- **Docker Compose:** Dört servisi (backend, MongoDB, Redis, RabbitMQ) tek komutla birlikte başlatıyor.

## Güvenlik

Para ve stok gibi hassas işlemler için şunlara dikkat ettim:

- **Şifreler:** bcrypt ile şifrelenerek saklanıyor. Oturumlar JWT ile yönetiliyor.
- **Yetki kontrolü:** Yönetici işlemleri ayrı bir kontrolden geçiyor. Kullanıcılar sadece kendi verilerini değiştirebiliyor.
- **Atomik işlemler:** Bakiye ve stok tek adımda güncelleniyor. Bakiye yetmezse ya da bir hata olursa düşülen tutar ve stok geri alınıyor.
- **Giriş sınırı:** Giriş denemeleri 15 dakikada 10 ile sınırlı. Genel API istekleri de sınırlı.
- **Dosya yükleme:** Sadece resim dosyaları kabul ediliyor, en fazla 2 MB.
- **Arama:** Kullanıcının yazdığı metin, veritabanı sorgusuna zarar veremeyecek şekilde temizleniyor.
- **Ağ:** Docker servisleri sadece bu bilgisayara açık, aynı ağdaki başka cihazlar erişemiyor.
- **Bağımlılıklar:** `npm audit` sonucu 0 açık.
- **Gizli bilgiler:** Ayar dosyaları (`.env`) depoda yok.

## Kurulum

**Gerekenler:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) ve [Node.js 24](https://nodejs.org/)

### 1. Backend ve servisler

```bash
git clone https://github.com/zekeriyacindemir/MATFIT-Fullstack.git
cd MATFIT-Fullstack
docker compose up -d --build
```

> Başlatmadan önce proje klasöründe bir `.env` dosyası oluşturun. Gereken ayarlar: `MONGO_URI`, `JWT_SECRET`, `PORT`, `REDIS_URL`, `RABBITMQ_URL`, `CLIENT_ORIGIN`. `JWT_SECRET` için uzun ve rastgele bir değer kullanın.

| Servis | Adres |
|---|---|
| Backend API | http://localhost:5000 (`/api/health` ile kontrol) |
| MongoDB | `mongodb://localhost:27018` (Compass ile bağlanmak için) |
| RabbitMQ paneli | http://localhost:15672 |

> MongoDB bu bilgisayarda **27018** portunda açılıyor. Bilgisayarınızda ayrıca kurulu bir MongoDB varsa çakışmasın diye. Backend veritabanına Docker'ın kendi iç ağından bağlanıyor.

### 2. Arayüz

```bash
cd frontend
npm install
npm run dev
```

Arayüz http://localhost:3000 adresinde açılır. `/api` istekleri otomatik olarak backend'e yönlendirilir.

### Durdurmak için

```bash
docker compose stop
```

## API'den örnekler

| Uç | Ne yapar | Erişim |
|---|---|---|
| `POST /api/auth/register` · `POST /api/auth/login` | Kayıt ve giriş | Herkes |
| `GET /api/trainers` · `GET /api/products` · `GET /api/membership-packages` | Listeler | Herkes |
| `GET /api/search?q=` | Ürün, antrenör, antrenman ve kampanya arama | Herkes |
| `POST /api/reservations` · `GET /api/reservations/my` | Randevu al, randevularım | Üye |
| `POST /api/membership` · `GET /api/membership/my` | Paket satın al, üyeliğim | Üye |
| `POST /api/purchases` · `GET /api/purchases/my` | Ürün satın al, siparişlerim | Üye |
| `POST /api/ratings` · `POST /api/comments` | Puan ver, yorum yap | Üye |
| `GET /api/admin/users` · `PUT /api/admin/users/:id/balance` | Üyeler, bakiye yükleme | Yönetici |
| `POST /api/products` | Ürün ekleme | Yönetici |

## Proje yapısı

```
├── app.js               # Express uygulaması, güvenlik ayarları ve yollar
├── config/db.js         # MongoDB bağlantısı
├── controllers/         # İş mantığı
├── models/              # Mongoose şemaları (User, Product, Reservation ...)
├── routes/              # API uçları (/api/...)
├── middleware/          # Giriş ve yönetici kontrolü, dosya yükleme
├── redis.js             # Redis istemcisi
├── rabbitmq.js          # RabbitMQ servisi
├── frontend/            # React + TypeScript arayüz
│   ├── src/pages/       # Sayfalar (Ana sayfa, Antrenörler, Mağaza, Yönetim ...)
│   └── src/components/  # Ortak bileşenler (menü, video, imleç ...)
├── docs/screenshots/    # README görselleri
├── docker-compose.yml   # backend + mongo + redis + rabbitmq
└── .github/workflows/   # CI/CD
```

## Yol haritası

- [x] Modern, siyah-beyaz arayüz ve yönetim paneli
- [x] Yetki kontrolleri ve atomik bakiye/stok işlemleri
- [x] Bağımlılık güvenlik açıklarının kapatılması (Mongoose 9, Node 24)
- [ ] Backend'i internete taşımak (Render, MongoDB Atlas, Upstash, CloudAMQP)
- [ ] Mağazada ürün düzenleme ve silme
- [ ] Backend için birim testleri
- [ ] Redis'i sık okunan veriler için önbellek olarak kullanmak
- [ ] RabbitMQ kuyruğunu dinleyen, e-posta gönderen ayrı bir servis

## Geliştirici

**Zekeriya Cindemir**: [GitHub](https://github.com/zekeriyacindemir)
