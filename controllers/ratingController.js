const mongoose = require("mongoose");
const Rating = require("../models/Rating");

// Kullanıcı puan verir veya günceller
exports.rateTarget = async (req, res) => {
  try {
    const { targetId, targetType } = req.body;
    const rating = Number(req.body.rating);
    if (!targetId || !targetType || !rating)
      return res.status(400).json({ error: "Eksik bilgi" });
    if (!["product", "trainer"].includes(targetType))
      return res.status(400).json({ error: "Geçersiz hedef tipi" });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      return res.status(400).json({ error: "Puan 1-5 arası olmalı" });
    const filter = { user: req.user._id, targetId, targetType };
    const update = { rating, createdAt: new Date() };
    const options = { upsert: true, returnDocument: "after", setDefaultsOnInsert: true };
    const result = await Rating.findOneAndUpdate(filter, update, options);
    res.json({ message: "Puan kaydedildi", rating: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Ortalama puan getir
exports.getAverageRating = async (req, res) => {
  try {
    const { targetType, targetId } = req.params;
    if (!["product", "trainer"].includes(targetType))
      return res.status(400).json({ error: "Geçersiz hedef tipi" });
    if (!mongoose.isValidObjectId(targetId))
      return res.status(400).json({ error: "Geçersiz kimlik" });
    const result = await Rating.aggregate([
      {
        $match: {
          targetType,
          targetId: new mongoose.Types.ObjectId(targetId),
        },
      },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    if (!result.length) return res.json({ average: 0, count: 0 });
    res.json({ average: result[0].avg, count: result[0].count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Kullanıcının verdiği puan
exports.getMyRating = async (req, res) => {
  try {
    const { targetType, targetId } = req.params;
    if (!["product", "trainer"].includes(targetType))
      return res.status(400).json({ error: "Geçersiz hedef tipi" });
    const rating = await Rating.findOne({
      user: req.user._id,
      targetId,
      targetType,
    });
    res.json(rating);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
