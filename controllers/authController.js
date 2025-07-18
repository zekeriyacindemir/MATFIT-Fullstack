const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const redisClient = require("../redis");
const rabbitMQService = require("../rabbitmq");

exports.register = async (req, res) => {
  try {
    const { username, email, password, phone } = req.body;
    // Email veya username daha önce alınmış mı kontrolü
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Kullanıcı adı veya email zaten kayıtlı." });
    }
    // Şifreyi hashle
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    // Yeni kullanıcı oluştur
    const user = new User({
      username,
      email,
      password: hashedPassword,
      phone,
    });
    await user.save();

    // RabbitMQ'ya yeni kullanıcı mesajı gönder
    try {
      await rabbitMQService.sendMessage({
        type: "user_registration",
        userId: user._id,
        username: user.username,
        email: user.email,
        timestamp: new Date().toISOString(),
        message: `Yeni kullanıcı kayıt oldu: ${username} (${email})`,
      });
    } catch (err) {
      console.error("RabbitMQ mesaj gönderme hatası:", err);
    }

    res.status(201).json({ message: "Kayıt başarılı." });
  } catch (err) {
    console.error("REGISTER ERROR:", err, JSON.stringify(err));
    res
      .status(500)
      .json({
        message: "Sunucu hatası",
        error: err?.message || "Bilinmeyen hata",
      });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Geçersiz email veya şifre." });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Geçersiz email veya şifre." });
    }
    // JWT token oluştur
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    // Redis login sayaç artır
    try {
      await redisClient.incr("loginCount");
    } catch (err) {
      console.error("Redis loginCount artırılamadı:", err);
    }
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        profilePic: user.profilePic,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};
