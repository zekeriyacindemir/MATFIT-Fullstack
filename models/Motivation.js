const mongoose = require("mongoose");

const MotivationSchema = new mongoose.Schema({
  text: { type: String, required: true },
});

module.exports = mongoose.model("Motivation", MotivationSchema);
