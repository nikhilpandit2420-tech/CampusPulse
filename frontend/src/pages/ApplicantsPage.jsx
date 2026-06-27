// frontend/src/pages/ApplicantsPage.jsx
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { jobService, applicationService } from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import styles from "./ApplicantsPage.module.css";
import "../components/common/index.css";

const STATUSES = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const STATUS_STYLES = {
  Applied: "badge-applied", Shortlisted: "badge-shortlisted",
  Interview: "badge-interview", Selected: "badge-selected", Rejected: "badge-rejected",
};

export default function ApplicantsPage() {
  const { id } = useParams();
  const [job,        setJob]        = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [updating,   setUpdating]   = useState(null); // applicationId being updated

  useEffect(() => { fetchData(); }, [id]);

  const fetchData = async () => {
    try {
      const res = await jobService.getApplicants(id);
      setJob(res.data.job);
      setApplicants(res.data.applicants);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load applicants.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdating(applicationId);
    try {
      await applicationService.updateStatus(applicationId, newStatus);
      setApplicants((prev) =>
        prev.map((a) => a.id === applicationId ? { ...a, status: newStatus } : a)
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    } finally {
      setUpdating(null);
    }
  };

  const skills = (s) => {
    if (!s) return [];
    return Array.isArray(s) ? s : JSON.parse(s || "[]");
  };

  return (
    <AppLayout>
      <div className={styles.page}>
        <div className={styles.breadcrumb}>
          <Link to="/my-posts" className={styles.breadcrumbLink}>← My Postings</Link>
        </div>

        {loading && <div className={styles.skeleton} />}
        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && (
          <>
            {/* Job summary */}
            {job && (
              <div className={styles.jobBanner}>
                <div>
                  <h1 className={styles.title}>{job.title}</h1>
                  <div className={styles.jobMeta}>
                    <span>{job.company_name}</span>
                    {job.location && <><span>·</span><span>{job.location}</span></>}
                    <span>·</span>
                    <span>Min CGPA: <strong>{job.eligibility_cgpa}</strong></span>
                    <span>·</span>
                    <span>Deadline: {new Date(job.deadline).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>
                  </div>
                </div>
                <div className={styles.totalBadge}>
                  <span className={styles.totalNum}>{applicants.length}</span>
                  <span className={styles.totalLabel}>Applicant(s)</span>
                </div>
              </div>
            )}

            {/* Applicants list */}
            {applicants.length === 0 ? (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}>📭</div>
                <p className={styles.emptyTitle}>No applications yet</p>
                <p className={styles.emptySub}>Students haven't applied to this position yet.</p>
              </div>
            ) : (
              <div className={styles.list}>
                {applicants.map((app) => (
                  <div key={app.id} className={styles.appCard}>
                    <div className={styles.studentInfo}>
                      <div className={styles.avatar}>
                        {app.student_name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className={styles.studentName}>{app.student_name}</div>
                        <div className={styles.studentEmail}>{app.student_email}</div>
                        <div className={styles.appliedAt}>
                          Applied: {new Date(app.applied_at).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", year: "numeric",
                          })}
                        </div>
                      </div>
                    </div>

                    <div className={styles.profileInfo}>
                      {app.cgpa && (
                        <div className={styles.infoChip}>
                          CGPA: <strong>{app.cgpa}</strong>
                        </div>
                      )}
                      {app.branch && (
                        <div className={styles.infoChip}>
                          {app.branch}
                        </div>
                      )}
                      {skills(app.skills).slice(0, 4).map((s) => (
                        <span key={s} className={styles.skillChip}>{s}</span>
                      ))}
                      {app.resume_url && (
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                          📄 Resume
                        </a>
                      )}
                    </div>

                    {app.cover_note && (
                      <p className={styles.coverNote}>"{app.cover_note}"</p>
                    )}

                    <div className={styles.statusRow}>
                      <span className={`badge ${STATUS_STYLES[app.status]}`}>{app.status}</span>
                      <select
                        className={styles.statusSelect}
                        value={app.status}
                        disabled={updating === app.id}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {updating === app.id && <span className="spinner spinner-dark" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
