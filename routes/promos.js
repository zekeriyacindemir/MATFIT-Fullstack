const express = require("express");
const router = express.Router();
const {
  createPromo,
  getAllPromos,
  getPromoByCode,
  deletePromo,
} = require("../controllers/promoController");
const verifyToken = require("../middleware/auth");

// Promo kod oluştur (korumalı)
router.post("/", verifyToken, createPromo);
// Tüm promo kodları getir
router.get("/", getAllPromos);
// Kod ile promo kod getir
router.get("/:code", getPromoByCode);
// Promo kod sil (korumalı)
router.delete("/:id", verifyToken, deletePromo);

module.exports = router;
