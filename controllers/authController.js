const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const redisClient = require("../redis");
const rabbitMQService = require("../rabbitmq");
const { sendError } = require("../utils/errors");

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const PHONE_RE = /^\d{10,15}$/;

const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  phone: user.phone,
  profilePic: user.profilePic,
  role: user.role,
  balance: user.balance,
});

exports.register = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim();
    const phone = String(req.body.phone || "").trim();
    const password = String(req.body.password || "");

    // Şifre hashlenmeden önce doğrulanmalı (hash her zaman uzun olur)
    if (username.length < 3 || username.length > 30)
      return res
        .status(400)
        .json({ message: "Kullanıcı adı 3-30 karakter olmalı." });
    if (!EMAIL_RE.test(email))
      return res.status(400).json({ message: "Geçerli bir e-posta giriniz." });
    if (!PHONE_RE.test(phone))
      return res
        .status(400)
        .json({ message: "Telefon 10-15 haneli rakamlardan oluşmalı." });
    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "Şifre en az 6 karakter olmalı." });

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Kullanıcı adı veya e-posta zaten kayıtlı." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      phone,
    });

    // RabbitMQ'ya yeni kullanıcı mesajı gönder (başarısız olsa da kayıt bozulmaz)
    rabbitMQService
      .sendMessage({
        type: "user_registration",
        userId: user._id,
        username: user.username,
        email: user.email,
        timestamp: new Date().toISOString(),
        message: `Yeni kullanıcı kayıt oldu: ${username} (${email})`,
      })
      .catch((err) => console.error("RabbitMQ mesaj gönderme hatası:", err));

    res.status(201).json({ message: "Kayıt başarılı." });
  } catch (err) {
    sendError(res, err);
  }
};

exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim();
    const password = String(req.body.password || "");
    if (!email || !password)
      return res.status(400).json({ message: "E-posta ve şifre zorunlu." });

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Geçersiz e-posta veya şifre." });
    }
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    try {
      await redisClient.incr("loginCount");
    } catch (err) {
      console.error("Redis loginCount artırılamadı:", err.message);
    }
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    sendError(res, err);
  }
};
