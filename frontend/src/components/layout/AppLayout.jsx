// frontend/src/components/layout/AppLayout.jsx
// Wraps all authenticated pages with the sidebar + main content area.

import Sidebar from "./Sidebar";
import styles from "./AppLayout.module.css";

export default function AppLayout({ children }) {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
