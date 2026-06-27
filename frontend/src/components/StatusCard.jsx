// frontend/src/components/StatusCard.jsx
// Reusable card that displays the result of an API connectivity test.
// Props:
//   title      - card heading
//   status     - null | "loading" | "success" | "error"
//   data       - object to display as formatted JSON
//   emptyText  - text to show before any test is run

import styles from "./StatusCard.module.css";

function StatusCard({ title, status, data, emptyText }) {
  const statusConfig = {
    loading: { label: "Testing…",  className: styles.statusLoading },
    success: { label: "Connected ✓", className: styles.statusSuccess },
    error:   { label: "Failed ✗",  className: styles.statusError },
  };

  const current = statusConfig[status] || null;

  return (
    <div className={`${styles.card} ${status ? styles[`card_${status}`] : ""}`}>
      {/* ── Card header ── */}
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{title}</h3>
        {current && (
          <span className={`${styles.statusBadge} ${current.className}`}>
            {current.label}
          </span>
        )}
      </div>

      {/* ── Card body ── */}
      <div className={styles.cardBody}>
        {/* Empty state */}
        {!status && (
          <p className={styles.emptyText}>{emptyText}</p>
        )}

        {/* Loading state */}
        {status === "loading" && (
          <div className={styles.loadingRow}>
            <span className={styles.pulse} />
            <span className={styles.loadingText}>Waiting for response…</span>
          </div>
        )}

        {/* Result state (success or error) */}
        {data && status !== "loading" && (
          <pre className={styles.jsonBlock}>
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}

export default StatusCard;
