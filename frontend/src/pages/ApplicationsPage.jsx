// frontend/src/pages/ApplicationsPage.jsx
import { useState, useEffect } from "react";
import { applicationService } from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import styles from "./ApplicationsPage.module.css";
import "../components/common/index.css";

const STATUS_STYLES = {
  Applied:     "badge-applied",
  Shortlisted: "badge-shortlisted",
  Interview:   "badge-interview",
  Selected:    "badge-selected",
  Rejected:    "badge-rejected",
};

const STATUS_ICONS = {
  Applied: "📤", Shortlisted: "⭐", Interview: "🎤",
  Selected: "🎉", Rejected: "✗",
};

export default function ApplicationsPage() {
  const [apps,    setApps]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [filter,  setFilter]  = useState("all");

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await applicationService.getMine();
      setApps(res.data.applications);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  const filtered =
    filter === "all"
      ? apps
      : apps.filter((a) => a.status.toLowerCase() === filter.toLowerCase());

  const counts = apps.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <AppLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>My Applications</h1>
            <p className={styles.subtitle}>{apps.length} total applications</p>
          </div>
        </div>

        {/* Summary strip */}
        {!loading && apps.length > 0 && (
          <div className={styles.summaryStrip}>
            {Object.entries(STATUS_ICONS).map(([status, icon]) => (
              <button
                key={status}
                className={`${styles.summaryChip} ${filter === status ? styles.summaryChipActive : ""}`}
                onClick={() => setFilter(filter === status ? "all" : status)}
              >
                {icon} {status}
                <span className={styles.summaryCount}>{counts[status] || 0}</span>
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className={styles.list}>
            {[1, 2, 3, 4].map((i) => <div key={i} className={styles.skeleton} />)}
          </div>
        )}

        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && filtered.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📋</div>
            <p className={styles.emptyTitle}>
              {filter === "all" ? "No applications yet" : `No ${filter} applications`}
            </p>
            <p className={styles.emptySub}>
              {filter === "all"
                ? "Browse jobs and apply to positions that match your profile."
                : `You have no applications with status "${filter}".`}
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className={styles.list}>
            {filtered.map((app) => (
              <div key={app.id} className={styles.appCard}>
                <div className={styles.appLeft}>
                  <div className={styles.appIcon}>
                    {STATUS_ICONS[app.status] || "📋"}
                  </div>
                  <div>
                    <h3 className={styles.appTitle}>{app.title}</h3>
                    <div className={styles.appMeta}>
                      <span>{app.company_name}</span>
                      {app.location && <><span className={styles.dot}>·</span><span>{app.location}</span></>}
                      {app.job_type  && <><span className={styles.dot}>·</span><span>{app.job_type}</span></>}
                    </div>
                    <div className={styles.appDate}>
                      Applied on {new Date(app.applied_at).toLocaleDateString("en-IN", {
                        day: "numeric", month: "long", year: "numeric",
                      })}
                    </div>
                    {app.cover_note && (
                      <p className={styles.coverNote}>"{app.cover_note}"</p>
                    )}
                  </div>
                </div>
                <div className={styles.appRight}>
                  <span className={`badge ${STATUS_STYLES[app.status] || "badge-applied"}`}>
                    {app.status}
                  </span>
                  <div className={styles.deadline}>
                    Deadline: {new Date(app.deadline).toLocaleDateString("en-IN", {
                      day: "numeric", month: "short",
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
