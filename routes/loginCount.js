const express = require("express");
const router = express.Router();
const redisClient = require("../redis");
const auth = require("../middleware/auth");
const verifyAdmin = require("../middleware/verifyAdmin");

router.get("/", auth, verifyAdmin, async (req, res) => {
  try {
    const count = await redisClient.get("loginCount");
    res.json({ loginCount: Number(count) || 0 });
  } catch (err) {
    res.status(500).json({ error: "Redis hatası", detail: err.message });
  }
});

module.exports = router;
