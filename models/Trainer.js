const mongoose = require("mongoose");

const TrainerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  bio: {
    type: String,
    default: "",
  },
  specialties: {
    type: [String],
    default: [],
  },
  experience: {
    type: Number,
    default: 0,
  },
  certificates: {
    type: [String],
    default: [],
  },
  imageUrl: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

TrainerSchema.index({ name: 1 });

module.exports = mongoose.model("Trainer", TrainerSchema);
