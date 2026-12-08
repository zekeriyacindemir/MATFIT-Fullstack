const express = require("express");
const router = express.Router();
const Motivation = require("../models/Motivation");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Her gün için bir motivasyon mesajı döndür
router.get("/today", async (req, res) => {
  try {
    const motivations = await Motivation.find();
    if (!motivations.length) {
      return res.json({ message: "Bugün de harikasın!" });
    }
    // Her gün için farklı bir mesaj: gün+ay+yıl toplamının modunu kullan
    const today = new Date();
    const idx =
      (today.getFullYear() + today.getMonth() + 1 + today.getDate()) %
      motivations.length;
    res.json({ message: motivations[idx].text });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Motivasyon mesajı alınamadı.", error: err.message });
  }
});

// Yeni motivasyon ekle (sadece admin)
router.post("/", auth, verifyAdmin, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Metin zorunlu." });
    const motivation = new Motivation({ text });
    await motivation.save();
    res.status(201).json(motivation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
