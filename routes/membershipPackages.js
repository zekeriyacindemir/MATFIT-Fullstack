const express = require("express");
const router = express.Router();
const pkgController = require("../controllers/membershipPackageController");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Paket oluştur (sadece admin)
router.post("/", auth, verifyAdmin, pkgController.createPackage);
// Tüm paketleri getir (herkese açık)
router.get("/", pkgController.getAllPackages);
// Paket güncelle (sadece admin)
router.put("/:id", auth, verifyAdmin, pkgController.updatePackage);
// Paket sil (sadece admin)
router.delete("/:id", auth, verifyAdmin, pkgController.deletePackage);

module.exports = router;
