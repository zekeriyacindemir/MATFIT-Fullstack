const express = require("express");
const router = express.Router();
const nutritionController = require("../controllers/nutritionController");
const auth = require("../middleware/auth");

// Beslenme planı oluştur (korumalı)
router.post("/", auth, nutritionController.createNutrition);
// Tüm beslenme planlarını getir
router.get("/", nutritionController.getAllNutritions);
// Belirli beslenme planını getir
router.get("/:id", nutritionController.getNutritionById);
// Beslenme planı güncelle (korumalı)
router.put("/:id", auth, nutritionController.updateNutrition);
// Beslenme planı sil (korumalı)
router.delete("/:id", auth, nutritionController.deleteNutrition);

module.exports = router;
