// Tanıtım modu: backend'e ulaşılamadığında (ör. sadece ön yüzün yayında olduğu canlı site)
// sayfalar bu örnek verilerle dolar. Veriler yerel veritabanındaki içeriğin kopyasıdır.
import type { MembershipPackage, Product, Trainer } from "./types";

export const demoTrainers: Trainer[] = [
  {
    "_id": "686e256af3e053f7d36a4be6",
    "name": "Ahmet Yılmaz",
    "bio": "Fonksiyonel antrenman ve beslenme uzmanı.",
    "specialties": [
      "Fonksiyonel",
      "Kardiyo",
      "Beslenme"
    ],
    "experience": 7,
    "certificates": [
      "ACE",
      "NASM"
    ],
    "imageUrl": "/trainers/ahmet.jpg"
  },
  {
    "_id": "686e25f8f3e053f7d36a4bed",
    "name": "Elif Demir",
    "bio": "Pilates ve yoga eğitmeni. Bireysel ve grup derslerinde uzman.",
    "specialties": [
      "Pilates",
      "Yoga",
      "Esneme"
    ],
    "experience": 5,
    "certificates": [
      "Yoga Alliance",
      "Reformer Pilates"
    ],
    "imageUrl": "/trainers/elif.jpg"
  },
  {
    "_id": "686e25fff3e053f7d36a4bf0",
    "name": "Mehmet Kaya",
    "bio": "Vücut geliştirme ve güç antrenmanlarında 10 yıllık deneyim.",
    "specialties": [
      "Vücut Geliştirme",
      "Güç",
      "Kardiyo"
    ],
    "experience": 10,
    "certificates": [
      "IFBB",
      "TR Fitness"
    ],
    "imageUrl": "/trainers/mehmet.jpg"
  },
  {
    "_id": "686e2610f3e053f7d36a4bf3",
    "name": "Burak Şahin",
    "bio": "Crossfit ve kondisyon antrenmanlarında uzman.",
    "specialties": [
      "Crossfit",
      "Kondisyon",
      "Dayanıklılık"
    ],
    "experience": 8,
    "certificates": [
      "Crossfit Level 2",
      "TRX"
    ],
    "imageUrl": "/trainers/burak.jpg"
  },
  {
    "_id": "687a3bf9ec58489ccae6546f",
    "name": "Selin Yıldız",
    "bio": "Zumba ve dans derslerinde eğlenceli ve enerjik.",
    "specialties": [
      "Zumba",
      "Dans"
    ],
    "experience": 3,
    "certificates": [
      "Zumba Instructor",
      "Dance Academy"
    ],
    "imageUrl": "/trainers/selin.jpg"
  },
  {
    "_id": "687a3c28ec58489ccae65476",
    "name": "Mert Aslan",
    "bio": "Yüzme ve aqua fitness alanında tecrübeli eğitmen.",
    "specialties": [
      "Yüzme",
      "Aqua Fitness"
    ],
    "experience": 8,
    "certificates": [
      "Swimming Coach",
      "Aqua Fitness Pro"
    ],
    "imageUrl": "/trainers/mert.jpg"
  },
  {
    "_id": "687a3c32ec58489ccae65479",
    "name": "Derya Korkmaz",
    "bio": "Çocuklar için fitness ve oyun temelli egzersizlerde uzman.",
    "specialties": [
      "Çocuk Fitness",
      "Oyun"
    ],
    "experience": 4,
    "certificates": [
      "Kids Fitness",
      "Play Coach"
    ],
    "imageUrl": "/trainers/derya.jpg"
  },
  {
    "_id": "687a3c74ec58489ccae65484",
    "name": "Suat Çetin",
    "bio": "Crossfit ve fonksiyonel antrenmanlarda uzman, motivasyonu yüksek.",
    "specialties": [
      "Crossfit",
      "Fonksiyonel"
    ],
    "experience": 6,
    "certificates": [
      "Crossfit Level 1",
      "Functional Trainer"
    ],
    "imageUrl": "/trainers/suat.jpg"
  }
];

