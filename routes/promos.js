const express = require("express");
const router = express.Router();
const {
  createPromo,
  getAllPromos,
  getPromoByCode,
  deletePromo,
} = require("../controllers/promoController");
const verifyToken = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Promo kod oluştur (korumalı)
router.post("/", verifyToken, verifyAdmin, createPromo);
// Tüm promo kodları getir
router.get("/", verifyToken, verifyAdmin, getAllPromos);
// Kod ile promo kod getir
router.get("/:code", getPromoByCode);
// Promo kod sil (korumalı)
router.delete("/:id", verifyToken, verifyAdmin, deletePromo);

module.exports = router;
