const express = require("express");
const Project = require("../models/Project");
const authenticateAdmin = require("../middleware/authenticateAdmin");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find().sort({ createdAt: 1 }).select("-__v").lean();
    return res.json({ projects });
  } catch (error) {
    next(error);
  }
});

router.post("/", authenticateAdmin, async (req, res, next) => {
  try {
    const project = await Project.create(req.body);
    return res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", authenticateAdmin, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }
    return res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", authenticateAdmin, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
