// backend/models/jobModel.js
// SQL queries for the `jobs` table.

const pool = require("../config/db");

const JobModel = {
  // Get all active jobs, include poster's name
  findAll: async () => {
    const result = await pool.query(
      `SELECT j.*, u.name AS posted_by_name
       FROM jobs j
       JOIN users u ON u.id = j.created_by
       WHERE j.is_active = TRUE
       ORDER BY j.created_at DESC`
    );
    return result.rows;
  },

  // Get single job by ID
  findById: async (id) => {
    const result = await pool.query(
      `SELECT j.*, u.name AS posted_by_name
       FROM jobs j
       JOIN users u ON u.id = j.created_by
       WHERE j.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  // Get all jobs posted by a specific faculty
  findByFaculty: async (facultyId) => {
    const result = await pool.query(
      `SELECT j.*, 
              COUNT(a.id) AS application_count
       FROM jobs j
       LEFT JOIN applications a ON a.job_id = j.id
       WHERE j.created_by = $1
       GROUP BY j.id
       ORDER BY j.created_at DESC`,
      [facultyId]
    );
    return result.rows;
  },

  // Create new job posting
  create: async (facultyId, data) => {
    const {
      title, company_name, description, location,
      job_type, salary_range, eligibility_cgpa,
      eligible_branches, deadline,
    } = data;

    const result = await pool.query(
      `INSERT INTO jobs
         (title, company_name, description, location, job_type,
          salary_range, eligibility_cgpa, eligible_branches, deadline, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        title, company_name, description, location, job_type || "Full-time",
        salary_range, eligibility_cgpa,
        JSON.stringify(eligible_branches || []), deadline, facultyId,
      ]
    );
    return result.rows[0];
  },
};

module.exports = JobModel;
