const Membership = require("../models/Membership");

exports.createMembership = async (req, res) => {
  try {
    // Paket süresine göre endDate hesaplama
    const { userId, packageType } = req.body;
    let endDate = new Date();

    switch (packageType) {
      case "monthly":
        endDate.setMonth(endDate.getMonth() + 1);
        break;
      case "quarterly":
        endDate.setMonth(endDate.getMonth() + 3);
        break;
      case "yearly":
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
      default:
        return res.status(400).json({ error: "Geçersiz paket tipi" });
    }

    const membership = new Membership({
      userId,
      packageType,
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

    res.json({ message: "Üyeliğiniz başarıyla iptal edildi", membership });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
