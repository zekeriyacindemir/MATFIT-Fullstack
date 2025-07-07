const express = require("express");
const router = express.Router();
const trainerController = require("../controllers/trainerController");
const auth = require("../middleware/auth");

// Yeni antrenör oluştur (korumalı)
router.post("/", auth, trainerController.createTrainer);
// Tüm antrenörleri getir
router.get("/", trainerController.getAllTrainers);
// ID ile antrenör getir
router.get("/:id", trainerController.getTrainerById);
// Antrenör güncelle (korumalı)
router.put("/:id", auth, trainerController.updateTrainer);
// Antrenör sil (korumalı)
router.delete("/:id", auth, trainerController.deleteTrainer);

module.exports = router;