export const demoPackages: MembershipPackage[] = [
  {
    "_id": "686e4b9e0c438b8bc89d0736",
    "name": "45 Günlük Paket",
    "description": "45 gün boyunca sınırsız kullanım.",
    "price": 500,
    "durationDays": 45,
    "isActive": true
  },
  {
    "_id": "686e4bbf0c438b8bc89d0739",
    "name": "90 Günlük Paket",
    "description": "90 gün boyunca geçerli özel paket.",
    "price": 1200,
    "durationDays": 90,
    "isActive": true
  },
  {
    "_id": "686e4bc90c438b8bc89d073c",
    "name": "365 Günlük VIP",
    "description": "1 yıl boyunca VIP ayrıcalıklar.",
    "price": 3500,
    "durationDays": 365,
    "isActive": true
  }
];

export const demoProducts: Product[] = [
  {
    "_id": "686e5d29d7f2610f9b9245a1",
    "name": "Protein Bar",
    "description": "Lezzetli ve sağlıklı protein bar.",
    "price": 50,
    "stock": 98
  },
  {
    "_id": "686e6ba0d7f2610f9b9245f3",
    "name": "Protein Tozu",
    "description": "Lezzetli ve sağlıklı protein tozu.",
    "price": 450,
    "stock": 1497
  },
  {
    "_id": "6b18819df005fc10579df8a3",
    "name": "Kreatin Tozu 300 g",
    "description": "Saf kreatin monohidrat; güç ve patlayıcı performans için.",
    "price": 380,
    "stock": 58
  },
  {
    "_id": "6b18819df005fc10579df8a4",
    "name": "BCAA Tozu 400 g",
    "description": "Antrenman sırasında ve sonrasında kas toparlanmasına destek.",
    "price": 420,
    "stock": 45
  },
  {
    "_id": "6b18819df005fc10579df8a5",
    "name": "Shaker 700 ml",
    "description": "Sızdırmaz kapaklı, ölçü çizgili protein shaker.",
    "price": 120,
    "stock": 150
  },
  {
    "_id": "6b18819df005fc10579df8a6",
    "name": "Yulaflı Enerji Bar",
    "description": "Antrenman öncesi hızlı enerji için yulaf ve hurmalı bar.",
    "price": 40,
    "stock": 200
  },
  {
    "_id": "6b18819df005fc10579df8a7",
    "name": "Ayarlanabilir Dambıl Seti 2×10 kg",
    "description": "Evde çalışmak için plakaları değiştirilebilen dambıl seti.",
    "price": 1450,
    "stock": 15
  },
  {
    "_id": "6b18819df005fc10579df8a8",
    "name": "Kettlebell 16 kg",
    "description": "Döküm demir, tutuşu kolay kettlebell.",
    "price": 900,
    "stock": 20
  },
  {
    "_id": "6b18819df005fc10579df8a9",
    "name": "Olimpik Plaka 10 kg",
    "description": "Kauçuk kaplı, 50 mm delikli olimpik plaka.",
    "price": 650,
    "stock": 30
  },
  {
    "_id": "6b18819df005fc10579df8aa",
    "name": "Direnç Bandı Seti",
    "description": "Beş farklı sertlikte, taşıma çantalı direnç bandı seti.",
    "price": 260,
    "stock": 80
  },
  {
    "_id": "6b18819df005fc10579df8ab",
    "name": "Atlama İpi",
    "description": "Bilyalı rulmanlı, uzunluğu ayarlanabilir kardiyo ipi.",
    "price": 180,
    "stock": 70
  },
  {
    "_id": "6b18819df005fc10579df8ac",
    "name": "Antrenman Eldiveni",
    "description": "Avuç içi dolgulu, bilek destekli ağırlık eldiveni.",
    "price": 290,
    "stock": 50
  }
];
