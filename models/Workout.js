const mongoose = require("mongoose");

const WorkoutSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  duration: {
    type: Number, // dakika cinsinden
  },
  level: {
    type: String,
    enum: ["beginner", "intermediate", "advanced"],
  },
  videoUrl: {
    type: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

WorkoutSchema.index({ title: 1 });

module.exports = mongoose.model("Workout", WorkoutSchema);
