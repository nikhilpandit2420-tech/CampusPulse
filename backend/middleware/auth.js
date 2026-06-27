// backend/middleware/auth.js
// Protects routes by verifying the JWT token sent in Authorization header.
// Usage: router.get("/protected", protect, controller)
// Role guard: router.post("/faculty-only", protect, requireRole("faculty"), controller)

const jwt = require("jsonwebtoken");
const pool = require("../config/db");

// ── protect ───────────────────────────────────────────────────────────────────
// Verifies JWT and attaches the user object to req.user
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again.",
      });
    }

    // Fetch fresh user data from DB (ensures user still exists & role is current)
    const result = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [decoded.id]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    req.user = result.rows[0]; // { id, name, email, role }
    next();
  } catch (error) {
    console.error("[Auth Middleware Error]", error.message);
    res.status(500).json({ success: false, message: "Authentication error." });
  }
};

// ── requireRole ───────────────────────────────────────────────────────────────
// Must be used AFTER `protect`. Restricts route to a specific role.
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Only ${roles.join(" or ")} can perform this action.`,
      });
    }
    next();
  };
};

module.exports = { protect, requireRole };
