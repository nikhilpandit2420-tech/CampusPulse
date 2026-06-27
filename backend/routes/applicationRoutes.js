// backend/routes/applicationRoutes.js
const express  = require("express");
const { body } = require("express-validator");
const {
  applyToJob, getMyApplications, updateApplicationStatus,
} = require("../controllers/applicationController");
const { protect, requireRole } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.use(protect);

// GET  /api/applications         — Student: my applications
router.get("/", requireRole("student"), getMyApplications);

// POST /api/applications/apply   — Student: apply to a job
router.post(
  "/apply",
  requireRole("student"),
  [
    body("job_id").notEmpty().withMessage("job_id is required"),
    body("cover_note").optional().isString(),
  ],
  validate,
  applyToJob
);

// PATCH /api/applications/:id/status — Faculty: update status
router.patch(
  "/:id/status",
  requireRole("faculty"),
  [
    body("status")
      .isIn(["Applied", "Shortlisted", "Interview", "Selected", "Rejected"])
      .withMessage("Invalid status"),
  ],
  validate,
  updateApplicationStatus
);

module.exports = router;
