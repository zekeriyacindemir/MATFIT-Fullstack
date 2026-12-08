require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const connectDB = require("./config/db");
require("./redis"); // Tek Redis bağlantısı (redis.js içinde açılır)

const app = express();

app.set("trust proxy", 1);

// Veritabanı bağlantısı
connectDB();

// İzin verilen ön yüz adresleri (virgülle ayrılmış liste)
const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:3000,http://localhost:5173"
)
  .split(",")
  .map((o) => o.trim());

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(morgan("dev"));
app.use(
  helmet({
    // Profil resimleri ön yüzden (başka port) gösterilebilsin
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use("/uploads", express.static("uploads"));

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 500, // 15 dakikada 500 istek
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Çok fazla istek, lütfen daha sonra tekrar deneyin." },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 10, // 15 dakikada 10 login denemesi
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Çok fazla giriş denemesi, lütfen 15 dakika sonra tekrar deneyin.",
  },
});

app.use("/api", generalLimiter);
// Login sınırlayıcısı auth rotalarından ÖNCE tanımlanmalı, yoksa hiç çalışmaz
app.use("/api/auth/login", loginLimiter);

// Sağlık kontrolü
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/workouts", require("./routes/workouts"));
app.use("/api/nutrition", require("./routes/nutrition"));
app.use("/api/products", require("./routes/products"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/trainers", require("./routes/trainers"));
app.use("/api/reservations", require("./routes/reservations"));
app.use("/api/membership", require("./routes/membership"));
app.use("/api/campaigns", require("./routes/campaigns"));
app.use("/api/promos", require("./routes/promos"));
app.use("/api/rules", require("./routes/rules"));
app.use("/api/purchases", require("./routes/purchases"));
app.use("/api/ratings", require("./routes/ratings"));
app.use("/api/search", require("./routes/search"));
app.use("/api/membership-packages", require("./routes/membershipPackages"));
app.use("/api/login-count", require("./routes/loginCount"));
app.use("/api/rabbitmq", require("./routes/rabbitmq"));
app.use("/api/motivation", require("./routes/motivation"));

// Bilinmeyen API adresleri için JSON 404
app.use("/api", (req, res) => {
  res.status(404).json({ message: "İstenen adres bulunamadı." });
});

// Ortak error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Dosya çok büyük (en fazla 2 MB)."
        : err.message;
    return res.status(400).json({ message });
  }
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Geçersiz JSON gövdesi." });
  }
  if (err && err.status === 400) {
    return res.status(400).json({ message: err.message });
  }
  console.error(err.stack || err);
  res.status(500).json({ message: "Sunucu hatası" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor`);
});
