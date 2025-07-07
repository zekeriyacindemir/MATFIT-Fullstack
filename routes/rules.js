const express = require("express");
const router = express.Router();
const ruleController = require("../controllers/ruleController");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Yeni kural oluştur (sadece admin)
router.post("/", auth, verifyAdmin, ruleController.createRule);
// Tüm kuralları getir (herkese açık)
router.get("/", ruleController.getAllRules);
// Kural sil (sadece admin)
router.delete("/:id", auth, verifyAdmin, ruleController.deleteRule);

module.exports = router;
