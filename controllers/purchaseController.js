const Purchase = require("../models/Purchase");
const Product = require("../models/Product");
const User = require("../models/User");

exports.createPurchase = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { items } = req.body; // [{ product: 'id', quantity: n }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Ürün listesi boş olamaz" });
    }

    // Ürünleri ve stokları topluca kontrol et
    let totalPrice = 0;
    const productUpdates = [];
    const purchaseRecords = [];
    for (const item of items) {
      const { product: productId, quantity = 1 } = item;
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: `Ürün bulunamadı: ${productId}` });
      }
      if (product.stock !== undefined && product.stock < quantity) {
        return res
          .status(400)
          .json({ error: `Yetersiz stok: ${product.name}` });
      }
      totalPrice += product.price * quantity;
      productUpdates.push({ product, quantity });
      purchaseRecords.push({
        user: user._id,
        product: product._id,
        quantity,
        totalPrice: product.price * quantity,
      });
    }

    if (user.balance < totalPrice) {
      return res.status(400).json({ error: "Yetersiz bakiye" });
    }

    // Bakiye ve stokları güncelle
    user.balance -= totalPrice;
    await user.save();
    for (const { product, quantity } of productUpdates) {
      if (product.stock !== undefined) {
        product.stock -= quantity;
        await product.save();
      }
    }
    // Satın alma kayıtlarını oluştur
    const purchases = await Purchase.insertMany(purchaseRecords);
    res
      .status(201)
      .json({
        message: "Satın alma başarılı",
        purchases,
        newBalance: user.balance,
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.user._id })
      .populate("product", "name price")
      .sort({ purchasedAt: -1 });
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
