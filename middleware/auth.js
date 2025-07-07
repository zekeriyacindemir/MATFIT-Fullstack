const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function (req, res, next) {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "Token bulunamadı, yetkisiz." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Kullanıcı bulunamadı." });
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Geçersiz token." });
  }
};
