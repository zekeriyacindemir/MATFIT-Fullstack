const express = require("express");
const router = express.Router();
const nutritionController = require("../controllers/nutritionController");
const auth = require("../middleware/auth");

// Beslenme planı oluştur (korumalı)
router.post("/", auth, nutritionController.createNutrition);
// Tüm beslenme planlarını getir (sayfalama ve limit ile)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const [nutritions, total] = await Promise.all([
      require("../models/Nutrition").find().skip(skip).limit(limit),
      require("../models/Nutrition").countDocuments(),
    ]);
    res.json({ nutritions, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Belirli beslenme planını getir
router.get("/:id", nutritionController.getNutritionById);
// Beslenme planı güncelle (korumalı)
router.put("/:id", auth, nutritionController.updateNutrition);
// Beslenme planı sil (korumalı)
router.delete("/:id", auth, nutritionController.deleteNutrition);

module.exports = router;
