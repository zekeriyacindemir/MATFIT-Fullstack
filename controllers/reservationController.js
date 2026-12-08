const Reservation = require("../models/Reservation");
const Trainer = require("../models/Trainer");
const { sendError, isOwnerOrAdmin } = require("../utils/errors");

const populate = (q) =>
  q
    .populate("userId", "username email")
    .populate("trainerId", "name specialties imageUrl");

exports.createReservation = async (req, res) => {
  try {
    const { trainerId, date } = req.body;
    const when = new Date(date);
    if (!trainerId || isNaN(when.getTime()))
      return res.status(400).json({ error: "Antrenör ve tarih zorunlu." });
    if (when < new Date())
      return res
        .status(400)
        .json({ error: "Geçmiş bir tarihe randevu alınamaz." });

    const trainer = await Trainer.findById(trainerId);
    if (!trainer) return res.status(404).json({ error: "Antrenör bulunamadı." });

    // Aynı antrenörün aynı saatte başka randevusu var mı?
    const hourStart = new Date(when);
    hourStart.setMinutes(0, 0, 0);
    const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
    const clash = await Reservation.findOne({
      trainerId,
      status: { $ne: "cancelled" },
      date: { $gte: hourStart, $lt: hourEnd },
    });
    if (clash)
      return res
        .status(400)
        .json({ error: "Bu saat dolu, lütfen başka bir saat seçin." });

    // Kullanıcı kimliği her zaman token'dan alınır (başkası adına randevu yok)
    const reservation = await Reservation.create({
      userId: req.user._id,
      trainerId,
      date: when,
    });
    res.status(201).json(await populate(Reservation.findById(reservation._id)));
  } catch (err) {
    sendError(res, err);
  }
};

// Admin hepsini, diğer kullanıcılar sadece kendi randevularını görür
exports.getAllReservations = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user._id };
    res.json(await populate(Reservation.find(filter).sort({ date: -1 })));
  } catch (err) {
    sendError(res, err);
  }
};

exports.getMyReservations = async (req, res) => {
  try {
    res.json(
      await populate(Reservation.find({ userId: req.user._id }).sort({ date: -1 }))
    );
  } catch (err) {
    sendError(res, err);
  }
};

exports.getReservationById = async (req, res) => {
  try {
    const reservation = await populate(Reservation.findById(req.params.id));
    if (!reservation)
      return res.status(404).json({ error: "Randevu bulunamadı" });
    if (!isOwnerOrAdmin(req, reservation.userId && reservation.userId._id))
      return res.status(403).json({ error: "Bu işlem için yetkiniz yok." });
    res.json(reservation);
  } catch (err) {
    sendError(res, err);
  }
};

exports.updateReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation)
      return res.status(404).json({ error: "Randevu bulunamadı" });
    if (!isOwnerOrAdmin(req, reservation.userId))
      return res.status(403).json({ error: "Bu işlem için yetkiniz yok." });

    if (req.user.role === "admin") {
      const { date, status } = req.body;
      if (date) reservation.date = date;
      if (status) reservation.status = status;
    } else {
      // Normal kullanıcı yalnızca iptal edebilir
      if (req.body.status !== "cancelled")
        return res
          .status(403)
          .json({ error: "Randevunuzu yalnızca iptal edebilirsiniz." });
      reservation.status = "cancelled";
    }
    await reservation.save();
    res.json(reservation);
  } catch (err) {
    sendError(res, err);
  }
};

exports.deleteReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation)
      return res.status(404).json({ error: "Randevu bulunamadı" });
    if (!isOwnerOrAdmin(req, reservation.userId))
      return res.status(403).json({ error: "Bu işlem için yetkiniz yok." });
    await reservation.deleteOne();
    res.json({ message: "Randevu silindi" });
  } catch (err) {
    sendError(res, err);
  }
};
