const User = require("../models/User");

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

exports.addBalance = async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000)
      return res.status(400).json({ error: "Geçerli bir miktar giriniz." });
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { $inc: { balance: amount } },
      { returnDocument: "after" }
    );
    if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı." });
    res.json({ message: "Bakiye başarıyla eklendi.", balance: user.balance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
