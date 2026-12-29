const express = require("express");
const Skill = require("../models/Skill");
const Achievement = require("../models/Achievement");
const authenticateAdmin = require("../middleware/authenticateAdmin");

const router = express.Router();

function crudRoutes(Model, name) {
  router.get(`/${name}`, async (req, res, next) => {
    try {
      const items = await Model.find().sort({ order: 1, createdAt: 1 }).lean();
      res.json({ [name]: items });
    } catch (error) {
      next(error);
    }
  });

  router.post(`/${name}`, authenticateAdmin, async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      res.status(201).json({ [name]: item });
    } catch (error) {
      next(error);
    }
  });

  router.put(`/${name}/:id`, authenticateAdmin, async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(
        req.params.id,
        { ...req.body, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ error: `${name} not found.` });
      res.json({ [name]: item });
    } catch (error) {
      next(error);
    }
  });

  router.delete(`/${name}/:id`, authenticateAdmin, async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ error: `${name} not found.` });
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });
}

crudRoutes(Skill, "skills");
crudRoutes(Achievement, "achievements");

module.exports = router;
