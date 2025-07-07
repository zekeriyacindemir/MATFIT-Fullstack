const Workout = require("../models/Workout");

// Yeni workout oluştur
exports.createWorkout = async (req, res) => {
  try {
    const { title, description, duration, level, videoUrl } = req.body;
    const workout = new Workout({
      title,
      description,
      duration,
      level,
      videoUrl,
      createdBy: req.user._id,
    });
    await workout.save();
    res.status(201).json(workout);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Tüm workoutları getir
exports.getAllWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find().populate(
      "createdBy",
      "username email"
    );
    res.json(workouts);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Belirli bir workoutu getir
exports.getWorkoutById = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id).populate(
      "createdBy",
      "username email"
    );
    if (!workout)
      return res.status(404).json({ message: "Workout bulunamadı." });
    res.json(workout);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Workout güncelle (sadece oluşturucu veya admin)
exports.updateWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout)
      return res.status(404).json({ message: "Workout bulunamadı." });
    // Sadece oluşturucu veya admin
    if (
      workout.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    const updates = req.body;
    Object.assign(workout, updates);
    await workout.save();
    res.json(workout);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Workout sil (sadece oluşturucu veya admin)
exports.deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout)
      return res.status(404).json({ message: "Workout bulunamadı." });
    // Sadece oluşturucu veya admin
    if (
      workout.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    await workout.deleteOne();
    res.json({ message: "Workout silindi." });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};
