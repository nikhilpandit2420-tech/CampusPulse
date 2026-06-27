// backend/routes/jobRoutes.js
const express  = require("express");
const { body } = require("express-validator");
const {
  getAllJobs, getJobById, createJob, getMyPosts, getApplicants,
} = require("../controllers/jobController");
const { protect, requireRole } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.use(protect); // All job routes require login

// GET /api/jobs           — All authenticated users
router.get("/", getAllJobs);

// GET /api/jobs/my-posts  — Faculty only
router.get("/my-posts", requireRole("faculty"), getMyPosts);

// GET /api/jobs/:id       — Single job
router.get("/:id", getJobById);

// GET /api/jobs/:id/applicants — Faculty only
router.get("/:id/applicants", requireRole("faculty"), getApplicants);

// POST /api/jobs          — Faculty only
router.post(
  "/",
  requireRole("faculty"),
  [
    body("title").trim().notEmpty().withMessage("Job title is required"),
    body("company_name").trim().notEmpty().withMessage("Company name is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
    body("eligibility_cgpa")
      .isFloat({ min: 0, max: 10 })
      .withMessage("Eligibility CGPA must be 0–10"),
    body("deadline")
      .isDate()
      .withMessage("Valid deadline date is required"),
    body("eligible_branches")
      .optional(),
  ],
  validate,
  createJob
);

module.exports = router;
