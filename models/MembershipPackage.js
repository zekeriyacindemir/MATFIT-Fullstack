const mongoose = require("mongoose");

const MembershipPackageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  packageType: {
    type: String,
    enum: ["monthly", "quarterly", "yearly"],
    required: true,
  },
  price: { type: Number, required: true },
  durationDays: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("MembershipPackage", MembershipPackageSchema);
