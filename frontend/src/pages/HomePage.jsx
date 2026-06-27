// frontend/src/pages/HomePage.jsx
// The main landing page for Step 0.
// Contains connectivity tests for both backend API and database.
// Replace this page with your actual dashboard once everything is confirmed working.

import { useState } from "react";
import StatusCard from "../components/StatusCard.jsx";
import api from "../services/api.js";
import styles from "./HomePage.module.css";

function HomePage() {
  // ─── Backend Test State ──────────────────────────────────────────────────────
  const [backendStatus, setBackendStatus] = useState(null); // null | "loading" | "success" | "error"
  const [backendData, setBackendData] = useState(null);

  // ─── Database Test State ─────────────────────────────────────────────────────
  const [dbStatus, setDbStatus] = useState(null);
  const [dbData, setDbData] = useState(null);

  // ─── Test Backend ────────────────────────────────────────────────────────────
  const testBackend = async () => {
    setBackendStatus("loading");
    setBackendData(null);
    try {
      const response = await api.get("/api/test");
      setBackendData(response.data);
      setBackendStatus("success");
    } catch (error) {
      setBackendData({ error: error.message });
      setBackendStatus("error");
    }
  };

  // ─── Test Database ───────────────────────────────────────────────────────────
  const testDatabase = async () => {
    setDbStatus("loading");
    setDbData(null);
    try {
      const response = await api.get("/api/test/db");
      setDbData(response.data);
      setDbStatus("success");
    } catch (error) {
      setDbData({ error: error.message });
      setDbStatus("error");
    }
  };

  return (
    <div className={styles.page}>
      {/* ── Ambient background blobs ── */}
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      <div className={styles.container}>
        {/* ── Header ── */}
        <header className={styles.header}>
          <div className={styles.badge}>Step 0 · Connectivity Check</div>
          <h1 className={styles.title}>
            Campus Placement
            <span className={styles.titleAccent}> Intelligence</span>
          </h1>
          <p className={styles.subtitle}>
            AI-Assisted Recruitment Management Platform
          </p>
        </header>

        {/* ── Stack Info ── */}
        <div className={styles.stackGrid}>
          {[
            { label: "Frontend", value: "React + Vite", icon: "⚛" },
            { label: "Backend",  value: "Node + Express", icon: "🟢" },
            { label: "Database", value: "PostgreSQL", icon: "🐘" },
            { label: "Language", value: "JavaScript", icon: "🟡" },
          ].map((item) => (
            <div key={item.label} className={styles.stackItem}>
              <span className={styles.stackIcon}>{item.icon}</span>
              <div>
                <div className={styles.stackLabel}>{item.label}</div>
                <div className={styles.stackValue}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Test Controls ── */}
        <section className={styles.testSection}>
          <h2 className={styles.sectionTitle}>Connectivity Tests</h2>
          <p className={styles.sectionSubtitle}>
            Click each button to verify end-to-end connectivity
          </p>

          <div className={styles.buttonRow}>
            <button
              className={styles.btnPrimary}
              onClick={testBackend}
              disabled={backendStatus === "loading"}
            >
              {backendStatus === "loading" ? (
                <><span className={styles.spinner} /> Testing Backend…</>
              ) : (
                <><span>🚀</span> Test Backend</>
              )}
            </button>

            <button
              className={styles.btnSecondary}
              onClick={testDatabase}
              disabled={dbStatus === "loading"}
            >
              {dbStatus === "loading" ? (
                <><span className={styles.spinner} /> Testing Database…</>
              ) : (
                <><span>🐘</span> Test Database</>
              )}
            </button>
          </div>
        </section>

        {/* ── Results ── */}
        <div className={styles.resultsGrid}>
          <StatusCard
            title="Backend — GET /api/test"
            status={backendStatus}
            data={backendData}
            emptyText="Click 'Test Backend' to check connectivity"
          />
          <StatusCard
            title="Database — GET /api/test/db"
            status={dbStatus}
            data={dbData}
            emptyText="Click 'Test Database' to query PostgreSQL"
          />
        </div>

        {/* ── Footer ── */}
        <footer className={styles.footer}>
          <p>
            Step 0 complete → Build your first module on top of this foundation
          </p>
          <div className={styles.footerLinks}>
            <span>Backend: localhost:5000</span>
            <span>·</span>
            <span>Frontend: localhost:5173</span>
            <span>·</span>
            <span>DB: campus_placement_db</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default HomePage;
