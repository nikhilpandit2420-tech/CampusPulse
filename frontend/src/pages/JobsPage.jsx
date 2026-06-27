// frontend/src/pages/JobsPage.jsx
import { useState, useEffect } from "react";
import { jobService } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import AppLayout from "../components/layout/AppLayout";
import JobCard from "../components/common/JobCard";
import styles from "./JobsPage.module.css";
import "../components/common/index.css";

export default function JobsPage() {
  const { isStudent } = useAuth();
  const [jobs,    setJobs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [filter,  setFilter]  = useState("all"); // all | eligible | applied

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await jobService.getAll();
      setJobs(res.data.jobs);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  // Mark job as applied locally (so card updates without refetch)
  const handleApplied = (jobId) => {
    setJobs((prev) =>
      prev.map((j) => j.id === jobId ? { ...j, alreadyApplied: true, applicationStatus: "Applied" } : j)
    );
  };

  const filtered = jobs.filter((j) => {
    if (filter === "eligible") return j.eligible;
    if (filter === "applied")  return j.alreadyApplied;
    return true;
  });

  const eligibleCount = jobs.filter((j) => j.eligible).length;
  const appliedCount  = jobs.filter((j) => j.alreadyApplied).length;

  return (
    <AppLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Job Listings</h1>
            <p className={styles.subtitle}>{jobs.length} active opportunities</p>
          </div>
        </div>

        {/* Student filter tabs */}
        {isStudent && (
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${filter === "all" ? styles.tabActive : ""}`}
              onClick={() => setFilter("all")}
            >
              All Jobs <span className={styles.tabCount}>{jobs.length}</span>
            </button>
            <button
              className={`${styles.tab} ${filter === "eligible" ? styles.tabActive : ""}`}
              onClick={() => setFilter("eligible")}
            >
              Eligible <span className={styles.tabCount}>{eligibleCount}</span>
            </button>
            <button
              className={`${styles.tab} ${filter === "applied" ? styles.tabActive : ""}`}
              onClick={() => setFilter("applied")}
            >
              Applied <span className={styles.tabCount}>{appliedCount}</span>
            </button>
          </div>
        )}

        {/* Content */}
        {loading && (
          <div className={styles.grid}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className={styles.skeleton} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="alert alert-error">{error}</div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>🔍</div>
            <p className={styles.emptyTitle}>No jobs found</p>
            <p className={styles.emptySub}>
              {filter === "eligible"
                ? "Complete your profile with accurate CGPA and branch to see eligible jobs."
                : filter === "applied"
                ? "You haven't applied to any jobs yet."
                : "No active job postings at the moment."}
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className={styles.grid}>
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} onApplied={handleApplied} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
