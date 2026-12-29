const mongoose = require("mongoose");

const achievementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500, default: "" },
  category: { type: String, trim: true, maxlength: 80, default: "Achievement" },
  date: { type: String, trim: true, maxlength: 40, default: "" },
  updatedAt: { type: Date, default: Date.now }
}, { versionKey: false });

module.exports = mongoose.model("Achievement", achievementSchema);
