// backend/controllers/profileController.js
// Student profile: create / update / fetch.

const ProfileModel = require("../models/profileModel");

// ── GET /api/profile ──────────────────────────────────────────────────────────
const getProfile = async (req, res, next) => {
  try {
    const profile = await ProfileModel.findByUserId(req.user.id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found. Please create your profile first.",
      });
    }

    res.status(200).json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/profile ─────────────────────────────────────────────────────────
// Creates or updates profile (upsert).
const upsertProfile = async (req, res, next) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can manage profiles.",
      });
    }

    const { cgpa, branch, skills, resume_url, phone, graduation_year, bio } = req.body;

    // Normalise skills — accept comma string or array
    let skillsArray = skills;
    if (typeof skills === "string") {
      skillsArray = skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    const profile = await ProfileModel.upsert(req.user.id, {
      cgpa,
      branch,
      skills: skillsArray,
      resume_url,
      phone,
      graduation_year,
      bio,
    });

    res.status(200).json({
      success: true,
      message: "Profile saved successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, upsertProfile };
