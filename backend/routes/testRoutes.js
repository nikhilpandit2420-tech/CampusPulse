// backend/routes/testRoutes.js
// Simple test routes to verify the backend and database are working.
// These can be removed once you confirm everything is connected.

const express = require("express");
const router = express.Router();
const { getBackendStatus, getDatabaseStatus } = require("../controllers/testController");

// GET /api/test → Simple backend health check
router.get("/", getBackendStatus);

// GET /api/test/db → Check database connectivity + fetch users
router.get("/db", getDatabaseStatus);

module.exports = router;
