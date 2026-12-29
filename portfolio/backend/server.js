require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const contactRoutes = require("./routes/contact");
const adminRoutes = require("./routes/admin");
const projectRoutes = require("./routes/projects");
const contentRoutes = require("./routes/content");
const aiRoutes = require("./routes/ai");
const resumeRoutes = require("./routes/resume");
const sanitize = require("./middleware/sanitize");

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI;

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5500" }));
app.use(express.json({ limit: "16kb" }));
app.use(sanitize);
app.use("/api/contact", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many messages submitted. Please try again later." }
}));

app.use("/api/admin", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again later." }
}));

app.use("/api/ai", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many assistant requests. Please try again later." }
}));

app.use("/api/resume/analyze", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many resume analyses. Please try again later." }
}));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

app.use("/api/contact", contactRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/resume/analyze", resumeRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((error, req, res, next) => {
  console.error(error);
  const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
  res.status(status).json({
    error: status === 400 ? "The submitted message is invalid." : "An unexpected server error occurred."
  });
});

async function start() {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required. Copy backend/.env.example to backend/.env.");
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000
  });
  const server = app.listen(port, () => {
    console.log(`Portfolio API listening on http://localhost:${port}`);
  });

  const shutdown = async signal => {
    console.log(`${signal} received. Closing database and server connections.`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

if (require.main === module) {
  start().catch(error => {
    console.error(error.message);
    process.exit(1);
  });
}

module.exports = app;
