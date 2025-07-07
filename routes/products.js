const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const auth = require("../middleware/auth");

// Ürün oluştur (korumalı)
router.post("/", auth, productController.createProduct);
// Tüm ürünleri getir
router.get("/", productController.getAllProducts);
// Belirli ürünü getir
router.get("/:id", productController.getProductById);
// Ürün güncelle (korumalı)
router.put("/:id", auth, productController.updateProduct);
// Ürün sil (korumalı)
router.delete("/:id", auth, productController.deleteProduct);

module.exports = router;
