const express = require("express");
const router = express.Router();
const ratingController = require("../controllers/ratingController");
const auth = require("../middleware/auth");

// Puan ver/güncelle (korumalı)
router.post("/", auth, ratingController.rateTarget);
// Ortalama puan (herkese açık)
router.get("/average/:targetType/:targetId", ratingController.getAverageRating);
// Kullanıcının verdiği puan (korumalı)
router.get("/my/:targetType/:targetId", auth, ratingController.getMyRating);

module.exports = router;
