// backend/models/applicationModel.js
// SQL queries for the `applications` table.

const pool = require("../config/db");

const ApplicationModel = {
  // Get all applications for a student (with job details)
  findByStudent: async (studentId) => {
    const result = await pool.query(
      `SELECT a.*, 
              j.title, j.company_name, j.location, j.job_type,
              j.salary_range, j.deadline, j.eligibility_cgpa, j.eligible_branches
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.student_id = $1
       ORDER BY a.applied_at DESC`,
      [studentId]
    );
    return result.rows;
  },

  // Get all applications for a job (faculty view)
  findByJob: async (jobId) => {
    const result = await pool.query(
      `SELECT a.*,
              u.name AS student_name, u.email AS student_email,
              sp.cgpa, sp.branch, sp.skills, sp.resume_url
       FROM applications a
       JOIN users u        ON u.id  = a.student_id
       LEFT JOIN student_profiles sp ON sp.user_id = a.student_id
       WHERE a.job_id = $1
       ORDER BY a.applied_at DESC`,
      [jobId]
    );
    return result.rows;
  },

  // Check if application already exists
  findExisting: async (studentId, jobId) => {
    const result = await pool.query(
      "SELECT id FROM applications WHERE student_id = $1 AND job_id = $2",
      [studentId, jobId]
    );
    return result.rows[0] || null;
  },

  // Create a new application
  create: async (studentId, jobId, coverNote) => {
    const result = await pool.query(
      `INSERT INTO applications (student_id, job_id, cover_note)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [studentId, jobId, coverNote || null]
    );
    return result.rows[0];
  },

  // Update application status (faculty use)
  updateStatus: async (applicationId, status) => {
    const result = await pool.query(
      `UPDATE applications SET status = $1 WHERE id = $2 RETURNING *`,
      [status, applicationId]
    );
    return result.rows[0] || null;
  },
};

module.exports = ApplicationModel;
