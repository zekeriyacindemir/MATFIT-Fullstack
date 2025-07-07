const Trainer = require("../models/Trainer");

// Yeni antrenör oluştur
exports.createTrainer = async (req, res) => {
  try {
    const { name, bio, specialties, experience, certificates, imageUrl } =
      req.body;
    if (!name) return res.status(400).json({ message: "İsim zorunludur." });
    const trainer = new Trainer({
      name,
      bio,
      specialties,
      experience,
      certificates,
      imageUrl,
    });
    await trainer.save();
    res.status(201).json(trainer);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Antrenör oluşturulamadı.", error: err.message });
  }
};

// Tüm antrenörleri getir
exports.getAllTrainers = async (req, res) => {
  try {
    const trainers = await Trainer.find();
    res.json(trainers);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// ID ile antrenör getir
exports.getTrainerById = async (req, res) => {
  try {
    const trainer = await Trainer.findById(req.params.id);
    if (!trainer)
      return res.status(404).json({ message: "Antrenör bulunamadı." });
    res.json(trainer);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Antrenör güncelle
exports.updateTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findById(req.params.id);
    if (!trainer)
      return res.status(404).json({ message: "Antrenör bulunamadı." });
    Object.assign(trainer, req.body);
    await trainer.save();
    res.json(trainer);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Güncelleme başarısız.", error: err.message });
  }
};

// Antrenör sil
exports.deleteTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findById(req.params.id);
    if (!trainer)
      return res.status(404).json({ message: "Antrenör bulunamadı." });
    await trainer.deleteOne();
    res.json({ message: "Antrenör silindi." });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};
