// frontend/src/pages/DashboardPage.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { jobService, applicationService, profileService } from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import styles from "./DashboardPage.module.css";
import "../components/common/index.css";

export default function DashboardPage() {
  const { user, isStudent, isFaculty } = useAuth();

  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      if (isStudent) {
        const [jobsRes, appsRes, profileRes] = await Promise.allSettled([
          jobService.getAll(),
          applicationService.getMine(),
          profileService.get(),
        ]);
        const jobs    = jobsRes.status === "fulfilled"  ? jobsRes.value.data.jobs         : [];
        const apps    = appsRes.status === "fulfilled"  ? appsRes.value.data.applications  : [];
        const profile = profileRes.status === "fulfilled" ? profileRes.value.data.profile  : null;

        setStats({
          totalJobs:    jobs.length,
          eligibleJobs: jobs.filter((j) => j.eligible).length,
          totalApps:    apps.length,
          shortlisted:  apps.filter((a) => a.status === "Shortlisted" || a.status === "Selected").length,
          hasProfile:   !!profile,
          recentApps:   apps.slice(0, 4),
          recentJobs:   jobs.filter((j) => j.eligible).slice(0, 3),
        });
      } else {
        const [postsRes] = await Promise.allSettled([jobService.getMyPosts()]);
        const posts = postsRes.status === "fulfilled" ? postsRes.value.data.jobs : [];
        const totalApps = posts.reduce((sum, j) => sum + parseInt(j.application_count || 0), 0);
        setStats({ totalPosts: posts.length, totalApps, recentPosts: posts.slice(0, 4) });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    Applied: "badge-applied", Shortlisted: "badge-shortlisted",
    Interview: "badge-interview", Selected: "badge-selected", Rejected: "badge-rejected",
  };

  return (
    <AppLayout>
      <div className={styles.page}>
        {/* Greeting */}
        <div className={styles.greeting}>
          <div>
            <h1 className={styles.title}>
              Good day, <span className={styles.name}>{user?.name?.split(" ")[0]}</span> 👋
            </h1>
            <p className={styles.subtitle}>
              {isStudent ? "Here's your placement overview for today." : "Here's an overview of your job postings."}
            </p>
          </div>
          {isStudent && stats && !stats.hasProfile && (
            <Link to="/profile" className="btn btn-primary">
              Complete Profile →
            </Link>
          )}
          {isFaculty && (
            <Link to="/post-job" className="btn btn-primary">
              + Post a Job
            </Link>
          )}
        </div>

        {loading ? (
          <div className={styles.loadingGrid}>
            {[1, 2, 3, 4].map((i) => <div key={i} className={styles.skeletonCard} />)}
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className={styles.statsGrid}>
              {isStudent && stats && (
                <>
                  <StatCard icon="🏢" label="Total Jobs"     value={stats.totalJobs}    color="blue" />
                  <StatCard icon="✓"  label="Eligible Jobs"  value={stats.eligibleJobs} color="green" />
                  <StatCard icon="📋" label="Applied"        value={stats.totalApps}    color="amber" />
                  <StatCard icon="⭐" label="Shortlisted"    value={stats.shortlisted}  color="purple" />
                </>
              )}
              {isFaculty && stats && (
                <>
                  <StatCard icon="📌" label="Jobs Posted"       value={stats.totalPosts} color="blue" />
                  <StatCard icon="📋" label="Total Applications" value={stats.totalApps}  color="green" />
                </>
              )}
            </div>

            {/* Profile alert for students */}
            {isStudent && stats && !stats.hasProfile && (
              <div className="alert alert-warning" style={{ marginBottom: 24 }}>
                ⚠ Your profile is incomplete. <Link to="/profile" style={{ fontWeight: 700, color: "inherit", textDecoration: "underline" }}>Set up your profile</Link> to see job eligibility and apply.
              </div>
            )}

            {/* Recent activity */}
            <div className={styles.twoCol}>
              {/* Left */}
              {isStudent && stats && (
                <section className={styles.section}>
                  <div className={styles.sectionHead}>
                    <h2 className={styles.sectionTitle}>Eligible Jobs for You</h2>
                    <Link to="/jobs" className={styles.seeAll}>See all →</Link>
                  </div>
                  {stats.recentJobs.length === 0 ? (
                    <Empty text="No eligible jobs found. Update your profile or check back later." />
                  ) : (
                    stats.recentJobs.map((job) => (
                      <div key={job.id} className={styles.listItem}>
                        <div>
                          <div className={styles.listTitle}>{job.title}</div>
                          <div className={styles.listSub}>{job.company_name} · {job.location || "Remote"}</div>
                        </div>
                        <Link to="/jobs" className="btn btn-secondary btn-sm">View</Link>
                      </div>
                    ))
                  )}
                </section>
              )}

              {isFaculty && stats && (
                <section className={styles.section}>
                  <div className={styles.sectionHead}>
                    <h2 className={styles.sectionTitle}>Your Recent Postings</h2>
                    <Link to="/my-posts" className={styles.seeAll}>See all →</Link>
                  </div>
                  {stats.recentPosts.length === 0 ? (
                    <Empty text="No job postings yet." />
                  ) : (
                    stats.recentPosts.map((job) => (
                      <div key={job.id} className={styles.listItem}>
                        <div>
                          <div className={styles.listTitle}>{job.title}</div>
                          <div className={styles.listSub}>{job.company_name} · {job.application_count} applicant(s)</div>
                        </div>
                        <Link to={`/jobs/${job.id}/applicants`} className="btn btn-secondary btn-sm">View</Link>
                      </div>
                    ))
                  )}
                </section>
              )}

              {/* Right: recent applications */}
              {isStudent && stats && (
                <section className={styles.section}>
                  <div className={styles.sectionHead}>
                    <h2 className={styles.sectionTitle}>Recent Applications</h2>
                    <Link to="/applications" className={styles.seeAll}>See all →</Link>
                  </div>
                  {stats.recentApps.length === 0 ? (
                    <Empty text="You haven't applied to any jobs yet." />
                  ) : (
                    stats.recentApps.map((app) => (
                      <div key={app.id} className={styles.listItem}>
                        <div>
                          <div className={styles.listTitle}>{app.title}</div>
                          <div className={styles.listSub}>{app.company_name}</div>
                        </div>
                        <span className={`badge ${statusColors[app.status] || "badge-applied"}`}>{app.status}</span>
                      </div>
                    ))
                  )}
                </section>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    blue:   { bg: "#dbeafe", text: "#1d4ed8" },
    green:  { bg: "#d1fae5", text: "#065f46" },
    amber:  { bg: "#fef3c7", text: "#92400e" },
    purple: { bg: "#ede9fe", text: "#5b21b6" },
  };
  const c = colors[color] || colors.blue;
  return (
    <div className={styles.statCard}>
      <div className={styles.statIcon} style={{ background: c.bg, color: c.text }}>{icon}</div>
      <div className={styles.statValue}>{value ?? "—"}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

function Empty({ text }) {
  return <p className={styles.emptyText}>{text}</p>;
}
