const express = require("express");
const router = express.Router();
const purchaseController = require("../controllers/purchaseController");
const auth = require("../middleware/auth");

// Satın alma işlemi
router.post("/", auth, purchaseController.createPurchase);
// Kullanıcının satın alma geçmişi
router.get("/my", auth, purchaseController.getMyPurchases);

module.exports = router;
