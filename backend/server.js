// backend/server.js
require("dotenv").config();

const express = require("express");
const cors    = require("cors");

const errorHandler      = require("./middleware/errorHandler");
const authRoutes        = require("./routes/authRoutes");
const profileRoutes     = require("./routes/profileRoutes");
const jobRoutes         = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({
  origin:      process.env.CLIENT_URL || "http://localhost:5173",
  methods:     ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (dev only)
if (process.env.NODE_ENV === "development") {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.get("/", (_req, res) =>
  res.json({ message: "Campus Placement API v1 🚀", status: "running" })
);

app.use("/api/auth",         authRoutes);
app.use("/api/profile",      profileRoutes);
app.use("/api/jobs",         jobRoutes);
app.use("/api/applications", applicationRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("─────────────────────────────────────────────");
  console.log(`🎓  Campus Placement Platform  —  Phase 1`);
  console.log(`🚀  http://localhost:${PORT}`);
  console.log(`🌍  ENV: ${process.env.NODE_ENV}`);
  console.log("─────────────────────────────────────────────");
});
