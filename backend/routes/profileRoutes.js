// backend/routes/profileRoutes.js
const express  = require("express");
const { body } = require("express-validator");
const { getProfile, upsertProfile } = require("../controllers/profileController");
const { protect } = require("../middleware/auth");
const validate   = require("../middleware/validate");

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// GET /api/profile
router.get("/", getProfile);

// POST /api/profile  (create or update)
router.post(
  "/",
  [
    body("cgpa")
      .isFloat({ min: 0, max: 10 })
      .withMessage("CGPA must be a number between 0 and 10"),
    body("branch")
      .trim().notEmpty()
      .withMessage("Branch is required"),
    body("skills")
      .optional(),
    body("graduation_year")
      .optional()
      .isInt({ min: 2000, max: 2035 })
      .withMessage("Invalid graduation year"),
  ],
  validate,
  upsertProfile
);

module.exports = router;
