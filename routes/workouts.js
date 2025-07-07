const express = require("express");
const router = express.Router();
const workoutController = require("../controllers/workoutController");
const auth = require("../middleware/auth");

// Workout oluştur (korumalı)
router.post("/", auth, workoutController.createWorkout);
// Tüm workoutları getir (sayfalama ve limit ile)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const [workouts, total] = await Promise.all([
      require("../models/Workout").find().skip(skip).limit(limit),
      require("../models/Workout").countDocuments(),
    ]);
    res.json({ workouts, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Belirli workoutu getir
router.get("/:id", workoutController.getWorkoutById);
// Workout güncelle (korumalı)
router.put("/:id", auth, workoutController.updateWorkout);
// Workout sil (korumalı)
router.delete("/:id", auth, workoutController.deleteWorkout);

module.exports = router;
