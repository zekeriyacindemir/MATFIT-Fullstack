const Purchase = require("../models/Purchase");
const Product = require("../models/Product");
const User = require("../models/User");

exports.createPurchase = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { product: productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Ürün bulunamadı" });
    const totalPrice = product.price * quantity;
    if (user.balance < totalPrice) {
      return res.status(400).json({ error: "Yetersiz bakiye" });
    }
    // Bakiye düş
    user.balance -= totalPrice;
    await user.save();
    // Satın alma kaydı oluştur
    const purchase = new Purchase({
      user: user._id,
      product: product._id,
      quantity,
      totalPrice,
    });
    await purchase.save();
    res.status(201).json({ message: "Satın alma başarılı", purchase });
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
