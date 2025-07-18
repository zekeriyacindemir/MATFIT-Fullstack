const Membership = require("../models/Membership");
const MembershipPackage = require("../models/MembershipPackage");
const User = require("../models/User");

exports.createMembership = async (req, res) => {
  try {
    // Yeni mantık: packageId ile satın alma
    const { packageId } = req.body;
    const userId = req.user._id || req.body.userId;
    if (packageId) {
      const pkg = await MembershipPackage.findById(packageId);
      if (!pkg || !pkg.isActive) {
        return res
          .status(404)
          .json({ error: "Paket bulunamadı veya aktif değil." });
      }
      const user = await User.findById(userId);
      if (!user)
        return res.status(404).json({ error: "Kullanıcı bulunamadı." });
      if (user.balance < pkg.price) {
        return res.status(400).json({ error: "Yetersiz bakiye." });
      }
      // Bakiye düş
      user.balance -= pkg.price;
      await user.save();
      // Üyelik süresi hesapla
      let endDate = new Date();
      endDate.setDate(endDate.getDate() + pkg.durationDays);
      const membership = new Membership({
        userId,
        startDate: new Date(),
        endDate,
        status: "active",
      });
      await membership.save();
      return res.status(201).json({ membership, balance: user.balance });
    }
    // Eski mantık: durationDays ile üyelik oluşturma (geriye dönük uyumluluk)
    const { userId: oldUserId, durationDays } = req.body;
    let endDate = new Date();
    if (!durationDays || typeof durationDays !== "number") {
      return res.status(400).json({ error: "Süre (gün) eksik veya hatalı!" });
    }
    endDate.setDate(endDate.getDate() + durationDays);
    const membership = new Membership({
      userId: oldUserId,
      startDate: new Date(),
      endDate,
      status: "active",
    });
    await membership.save();
    res.status(201).json(membership);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getMembershipByUser = async (req, res) => {
  try {
    const memberships = await Membership.find({ userId: req.params.userId });
    res.json(memberships);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.cancelMembership = async (req, res) => {
  try {
    const membership = await Membership.findById(req.params.id);
    if (!membership)
      return res.status(404).json({ error: "Üyelik bulunamadı" });

    membership.status = "cancelled";
    await membership.save();

    res.json({ message: "Üyelik iptal edildi", membership });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.cancelMyMembership = async (req, res) => {
  try {
    // Kullanıcı kendi üyeliğini iptal edecek
    const membership = await Membership.findOne({
      userId: req.user.id,
      status: "active",
    });
    if (!membership)
      return res.status(404).json({ error: "Aktif üyeliğiniz bulunamadı" });

    membership.status = "cancelled";
    await membership.save();

    // Kalan süre hesapla
    const now = new Date();
    const endDate = new Date(membership.endDate);
    let kalanGun = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
    if (kalanGun < 0) kalanGun = 0;

    res.json({
      message: `Üyeliğiniz başarıyla iptal edildi. Kalan süreniz: ${kalanGun} gün. Üyelik bitiş tarihi: ${endDate.toLocaleDateString(
        "tr-TR"
      )}`,
      membership,
      kalanGun,
      bitisTarihi: endDate.toLocaleDateString("tr-TR"),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
