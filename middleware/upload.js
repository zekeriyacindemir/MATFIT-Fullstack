const multer = require("multer");
const path = require("path");

const ALLOWED = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // Uzantı kullanıcının dosya adından değil, doğrulanmış türden gelir
    const ext = ALLOWED[file.mimetype] || path.extname(file.originalname);
    cb(null, req.user._id + "_profile" + ext);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED[file.mimetype]) {
    cb(null, true);
  } else {
    const err = new Error("Sadece JPG, PNG, WEBP veya GIF yükleyebilirsiniz.");
    err.status = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});

module.exports = upload;
