const express = require("express");
const router = express.Router();
const {
  createMembership,
  getMembershipByUser,
  cancelMembership,
  cancelMyMembership,
  getMyMembership,
} = require("../controllers/membershipController");
const verifyToken = require("../middleware/auth");

router.post("/", verifyToken, createMembership); // Üyelik satın al
router.get("/my", verifyToken, getMyMembership); // Aktif üyelik + geçmiş
router.get("/user/:userId", verifyToken, getMembershipByUser); // Kullanıcının üyelikleri
router.delete("/:id", verifyToken, cancelMembership); // Üyelik iptal
router.delete("/cancel/my", verifyToken, cancelMyMembership); // Kullanıcının kendi üyeliğini iptal etmesi

module.exports = router;
