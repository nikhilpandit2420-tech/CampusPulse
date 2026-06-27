// frontend/src/pages/MyPostsPage.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { jobService } from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import styles from "./MyPostsPage.module.css";
import "../components/common/index.css";

export default function MyPostsPage() {
  const [jobs,    setJobs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => { fetchMyPosts(); }, []);

  const fetchMyPosts = async () => {
    try {
      const res = await jobService.getMyPosts();
      setJobs(res.data.jobs);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your job postings.");
    } finally {
      setLoading(false);
    }
  };

  const deadlinePassed = (d) => new Date(d) < new Date();

  return (
    <AppLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>My Postings</h1>
            <p className={styles.subtitle}>{jobs.length} job(s) posted by you</p>
          </div>
          <Link to="/post-job" className="btn btn-primary">+ Post New Job</Link>
        </div>

        {loading && (
          <div className={styles.list}>
            {[1, 2, 3].map((i) => <div key={i} className={styles.skeleton} />)}
          </div>
        )}

        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && jobs.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📌</div>
            <p className={styles.emptyTitle}>No jobs posted yet</p>
            <p className={styles.emptySub}>Post your first job to start receiving applications from students.</p>
            <Link to="/post-job" className="btn btn-primary" style={{ marginTop: 12 }}>Post a Job →</Link>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className={styles.list}>
            {jobs.map((job) => {
              const passed = deadlinePassed(job.deadline);
              const branches = Array.isArray(job.eligible_branches)
                ? job.eligible_branches
                : JSON.parse(job.eligible_branches || "[]");
              return (
                <div key={job.id} className={`${styles.jobRow} ${passed ? styles.jobRowExpired : ""}`}>
                  <div className={styles.jobMain}>
                    <div className={styles.jobTop}>
                      <div>
                        <h3 className={styles.jobTitle}>{job.title}</h3>
                        <div className={styles.jobCompany}>{job.company_name}</div>
                      </div>
                      <span className={`badge ${passed ? "badge-rejected" : "badge-selected"}`}>
                        {passed ? "Expired" : "Active"}
                      </span>
                    </div>

                    <div className={styles.jobMeta}>
                      {job.location && <span>📍 {job.location}</span>}
                      <span>💼 {job.job_type}</span>
                      <span>📅 Deadline: {new Date(job.deadline).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>
                      <span>Min CGPA: <strong>{job.eligibility_cgpa}</strong></span>
                      {branches.length > 0
                        ? <span>Branches: <strong>{branches.join(", ")}</strong></span>
                        : <span>Branches: <strong>All</strong></span>
                      }
                    </div>
                  </div>

                  <div className={styles.jobActions}>
                    <div className={styles.applicantCount}>
                      <span className={styles.applicantNum}>{job.application_count || 0}</span>
                      <span className={styles.applicantLabel}>Applicant(s)</span>
                    </div>
                    <Link to={`/jobs/${job.id}/applicants`} className="btn btn-secondary btn-sm">
                      View Applicants →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
