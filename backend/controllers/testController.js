// backend/controllers/testController.js
// Controllers hold the actual logic for each route.
// Keeping logic out of route files makes code easier to maintain and test.

const pool = require("../config/db");

// Handler for GET /api/test
const getBackendStatus = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend working",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
};

// Handler for GET /api/test/db
// Queries the users table to confirm DB connectivity
const getDatabaseStatus = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, created_at FROM users ORDER BY created_at DESC"
    );

    res.status(200).json({
      success: true,
      message: "Database connected and query successful",
      rowCount: result.rowCount,
      users: result.rows,
    });
  } catch (error) {
    console.error("Database query error:", error.message);
    res.status(500).json({
      success: false,
      message: "Database query failed",
      error: error.message,
    });
  }
};

module.exports = { getBackendStatus, getDatabaseStatus };
