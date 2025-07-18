const User = require("../models/User");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

// GET /api/profile/me
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// PUT /api/profile/me
exports.updateMyProfile = async (req, res) => {
  try {
    const { username, email, phone, hedef, tercihler } = req.body;
    const user = await User.findById(req.user._id);
    if (!user)
      return res.status(404).json({ message: "Kullanıcı bulunamadı." });
    if (username) user.username = username;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (hedef !== undefined) user.hedef = hedef;
    if (tercihler !== undefined) user.tercihler = tercihler;
    await user.save();
    res.json({ message: "Profil güncellendi.", user });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// PUT /api/profile/me/password
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!user)
      return res.status(404).json({ message: "Kullanıcı bulunamadı." });
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Eski şifre yanlış." });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ message: "Şifre güncellendi." });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// POST /api/profile/me/picture
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "Dosya yüklenmedi." });
    const user = await User.findById(req.user._id);
    // Eski profil resmini sil
    if (user.profilePic) {
      const oldPath = path.join(__dirname, "../", user.profilePic);
      fs.unlink(oldPath, (err) => {
        // Dosya yoksa hata verse de önemli değil, loglayabiliriz
        if (err && err.code !== "ENOENT") {
          console.error("Eski profil resmi silinemedi:", err);
        }
      });
    }
    user.profilePic = `/uploads/${req.file.filename}`;
    await user.save();
    res.json({
      message: "Profil resmi yüklendi.",
      profilePic: user.profilePic,
    });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// DELETE /api/profile/me/picture
exports.deleteProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.profilePic = "";
    await user.save();
    res.json({ message: "Profil resmi kaldırıldı." });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};
