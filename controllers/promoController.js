const PromoCode = require("../models/PromoCode");

exports.createPromo = async (req, res) => {
  try {
    const promo = new PromoCode(req.body);
    await promo.save();
    res.status(201).json(promo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllPromos = async (req, res) => {
  try {
    const promos = await PromoCode.find();
    res.json(promos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPromoByCode = async (req, res) => {
  try {
    const promo = await PromoCode.findOne({
      code: req.params.code.toUpperCase(),
    });
    if (!promo) return res.status(404).json({ error: "Promo code not found" });
    res.json(promo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deletePromo = async (req, res) => {
  try {
    const promo = await PromoCode.findByIdAndDelete(req.params.id);
    if (!promo) return res.status(404).json({ error: "Promo code not found" });
    res.json({ message: "Promo code deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
