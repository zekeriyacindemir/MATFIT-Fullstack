require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const redis = require("redis");

const app = express();

// Veritabanı bağlantısı
connectDB();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000"], // Gerekirse frontend domainini ekle
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Çok fazla istek, lütfen daha sonra tekrar deneyin.",
  })
);

// Redis client oluştur
const redisClient = redis.createClient({
  url: "redis://redis:6379",
});

redisClient
  .connect()
  .then(() => {
    console.log("Redis bağlantısı başarılı");
    // Basit bir set/get örneği
    return redisClient.set("testKey", "Merhaba Redis!");
  })
  .then(() => redisClient.get("testKey"))
  .then((value) => {
    console.log("Redis testKey değeri:", value);
  })
  .catch((err) => {
    console.error("Redis bağlantı hatası:", err);
  });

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

// Ortak error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Sunucu hatası" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor`);
});
