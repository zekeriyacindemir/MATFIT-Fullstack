const mongoose = require("mongoose");

const MembershipSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  packageId: { type: mongoose.Schema.Types.ObjectId, ref: "MembershipPackage" },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ["active", "cancelled", "expired"],
    default: "active",
  },
  createdAt: { type: Date, default: Date.now },
});

MembershipSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model("Membership", MembershipSchema);
