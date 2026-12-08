const express = require("express");
const router = express.Router();
const {
  createReservation,
  getAllReservations,
  getReservationById,
  updateReservation,
  deleteReservation,
  getMyReservations,
} = require("../controllers/reservationController");
const verifyToken = require("../middleware/auth");

router.post("/", verifyToken, createReservation);
router.get("/", verifyToken, getAllReservations);
router.get("/my", verifyToken, getMyReservations);
router.get("/:id", verifyToken, getReservationById);
router.put("/:id", verifyToken, updateReservation);
router.delete("/:id", verifyToken, deleteReservation);

module.exports = router;
