const express = require("express");
const router = express.Router();
const pkgController = require("../controllers/membershipPackageController");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Paket oluştur (sadece admin)
router.post("/", auth, verifyAdmin, pkgController.createPackage);
// Tüm paketleri getir (sayfalama ve limit ile)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const skip = (page - 1) * limit;
    const [packages, total] = await Promise.all([
      require("../models/MembershipPackage")
        .find()
        .sort({ price: 1 })
        .skip(skip)
        .limit(limit),
      require("../models/MembershipPackage").countDocuments(),
    ]);
    res.json({ packages, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Paket güncelle (sadece admin)
router.put("/:id", auth, verifyAdmin, pkgController.updatePackage);
// Paket sil (sadece admin)
router.delete("/:id", auth, verifyAdmin, pkgController.deletePackage);

module.exports = router;
