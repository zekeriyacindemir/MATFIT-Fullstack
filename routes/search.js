const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Workout = require("../models/Workout");
const Trainer = require("../models/Trainer");
const Campaign = require("../models/Campaign");
const { escapeRegex } = require("../utils/errors");

router.get("/", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim().slice(0, 50);
    if (!q) return res.json({ products: [], workouts: [], trainers: [], campaigns: [] });
    // Kullanıcı girdisi kaçışlanır: regex enjeksiyonu / ReDoS engellenir
    const regex = new RegExp(escapeRegex(q), "i");
    const LIMIT = 20;

    const [products, workouts, trainers, campaigns] = await Promise.all([
      Product.find({ $or: [{ name: regex }, { description: regex }] }).limit(LIMIT),
      Workout.find({ $or: [{ title: regex }, { description: regex }] }).limit(LIMIT),
      Trainer.find({
        $or: [{ name: regex }, { specialties: regex }, { bio: regex }],
      }).limit(LIMIT),
      Campaign.find({ $or: [{ title: regex }, { description: regex }] }).limit(LIMIT),
    ]);

    res.json({ products, workouts, trainers, campaigns });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
