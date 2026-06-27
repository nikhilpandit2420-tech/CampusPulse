// frontend/src/pages/PostJobPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jobService } from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import styles from "./PostJobPage.module.css";
import "../components/common/index.css";

const BRANCHES = [
  "Computer Science", "Information Technology", "Electronics & Communication",
  "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
  "Chemical Engineering", "Biotechnology", "MBA", "Other",
];

const JOB_TYPES = ["Full-time", "Internship", "Part-time", "Contract"];

export default function PostJobPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "", company_name: "", description: "", location: "",
    job_type: "Full-time", salary_range: "",
    eligibility_cgpa: "", eligible_branches: [],
    deadline: "",
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const toggleBranch = (branch) => {
    setForm((prev) => ({
      ...prev,
      eligible_branches: prev.eligible_branches.includes(branch)
        ? prev.eligible_branches.filter((b) => b !== branch)
        : [...prev.eligible_branches, branch],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await jobService.create({
        ...form,
        eligibility_cgpa: parseFloat(form.eligibility_cgpa),
      });
      navigate("/my-posts");
    } catch (err) {
      const errMsg =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        "Failed to post job. Please try again.";
      setError(errMsg);
    } finally {
      setSaving(false);
    }
  };

  // Min date = today
  const today = new Date().toISOString().split("T")[0];

  return (
    <AppLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Post a Job</h1>
            <p className={styles.subtitle}>Create a new job opportunity for students.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Company & Role */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Company & Role</h2>
            <div className={styles.grid2}>
              <div className="field">
                <label>Job Title <span className={styles.req}>*</span></label>
                <input className="input" name="title" placeholder="e.g. Software Engineer" value={form.title} onChange={handleChange} required />
              </div>
              <div className="field">
                <label>Company Name <span className={styles.req}>*</span></label>
                <input className="input" name="company_name" placeholder="e.g. Google India" value={form.company_name} onChange={handleChange} required />
              </div>
              <div className="field">
                <label>Location</label>
                <input className="input" name="location" placeholder="e.g. Bangalore, Remote" value={form.location} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Job Type</label>
                <select className="input" name="job_type" value={form.job_type} onChange={handleChange}>
                  {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Salary / Stipend Range</label>
                <input className="input" name="salary_range" placeholder="e.g. ₹12–18 LPA" value={form.salary_range} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Application Deadline <span className={styles.req}>*</span></label>
                <input className="input" name="deadline" type="date" min={today} value={form.deadline} onChange={handleChange} required />
              </div>
            </div>

            <div className="field">
              <label>Job Description <span className={styles.req}>*</span></label>
              <textarea
                className="input"
                name="description"
                rows={5}
                placeholder="Describe the role, responsibilities, required skills, and any other details..."
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Eligibility */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Eligibility Criteria</h2>
            <p className={styles.sectionHint}>
              Only students meeting these criteria will be able to apply.
            </p>

            <div className="field" style={{ maxWidth: 240 }}>
              <label>Minimum CGPA <span className={styles.req}>*</span></label>
              <input
                className="input"
                name="eligibility_cgpa"
                type="number"
                step="0.1"
                min="0"
                max="10"
                placeholder="e.g. 7.0"
                value={form.eligibility_cgpa}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label>Eligible Branches <span className={styles.hint}>(leave all unchecked = all branches eligible)</span></label>
              <div className={styles.branchGrid}>
                {BRANCHES.map((b) => {
                  const selected = form.eligible_branches.includes(b);
                  return (
                    <button
                      key={b}
                      type="button"
                      className={`${styles.branchChip} ${selected ? styles.branchChipSelected : ""}`}
                      onClick={() => toggleBranch(b)}
                    >
                      {selected ? "✓ " : ""}{b}
                    </button>
                  );
                })}
              </div>
              {form.eligible_branches.length === 0 && (
                <p className={styles.branchNote}>All branches are eligible (no restriction).</p>
              )}
            </div>
          </div>

          <div className={styles.formFooter}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="spinner" /> Posting…</> : "Post Job →"}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
