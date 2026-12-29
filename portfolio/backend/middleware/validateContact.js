function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateContact(req, res, next) {
  const { name, email, subject, message } = req.body || {};
  const errors = [];

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    errors.push("Name must contain 2 to 80 characters.");
  }
  if (!isValidEmail(email) || email.trim().length > 120) {
    errors.push("Please provide a valid email address.");
  }
  if (typeof subject !== "string" || subject.trim().length < 2 || subject.trim().length > 120) {
    errors.push("Subject must contain 2 to 120 characters.");
  }
  if (typeof message !== "string" || message.trim().length < 10 || message.trim().length > 2000) {
    errors.push("Message must contain 10 to 2000 characters.");
  }

  if (errors.length) {
    return res.status(400).json({ error: "Validation failed.", details: errors });
  }

  req.validatedContact = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim()
  };
  next();
}

module.exports = validateContact;
