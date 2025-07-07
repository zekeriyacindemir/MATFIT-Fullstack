const express = require("express");
const router = express.Router();
const rabbitMQService = require("../rabbitmq");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

// Admin için: RabbitMQ'daki mesajları getir
router.get("/messages", auth, verifyAdmin, async (req, res) => {
  try {
    const messages = await rabbitMQService.getMessages();
    res.json({
      messageCount: messages.length,
      messages: messages,
    });
  } catch (err) {
    res
      .status(500)
      .json({ error: "RabbitMQ mesaj alma hatası", detail: err.message });
  }
});

// Admin için: RabbitMQ'daki mesaj sayısını getir
router.get("/message-count", auth, verifyAdmin, async (req, res) => {
  try {
    const count = await rabbitMQService.getMessageCount();
    res.json({ messageCount: count });
  } catch (err) {
    res
      .status(500)
      .json({
        error: "RabbitMQ mesaj sayısı alma hatası",
        detail: err.message,
      });
  }
});

module.exports = router;
