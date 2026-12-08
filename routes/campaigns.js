const express = require("express");
const router = express.Router();
const {
  createCampaign,
  getAllCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
} = require("../controllers/campaignController");
const verifyToken = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Kampanya oluştur (korumalı)
router.post("/", verifyToken, verifyAdmin, createCampaign);
// Tüm kampanyaları getir (sayfalama ve limit ile)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const [campaigns, total] = await Promise.all([
      require("../models/Campaign").find().skip(skip).limit(limit),
      require("../models/Campaign").countDocuments(),
    ]);
    res.json({ campaigns, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// ID ile kampanya getir
router.get("/:id", getCampaignById);
// Kampanya güncelle (korumalı)
router.put("/:id", verifyToken, verifyAdmin, updateCampaign);
// Kampanya sil (korumalı)
router.delete("/:id", verifyToken, verifyAdmin, deleteCampaign);

module.exports = router;
