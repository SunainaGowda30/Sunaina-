const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AdminAccount = require("../models/AdminAccount");
const ContactMessage = require("../models/ContactMessage");
const authenticateAdmin = require("../middleware/authenticateAdmin");

const router = express.Router();

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const admin = await AdminAccount.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = jwt.sign(
      { sub: admin._id.toString(), role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );
    return res.json({ token, expiresIn: 7200 });
  } catch (error) {
    next(error);
  }
});

router.get("/messages", authenticateAdmin, async (req, res, next) => {
  try {
    const messages = await ContactMessage.find()
      .sort({ submittedAt: -1 })
      .select("-__v")
      .lean();
    return res.json({ messages });
  } catch (error) {
    next(error);
  }
});

router.delete("/messages/:id", authenticateAdmin, async (req, res, next) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ error: "Message not found." });
    }
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
