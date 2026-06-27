// frontend/src/components/layout/Sidebar.jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import styles from "./Sidebar.module.css";

const studentNav = [
  { to: "/dashboard",    label: "Dashboard",     icon: "⊞" },
  { to: "/jobs",         label: "Browse Jobs",   icon: "🏢" },
  { to: "/applications", label: "My Applications", icon: "📋" },
  { to: "/profile",      label: "My Profile",    icon: "👤" },
];

const facultyNav = [
  { to: "/dashboard",  label: "Dashboard",   icon: "⊞" },
  { to: "/jobs",       label: "All Jobs",    icon: "🏢" },
  { to: "/post-job",   label: "Post a Job",  icon: "✚" },
  { to: "/my-posts",   label: "My Postings", icon: "📋" },
];

export default function Sidebar() {
  const { user, logout, isStudent, isFaculty } = useAuth();
  const navigate = useNavigate();
  const nav = isStudent ? studentNav : facultyNav;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className={styles.sidebar}>
      {/* Brand */}
      <div className={styles.brand}>
        <span className={styles.brandIcon}>🎓</span>
        <div>
          <div className={styles.brandName}>CampusPlace</div>
          <div className={styles.brandSub}>Placement Platform</div>
        </div>
      </div>

      {/* User */}
      <div className={styles.userCard}>
        <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <div className={styles.userInfo}>
          <div className={styles.userName}>{user?.name}</div>
          <div className={styles.userRole}>{isFaculty ? "Faculty" : "Student"}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navItemActive : ""}`
            }
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button className={styles.logoutBtn} onClick={handleLogout}>
        <span>↩</span> Logout
      </button>
    </aside>
  );
}
