// backend/controllers/applicationController.js
// Apply to jobs + view applications.

const ApplicationModel = require("../models/applicationModel");
const JobModel         = require("../models/jobModel");
const ProfileModel     = require("../models/profileModel");

// ── POST /api/applications/apply ─────────────────────────────────────────────
const applyToJob = async (req, res, next) => {
  try {
    const { job_id, cover_note } = req.body;

    // Verify job exists and is active
    const job = await JobModel.findById(job_id);
    if (!job || !job.is_active) {
      return res.status(404).json({ success: false, message: "Job not found or no longer active." });
    }

    // Check deadline
    if (new Date(job.deadline) < new Date()) {
      return res.status(400).json({ success: false, message: "Application deadline has passed." });
    }

    // Prevent duplicate applications
    const existing = await ApplicationModel.findExisting(req.user.id, job_id);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already applied to this job.",
      });
    }

    // Eligibility check
    const profile = await ProfileModel.findByUserId(req.user.id);
    if (!profile) {
      return res.status(400).json({
        success: false,
        message: "Please complete your profile before applying.",
      });
    }

    const branches = Array.isArray(job.eligible_branches)
      ? job.eligible_branches
      : JSON.parse(job.eligible_branches || "[]");

    if (parseFloat(profile.cgpa) < parseFloat(job.eligibility_cgpa)) {
      return res.status(403).json({
        success: false,
        message: `You do not meet the minimum CGPA requirement of ${job.eligibility_cgpa}.`,
      });
    }

    if (branches.length > 0 && !branches.includes(profile.branch)) {
      return res.status(403).json({
        success: false,
        message: `Your branch (${profile.branch}) is not eligible for this position.`,
      });
    }

    const application = await ApplicationModel.create(req.user.id, job_id, cover_note);

    res.status(201).json({
      success: true,
      message: "Application submitted successfully!",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/applications ─────────────────────────────────────────────────────
// Student: all applications they've submitted
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await ApplicationModel.findByStudent(req.user.id);
    res.status(200).json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/applications/:id/status ───────────────────────────────────────
// Faculty: update an application's status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const updated = await ApplicationModel.updateStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    res.status(200).json({ success: true, message: "Status updated.", application: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = { applyToJob, getMyApplications, updateApplicationStatus };
