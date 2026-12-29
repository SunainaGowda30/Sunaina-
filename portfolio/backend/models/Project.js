const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  summary: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  technologies: [{
    type: String,
    trim: true,
    maxlength: 80
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 80
  }],
  details: {
    problem: { type: String, trim: true, maxlength: 2000 },
    solution: { type: String, trim: true, maxlength: 2000 },
    objectives: { type: String, trim: true, maxlength: 2000 },
    contribution: { type: String, trim: true, maxlength: 2000 }
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}, { versionKey: false });

module.exports = mongoose.model("Project", projectSchema);
