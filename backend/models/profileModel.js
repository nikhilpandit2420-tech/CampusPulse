// backend/models/profileModel.js
// SQL queries for student_profiles table.

const pool = require("../config/db");

const ProfileModel = {
  // Get profile by user_id, joined with user name/email
  findByUserId: async (userId) => {
    const result = await pool.query(
      `SELECT sp.*, u.name, u.email, u.role
       FROM student_profiles sp
       JOIN users u ON u.id = sp.user_id
       WHERE sp.user_id = $1`,
      [userId]
    );
    return result.rows[0] || null;
  },

  // Upsert: create or update profile
  upsert: async (userId, { cgpa, branch, skills, resume_url, phone, graduation_year, bio }) => {
    const result = await pool.query(
      `INSERT INTO student_profiles
         (user_id, cgpa, branch, skills, resume_url, phone, graduation_year, bio)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (user_id) DO UPDATE SET
         cgpa            = EXCLUDED.cgpa,
         branch          = EXCLUDED.branch,
         skills          = EXCLUDED.skills,
         resume_url      = EXCLUDED.resume_url,
         phone           = EXCLUDED.phone,
         graduation_year = EXCLUDED.graduation_year,
         bio             = EXCLUDED.bio,
         updated_at      = NOW()
       RETURNING *`,
      [userId, cgpa, branch, JSON.stringify(skills || []), resume_url, phone, graduation_year, bio]
    );
    return result.rows[0];
  },
};

module.exports = ProfileModel;
