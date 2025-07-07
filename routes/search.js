const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Workout = require("../models/Workout");
const Trainer = require("../models/Trainer");
const Campaign = require("../models/Campaign");

router.get("/", async (req, res) => {
  try {
    const q = req.query.q || "";
    const regex = new RegExp(q, "i");

    const [products, workouts, trainers, campaigns] = await Promise.all([
      Product.find({ $or: [{ name: regex }, { description: regex }] }),
      Workout.find({ $or: [{ title: regex }, { description: regex }] }),
      Trainer.find({
        $or: [{ name: regex }, { specialties: regex }, { bio: regex }],
      }),
      Campaign.find({ $or: [{ title: regex }, { description: regex }] }),
    ]);

    res.json({ products, workouts, trainers, campaigns });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
