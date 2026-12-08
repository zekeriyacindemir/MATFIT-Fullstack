const User = require("../models/User");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");
const { sendError } = require("../utils/errors");

const removeFile = (relPath) => {
  if (!relPath || !relPath.startsWith("/uploads/")) return;
  const abs = path.join(__dirname, "..", relPath);
  fs.unlink(abs, (err) => {
    if (err && err.code !== "ENOENT")
      console.error("Eski profil resmi silinemedi:", err.message);
  });
};

// GET /api/profile/me
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (err) {
    sendError(res, err);
  }
};

// PUT /api/profile/me
exports.updateMyProfile = async (req, res) => {
  try {
    const { username, email, phone, hedef, tercihler } = req.body;
    const user = await User.findById(req.user._id);
    if (!user)
      return res.status(404).json({ message: "Kullanıcı bulunamadı." });
    if (username) user.username = String(username).trim();
    if (email) user.email = String(email).trim();
    if (phone) user.phone = String(phone).trim();
    if (hedef !== undefined) user.hedef = String(hedef).slice(0, 300);
    if (tercihler !== undefined) user.tercihler = String(tercihler).slice(0, 300);
    await user.save();
    const safe = user.toObject();
    delete safe.password;
    res.json({ message: "Profil güncellendi.", user: safe });
  } catch (err) {
    sendError(res, err);
  }
};

// PUT /api/profile/me/password
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword)
      return res
        .status(400)
        .json({ message: "Eski ve yeni şifre zorunludur." });
    if (String(newPassword).length < 6)
      return res
        .status(400)
        .json({ message: "Yeni şifre en az 6 karakter olmalı." });
    const user = await User.findById(req.user._id);
    if (!user)
      return res.status(404).json({ message: "Kullanıcı bulunamadı." });
    const isMatch = await bcrypt.compare(String(oldPassword), user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Eski şifre yanlış." });
    user.password = await bcrypt.hash(String(newPassword), 10);
    await user.save();
    res.json({ message: "Şifre güncellendi." });
  } catch (err) {
    sendError(res, err);
  }
};

// POST /api/profile/me/picture
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "Dosya yüklenmedi." });
    const user = await User.findById(req.user._id);
    const newPath = `/uploads/${req.file.filename}`;
    // Uzantı değiştiyse eski dosyayı sil (aynı ad ise üzerine yazıldı)
    if (user.profilePic && user.profilePic !== newPath)
      removeFile(user.profilePic);
    user.profilePic = newPath;
    await user.save();
    res.json({
      message: "Profil resmi yüklendi.",
      // Tarayıcı önbelleğini kırmak için sürüm parametresi
      profilePic: `${newPath}?v=${Date.now()}`,
    });
  } catch (err) {
    sendError(res, err);
  }
};

// DELETE /api/profile/me/picture
exports.deleteProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    removeFile(user.profilePic);
    user.profilePic = "";
    await user.save();
    res.json({ message: "Profil resmi kaldırıldı." });
  } catch (err) {
    sendError(res, err);
  }
};
