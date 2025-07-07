const express = require("express");
const router = express.Router();
const workoutController = require("../controllers/workoutController");
const auth = require("../middleware/auth");

// Workout oluştur (korumalı)
router.post("/", auth, workoutController.createWorkout);
// Tüm workoutları getir
router.get("/", workoutController.getAllWorkouts);
// Belirli workoutu getir
router.get("/:id", workoutController.getWorkoutById);
// Workout güncelle (korumalı)
router.put("/:id", auth, workoutController.updateWorkout);
// Workout sil (korumalı)
router.delete("/:id", auth, workoutController.deleteWorkout);

module.exports = router;
