require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const AdminAccount = require("./models/AdminAccount");

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!process.env.MONGODB_URI || !email || !password) {
    throw new Error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);
  await AdminAccount.findOneAndUpdate(
    { email: email.trim().toLowerCase() },
    { email: email.trim().toLowerCase(), passwordHash },
    { upsert: true, runValidators: true }
  );
  console.log("Admin account created or updated.");
  await mongoose.disconnect();
}

createAdmin().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
