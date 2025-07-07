const express = require("express");
const router = express.Router();
const trainerController = require("../controllers/trainerController");
const auth = require("../middleware/auth");

// Yeni antrenör oluştur (korumalı)
router.post("/", auth, trainerController.createTrainer);
// Tüm antrenörleri getir (sayfalama ve limit ile)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const [trainers, total] = await Promise.all([
      require("../models/Trainer").find().skip(skip).limit(limit),
      require("../models/Trainer").countDocuments(),
    ]);
    res.json({ trainers, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// ID ile antrenör getir
router.get("/:id", trainerController.getTrainerById);
// Antrenör güncelle (korumalı)
router.put("/:id", auth, trainerController.updateTrainer);
// Antrenör sil (korumalı)
router.delete("/:id", auth, trainerController.deleteTrainer);

module.exports = router;
