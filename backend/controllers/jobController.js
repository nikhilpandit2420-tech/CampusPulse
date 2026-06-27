// backend/controllers/jobController.js
// Job CRUD + eligibility check logic.

const JobModel     = require("../models/jobModel");
const ProfileModel = require("../models/profileModel");
const ApplicationModel = require("../models/applicationModel");

// ── GET /api/jobs ─────────────────────────────────────────────────────────────
// Returns all active jobs; if caller is a student with a profile,
// annotates each job with eligibility status.
const getAllJobs = async (req, res, next) => {
  try {
    const jobs = await JobModel.findAll();

    // Attach eligibility info for students
    if (req.user.role === "student") {
      const profile = await ProfileModel.findByUserId(req.user.id);

      const enrichedJobs = await Promise.all(
        jobs.map(async (job) => {
          // Eligibility check
          let eligible = false;
          let ineligibilityReason = null;

          if (!profile) {
            ineligibilityReason = "Complete your profile to check eligibility.";
          } else {
            const branches = Array.isArray(job.eligible_branches)
              ? job.eligible_branches
              : JSON.parse(job.eligible_branches || "[]");

            const cgpaOk     = parseFloat(profile.cgpa) >= parseFloat(job.eligibility_cgpa);
            const branchOk   = branches.length === 0 || branches.includes(profile.branch);

            if (!cgpaOk) ineligibilityReason = `Minimum CGPA required: ${job.eligibility_cgpa}`;
            else if (!branchOk) ineligibilityReason = `Your branch (${profile.branch}) is not eligible.`;
            else eligible = true;
          }

          // Check if already applied
          const application = await ApplicationModel.findExisting(req.user.id, job.id);

          return {
            ...job,
            eligible,
            ineligibilityReason,
            alreadyApplied: !!application,
            applicationStatus: application?.status || null,
          };
        })
      );

      return res.status(200).json({ success: true, jobs: enrichedJobs });
    }

    // Faculty sees all jobs without eligibility annotations
    res.status(200).json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/jobs/:id ─────────────────────────────────────────────────────────
const getJobById = async (req, res, next) => {
  try {
    const job = await JobModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }
    res.status(200).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/jobs ────────────────────────────────────────────────────────────
// Faculty only
const createJob = async (req, res, next) => {
  try {
    const {
      title, company_name, description, location,
      job_type, salary_range, eligibility_cgpa,
      eligible_branches, deadline,
    } = req.body;

    // Normalise eligible_branches — accept comma string or array
    let branchArray = eligible_branches;
    if (typeof eligible_branches === "string") {
      branchArray = eligible_branches.split(",").map((b) => b.trim()).filter(Boolean);
    }

    const job = await JobModel.create(req.user.id, {
      title, company_name, description, location, job_type, salary_range,
      eligibility_cgpa, eligible_branches: branchArray, deadline,
    });

    res.status(201).json({
      success: true,
      message: "Job posted successfully.",
      job,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/jobs/my-posts ────────────────────────────────────────────────────
// Faculty: all jobs they posted
const getMyPosts = async (req, res, next) => {
  try {
    const jobs = await JobModel.findByFaculty(req.user.id);
    res.status(200).json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/jobs/:id/applicants ──────────────────────────────────────────────
// Faculty: see all applicants for a job they posted
const getApplicants = async (req, res, next) => {
  try {
    const job = await JobModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }
    if (job.created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not your job posting." });
    }

    const applicants = await ApplicationModel.findByJob(req.params.id);
    res.status(200).json({ success: true, applicants, job });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllJobs, getJobById, createJob, getMyPosts, getApplicants };
