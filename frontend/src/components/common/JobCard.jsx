// frontend/src/components/common/JobCard.jsx
// Displays a single job listing with eligibility badge and apply button.

import { useState } from "react";
import { applicationService } from "../../services/api";
import styles from "./JobCard.module.css";
import "../common/index.css";

export default function JobCard({ job, onApplied }) {
  const [applying,  setApplying]  = useState(false);
  const [msg,       setMsg]       = useState(null); // { type, text }

  const branches = Array.isArray(job.eligible_branches)
    ? job.eligible_branches
    : JSON.parse(job.eligible_branches || "[]");

  const deadlinePassed = new Date(job.deadline) < new Date();

  const handleApply = async () => {
    setApplying(true);
    setMsg(null);
    try {
      await applicationService.apply({ job_id: job.id });
      setMsg({ type: "success", text: "Application submitted!" });
      if (onApplied) onApplied(job.id);
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Apply failed." });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className={styles.card}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{job.title}</h3>
          <div className={styles.company}>{job.company_name}</div>
        </div>
        {/* Eligibility badge — only shown to students */}
        {job.eligible !== undefined && (
          <span className={`badge ${job.eligible ? "badge-eligible" : "badge-ineligible"}`}>
            {job.eligible ? "✓ Eligible" : "✗ Not Eligible"}
          </span>
        )}
      </div>

      {/* Meta tags */}
      <div className={styles.tags}>
        {job.location    && <span className={styles.tag}>📍 {job.location}</span>}
        {job.job_type    && <span className={styles.tag}>💼 {job.job_type}</span>}
        {job.salary_range && <span className={styles.tag}>💰 {job.salary_range}</span>}
        <span className={styles.tag}>📅 {new Date(job.deadline).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>
      </div>

      {/* Description */}
      <p className={styles.desc}>{job.description?.slice(0, 160)}{job.description?.length > 160 ? "…" : ""}</p>

      {/* Eligibility criteria */}
      <div className={styles.criteria}>
        <span className={styles.criteriaItem}>Min CGPA: <strong>{job.eligibility_cgpa}</strong></span>
        {branches.length > 0 && (
          <span className={styles.criteriaItem}>
            Branches: <strong>{branches.join(", ")}</strong>
          </span>
        )}
        {branches.length === 0 && (
          <span className={styles.criteriaItem}>Branches: <strong>All branches</strong></span>
        )}
      </div>

      {/* Ineligibility reason */}
      {!job.eligible && job.ineligibilityReason && (
        <div className="alert alert-error" style={{ fontSize: 13, padding: "8px 12px", marginTop: 10 }}>
          {job.ineligibilityReason}
        </div>
      )}

      {/* Apply / status */}
      {msg && (
        <div className={`alert alert-${msg.type}`} style={{ fontSize: 13, padding: "8px 12px", marginTop: 10 }}>
          {msg.text}
        </div>
      )}

      <div className={styles.footer}>
        <span className={styles.postedBy}>Posted by {job.posted_by_name}</span>
        {/* Student apply button */}
        {job.eligible !== undefined && (
          <>
            {job.alreadyApplied || msg?.type === "success" ? (
              <span className={`badge badge-applied`}>
                {job.applicationStatus || "Applied"}
              </span>
            ) : deadlinePassed ? (
              <span className="badge badge-rejected">Deadline Passed</span>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={handleApply}
                disabled={applying || !job.eligible}
              >
                {applying ? <span className="spinner" /> : "Apply Now"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
