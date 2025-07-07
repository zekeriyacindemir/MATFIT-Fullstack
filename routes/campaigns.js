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

// Kampanya oluştur (korumalı)
router.post("/", verifyToken, createCampaign);
// Tüm kampanyaları getir
router.get("/", getAllCampaigns);
// ID ile kampanya getir
router.get("/:id", getCampaignById);
// Kampanya güncelle (korumalı)
router.put("/:id", verifyToken, updateCampaign);
// Kampanya sil (korumalı)
router.delete("/:id", verifyToken, deleteCampaign);

module.exports = router;
