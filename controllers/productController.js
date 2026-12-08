const Product = require("../models/Product");
const { sendError } = require("../utils/errors");

// Yeni ürün oluştur
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, imageUrl } = req.body;
    const product = new Product({
      name,
      description,
      price,
      stock,
      imageUrl,
      createdBy: req.user._id,
    });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    sendError(res, err);
  }
};

// Tüm ürünleri getir
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate(
      "createdBy",
      "username email"
    );
    res.json(products);
  } catch (err) {
    sendError(res, err);
  }
};

// Belirli bir ürünü getir
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "createdBy",
      "username email"
    );
    if (!product) return res.status(404).json({ message: "Ürün bulunamadı." });
    res.json(product);
  } catch (err) {
    sendError(res, err);
  }
};

// Ürün güncelle (sadece oluşturucu veya admin)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Ürün bulunamadı." });
    // Sadece oluşturucu veya admin
    if (
      product.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    const updates = req.body;
    Object.assign(product, updates);
    await product.save();
    res.json(product);
  } catch (err) {
    sendError(res, err);
  }
};

// Ürün sil (sadece oluşturucu veya admin)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Ürün bulunamadı." });
    // Sadece oluşturucu veya admin
    if (
      product.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    await product.deleteOne();
    res.json({ message: "Ürün silindi." });
  } catch (err) {
    sendError(res, err);
  }
};
