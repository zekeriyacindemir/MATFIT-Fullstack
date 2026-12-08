const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Ürün oluştur (korumalı)
router.post("/", auth, verifyAdmin, productController.createProduct);
// Tüm ürünleri getir (sayfalama ve limit ile)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      require("../models/Product").find().skip(skip).limit(limit),
      require("../models/Product").countDocuments(),
    ]);
    res.json({ products, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Belirli ürünü getir
router.get("/:id", productController.getProductById);
// Ürün güncelle (korumalı)
router.put("/:id", auth, productController.updateProduct);
// Ürün sil (korumalı)
router.delete("/:id", auth, productController.deleteProduct);

module.exports = router;
