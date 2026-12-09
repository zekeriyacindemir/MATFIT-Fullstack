const MembershipPackage = require("../models/MembershipPackage");

exports.createPackage = async (req, res) => {
  try {
    const pkg = new MembershipPackage(req.body);
    await pkg.save();
    res.status(201).json(pkg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllPackages = async (req, res) => {
  try {
    const packages = await MembershipPackage.find();
    res.json(packages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePackage = async (req, res) => {
  try {
    const pkg = await MembershipPackage.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after" }
    );
    if (!pkg) return res.status(404).json({ error: "Paket bulunamadı" });
    res.json(pkg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deletePackage = async (req, res) => {
  try {
    const pkg = await MembershipPackage.findByIdAndDelete(req.params.id);
    if (!pkg) return res.status(404).json({ error: "Paket bulunamadı" });
    res.json({ message: "Paket silindi" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
