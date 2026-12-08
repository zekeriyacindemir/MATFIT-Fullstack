// Mongoose/Mongo hatalarını anlamlı HTTP cevaplarına çevirir
exports.sendError = (res, err, fallback = "Sunucu hatası") => {
  if (err && err.name === "CastError") {
    return res.status(400).json({ message: "Geçersiz kimlik (id) değeri." });
  }
  if (err && err.name === "ValidationError") {
    const first = Object.values(err.errors || {})[0];
    return res
      .status(400)
      .json({ message: (first && first.message) || "Geçersiz veri." });
  }
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    const label =
      field === "email"
        ? "Bu e-posta"
        : field === "username"
        ? "Bu kullanıcı adı"
        : "Bu kayıt";
    return res.status(400).json({ message: `${label} zaten kullanılıyor.` });
  }
  console.error(err);
  return res.status(500).json({ message: fallback });
};

exports.isOwnerOrAdmin = (req, ownerId) =>
  req.user.role === "admin" ||
  (ownerId && ownerId.toString() === req.user._id.toString());

// Kullanıcı girdisini düzenli ifadede güvenle kullanmak için kaçışla
exports.escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
