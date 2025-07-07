require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");

const app = express();

// Veritabanı bağlantısı
connectDB();

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor`);
});
