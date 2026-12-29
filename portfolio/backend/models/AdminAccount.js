const mongoose = require("mongoose");

const adminAccountSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}, { versionKey: false });

module.exports = mongoose.model("AdminAccount", adminAccountSchema);
