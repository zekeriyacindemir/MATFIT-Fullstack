const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const auth = require("../middleware/auth");

// Yorum oluştur (korumalı)
router.post("/", auth, commentController.createComment);
// Belirli ürüne ait yorumları getir (herkese açık)
router.get("/:productId", commentController.getCommentsByProductId);
// Yorumu sil (korumalı)
router.delete("/:commentId", auth, commentController.deleteComment);

module.exports = router;
