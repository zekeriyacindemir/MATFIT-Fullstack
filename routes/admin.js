const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const verifyAdmin = require("../middleware/verifyAdmin");
const auth = require("../middleware/auth");

// Tüm kullanıcıları getir (sadece admin)
router.get("/users", auth, verifyAdmin, adminController.getAllUsers);

// Kullanıcıya bakiye ekle (sadece admin)
router.put(
  "/users/:userId/balance",
  auth,
  verifyAdmin,
  adminController.addBalance
);

module.exports = router;
