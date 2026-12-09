const Membership = require("../models/Membership");
const MembershipPackage = require("../models/MembershipPackage");
const User = require("../models/User");
const { sendError, isOwnerOrAdmin } = require("../utils/errors");

// Süresi dolmuş aktif üyelikleri "expired" olarak işaretle
const expireOld = (filter = {}) =>
  Membership.updateMany(
    { ...filter, status: "active", endDate: { $lt: new Date() } },
    { $set: { status: "expired" } }
  );

const daysLeft = (endDate) =>
  Math.max(0, Math.ceil((new Date(endDate) - new Date()) / 86400000));

exports.createMembership = async (req, res) => {
  try {
    const { packageId } = req.body;
    if (!packageId)
      return res.status(400).json({ error: "Paket seçilmedi." });

    const pkg = await MembershipPackage.findById(packageId);
    if (!pkg || !pkg.isActive) {
      return res
        .status(404)
        .json({ error: "Paket bulunamadı veya aktif değil." });
    }

    await expireOld({ userId: req.user._id });
    const current = await Membership.findOne({
      userId: req.user._id,
      status: "active",
    });
    if (current) {
      return res.status(400).json({
        error: `Zaten aktif bir üyeliğiniz var (${daysLeft(
          current.endDate
        )} gün kaldı).`,
      });
    }

    // Bakiye kontrolü ve düşümü tek atomik işlemde
    const user = await User.findOneAndUpdate(
      { _id: req.user._id, balance: { $gte: pkg.price } },
      { $inc: { balance: -pkg.price } },
      { returnDocument: "after" }
    );
    if (!user) return res.status(400).json({ error: "Yetersiz bakiye." });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + pkg.durationDays);
    try {
      const membership = await Membership.create({
        userId: user._id,
        packageId: pkg._id,
        startDate: new Date(),
        endDate,
        status: "active",
      });
      return res.status(201).json({ membership, balance: user.balance });
    } catch (e) {
      // Üyelik oluşturulamazsa bakiyeyi iade et
      await User.updateOne({ _id: user._id }, { $inc: { balance: pkg.price } });
      throw e;
    }
  } catch (err) {
    sendError(res, err);
  }
};

// GET /api/membership/my → aktif üyelik + geçmiş
exports.getMyMembership = async (req, res) => {
  try {
    await expireOld({ userId: req.user._id });
    const memberships = await Membership.find({ userId: req.user._id })
      .populate("packageId", "name price durationDays")
      .sort({ createdAt: -1 });
    const active = memberships.find((m) => m.status === "active") || null;
    res.json({
      active,
      daysLeft: active ? daysLeft(active.endDate) : 0,
      history: memberships,
    });
  } catch (err) {
    sendError(res, err);
  }
};

exports.getMembershipByUser = async (req, res) => {
  try {
    if (!isOwnerOrAdmin(req, req.params.userId))
      return res.status(403).json({ error: "Bu işlem için yetkiniz yok." });
    await expireOld({ userId: req.params.userId });
    const memberships = await Membership.find({
      userId: req.params.userId,
    }).populate("packageId", "name price durationDays");
    res.json(memberships);
  } catch (err) {
    sendError(res, err);
  }
};

exports.cancelMembership = async (req, res) => {
  try {
    const membership = await Membership.findById(req.params.id);
    if (!membership)
      return res.status(404).json({ error: "Üyelik bulunamadı" });
    if (!isOwnerOrAdmin(req, membership.userId))
      return res.status(403).json({ error: "Bu işlem için yetkiniz yok." });

    membership.status = "cancelled";
    await membership.save();
    res.json({ message: "Üyelik iptal edildi", membership });
  } catch (err) {
    sendError(res, err);
  }
};

exports.cancelMyMembership = async (req, res) => {
  try {
    await expireOld({ userId: req.user._id });
    const membership = await Membership.findOne({
      userId: req.user._id,
      status: "active",
    });
    if (!membership)
      return res.status(404).json({ error: "Aktif üyeliğiniz bulunamadı" });

    membership.status = "cancelled";
    await membership.save();

    const kalanGun = daysLeft(membership.endDate);
    const bitisTarihi = new Date(membership.endDate).toLocaleDateString(
      "tr-TR"
    );
    res.json({
      message: `Üyeliğiniz iptal edildi. Kalan süreniz: ${kalanGun} gün. Bitiş tarihi: ${bitisTarihi}`,
      membership,
      kalanGun,
      bitisTarihi,
    });
  } catch (err) {
    sendError(res, err);
  }
};
