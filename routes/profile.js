const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

// Giriş yapmış kullanıcının profilini getir
router.get("/me", auth, profileController.getMyProfile);
// Profil bilgilerini güncelle
router.put("/me", auth, profileController.updateMyProfile);
// Şifre güncelle
router.put("/me/password", auth, profileController.changePassword);
// Profil resmi yükle
router.post(
  "/me/picture",
  auth,
  upload.single("profilePic"),
  profileController.uploadProfilePicture
);
// Profil resmini kaldır
router.delete("/me/picture", auth, profileController.deleteProfilePicture);

module.exports = router;
