# MatFit

Bir spor salonunun üyelik, antrenör rezervasyonu ve ürün satışı gibi işlerini tek yerden yönetmek için yaptığım full-stack web uygulaması. Backend tarafında Node.js/Express ile REST API yazdım, arayüzü React + TypeScript ile geliştirdim. Servisleri Docker Compose ile birlikte ayağa kaldırıyorum.

Canlı arayüz: https://matfitt.vercel.app

## Neler var?

- Kayıt / giriş (JWT), şifreler bcrypt ile saklanıyor
- Üyelik paketleri ve üyelik satın alma
- Antrenör listesi ve rezervasyon
- Ürün listesi, satın alma, promosyon kodları ve kampanyalar
- Ürünlere yorum ve puan verme
- Antrenman, beslenme ve motivasyon içerikleri
- Profil düzenleme ve profil fotoğrafı yükleme (multer)
- Yönetim paneli: üyelere bakiye yükleme ve mağazaya ürün ekleme

## Kullandığım teknolojiler

| Katman | Teknoloji |
|---|---|
| Backend | Node.js, Express, Mongoose |
| Veritabanı | MongoDB |
| Frontend | React 19, TypeScript, Vite, Material UI, Motion, Lenis, Axios |
| Altyapı | Docker, Docker Compose, Redis, RabbitMQ, GitHub Actions |
| Güvenlik | JWT, bcrypt, helmet, express-rate-limit |

**Redis'i** giriş sayısını tutmak için kullandım: her başarılı girişte `loginCount` anahtarı artıyor ve `/api/login-count` üzerinden okunuyor.
**RabbitMQ'yu** yeni kayıt olan kullanıcıları `user_registrations` kuyruğuna göndermek için kullandım; admin yetkisiyle `/api/rabbitmq/messages` üzerinden okunabiliyor. Amacım kayıt sonrası işleri (ör. hoş geldin e-postası) ana istekten ayırmaktı.

Giriş endpoint'ine ayrıca daha sıkı bir rate limit koydum (15 dakikada 10 deneme).

## Proje yapısı

```
├── app.js              # Express uygulaması ve route'lar
├── config/db.js        # MongoDB bağlantısı
├── controllers/        # İş mantığı
├── models/             # Mongoose şemaları (User, Product, Reservation ...)
├── routes/             # API endpoint'leri (/api/...)
├── middleware/         # auth, admin kontrolü, dosya yükleme
├── redis.js            # Redis istemcisi
├── rabbitmq.js         # RabbitMQ servisi
├── frontend/           # React + TypeScript arayüz
└── docker-compose.yml  # backend + mongo + redis + rabbitmq
```

## Çalıştırma

```bash
git clone https://github.com/zekeriyacindemir/MATFIT-Fullstack.git
cd MATFIT-Fullstack
cp .env.example .env
docker compose up --build
```

Backend `http://localhost:5000` adresinde açılır. RabbitMQ yönetim paneli: `http://localhost:15672`.

Arayüzü ayrıca çalıştırmak için:

```bash
cd frontend
npm install
npm run dev
```

Arayüz `http://localhost:3000` adresinde açılır; `/api` istekleri otomatik olarak backend'e yönlendirilir.

## Sonraki adımlar

- Backend için birim testleri yazmak (şu an CI sadece build alıyor)
- Redis'i ürün listesi gibi sık okunan veriler için önbellek olarak da kullanmak
- RabbitMQ kuyruğunu dinleyen ayrı bir worker ile e-posta gönderimi
