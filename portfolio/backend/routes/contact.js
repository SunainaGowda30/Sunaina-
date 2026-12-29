const express = require("express");
const ContactMessage = require("../models/ContactMessage");
const validateContact = require("../middleware/validateContact");

const router = express.Router();

router.post("/", validateContact, async (req, res, next) => {
  try {
    await ContactMessage.create(req.validatedContact);
    return res.status(201).json({
      message: "Thank you! Your message has been received."
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
