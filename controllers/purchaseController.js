const Purchase = require("../models/Purchase");
const Product = require("../models/Product");
const User = require("../models/User");
const { sendError } = require("../utils/errors");

exports.createPurchase = async (req, res) => {
  const { items } = req.body; // [{ product: 'id', quantity: n }]
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Ürün listesi boş olamaz" });
  }

  const reserved = []; // stoğu düşülen ürünler (hata olursa geri alınır)
  let charged = 0;
  try {
    // Ürünleri doğrula ve toplamı hesapla
    const lines = [];
    let totalPrice = 0;
    for (const item of items) {
      const quantity = Number(item.quantity) || 1;
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100)
        return res.status(400).json({ error: "Geçersiz adet." });
      const product = await Product.findById(item.product);
      if (!product)
        return res
          .status(404)
          .json({ error: `Ürün bulunamadı: ${item.product}` });
      totalPrice += product.price * quantity;
      lines.push({ product, quantity });
    }

    // Stokları atomik olarak düş (yeterli stok yoksa güncelleme olmaz)
    for (const { product, quantity } of lines) {
      const ok = await Product.updateOne(
        { _id: product._id, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
      );
      if (ok.modifiedCount === 0) {
        throw Object.assign(new Error(`Yetersiz stok: ${product.name}`), {
          http: 400,
        });
      }
      reserved.push({ id: product._id, quantity });
    }

    // Bakiyeyi atomik olarak düş
    const user = await User.findOneAndUpdate(
      { _id: req.user._id, balance: { $gte: totalPrice } },
      { $inc: { balance: -totalPrice } },
      { returnDocument: "after" }
    );
    if (!user)
      throw Object.assign(new Error("Yetersiz bakiye"), { http: 400 });
    charged = totalPrice;

    const purchases = await Purchase.insertMany(
      lines.map(({ product, quantity }) => ({
        user: user._id,
        product: product._id,
        quantity,
        totalPrice: product.price * quantity,
      }))
    );
    res.status(201).json({
      message: "Satın alma başarılı",
      purchases,
      newBalance: user.balance,
    });
  } catch (err) {
    // Geri alma: stokları ve (alındıysa) bakiyeyi iade et
    await Promise.all(
      reserved.map((r) =>
        Product.updateOne({ _id: r.id }, { $inc: { stock: r.quantity } })
      )
    );
    if (charged)
      await User.updateOne({ _id: req.user._id }, { $inc: { balance: charged } });
    if (err.http) return res.status(err.http).json({ error: err.message });
    sendError(res, err);
  }
};

exports.getMyPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.user._id })
      .populate("product", "name price imageUrl")
      .sort({ purchasedAt: -1 });
    res.json(purchases);
  } catch (err) {
    sendError(res, err);
  }
};
