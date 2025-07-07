const Comment = require("../models/Comment");

// Yeni yorum oluştur
exports.createComment = async (req, res) => {
  try {
    const { productId, commentText, rating } = req.body;
    const comment = new Comment({
      productId,
      userId: req.user._id,
      commentText,
      rating,
    });
    await comment.save();
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Belirli bir ürüne ait yorumları getir
exports.getCommentsByProductId = async (req, res) => {
  try {
    const comments = await Comment.find({
      productId: req.params.productId,
    }).populate("userId", "username email");
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};

// Yorumu sil (sadece yorumu yazan kullanıcı veya admin)
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Yorum bulunamadı." });
    if (
      comment.userId.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }
    await comment.deleteOne();
    res.json({ message: "Yorum silindi." });
  } catch (err) {
    res.status(500).json({ message: "Sunucu hatası", error: err.message });
  }
};
