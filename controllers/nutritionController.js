const Nutrition = require("../models/Nutrition");

// Yeni beslenme planı oluştur
exports.createNutrition = async (req, res) => {
  try {
    const { title, description, calories, protein, carbs, fats } = req.body;
    const nutrition = new Nutrition({
      title,
      description,
      calories,
      protein,
      carbs,
      fats,
      createdBy: req.user._id,
    });
    await nutrition.save();
    res.status(201).json(nutrition);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Tüm beslenme planlarını getir
exports.getAllNutritions = async (req, res) => {
  try {
    const nutritions = await Nutrition.find().populate(
      "createdBy",
      "username email"
    );
    res.json(nutritions);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Belirli bir beslenme planını getir
exports.getNutritionById = async (req, res) => {
  try {
    const nutrition = await Nutrition.findById(req.params.id).populate(
      "createdBy",
      "username email"
    );
    if (!nutrition)
      return res.status(404).json({ message: "Beslenme planı bulunamadı." });
    res.json(nutrition);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Beslenme planı güncelle (sadece oluşturucu veya admin)
exports.updateNutrition = async (req, res) => {
  try {
    const nutrition = await Nutrition.findById(req.params.id);
    if (!nutrition)
      return res.status(404).json({ message: "Beslenme planı bulunamadı." });
    // Sadece oluşturucu veya admin
    if (
      nutrition.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    const updates = req.body;
    Object.assign(nutrition, updates);
    await nutrition.save();
    res.json(nutrition);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Beslenme planı sil (sadece oluşturucu veya admin)
exports.deleteNutrition = async (req, res) => {
  try {
    const nutrition = await Nutrition.findById(req.params.id);
    if (!nutrition)
      return res.status(404).json({ message: "Beslenme planı bulunamadı." });
    // Sadece oluşturucu veya admin
    if (
      nutrition.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    await nutrition.deleteOne();
    res.json({ message: "Beslenme planı silindi." });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};
