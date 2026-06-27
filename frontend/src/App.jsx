// frontend/src/App.jsx
// Root component: sets up AuthProvider, routing, and route guards.

import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";

import LoginPage        from "./pages/LoginPage";
import RegisterPage     from "./pages/RegisterPage";
import DashboardPage    from "./pages/DashboardPage";
import JobsPage         from "./pages/JobsPage";
import ProfilePage      from "./pages/ProfilePage";
import ApplicationsPage from "./pages/ApplicationsPage";
import PostJobPage      from "./pages/PostJobPage";
import MyPostsPage      from "./pages/MyPostsPage";
import ApplicantsPage   from "./pages/ApplicantsPage";

// ── Route guards ───────────────────────────────────────────────────────────────

// Redirect to /dashboard if already logged in
function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

// Redirect to /login if not logged in
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  return user ? children : <Navigate to="/login" replace />;
}

// Redirect students away from faculty-only pages
function FacultyRoute({ children }) {
  const { user, loading, isFaculty } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return isFaculty ? children : <Navigate to="/dashboard" replace />;
}

// Redirect faculty away from student-only pages
function StudentRoute({ children }) {
  const { user, loading, isStudent } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return isStudent ? children : <Navigate to="/dashboard" replace />;
}

function FullPageSpinner() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center",
      background: "var(--bg)",
    }}>
      <span className="spinner spinner-dark" style={{ width: 32, height: 32, borderWidth: 3 }} />
    </div>
  );
}

// ── Router ─────────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Shared (both roles) */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/jobs"      element={<PrivateRoute><JobsPage /></PrivateRoute>} />

      {/* Student only */}
      <Route path="/profile"      element={<StudentRoute><ProfilePage /></StudentRoute>} />
      <Route path="/applications" element={<StudentRoute><ApplicationsPage /></StudentRoute>} />

      {/* Faculty only */}
      <Route path="/post-job"               element={<FacultyRoute><PostJobPage /></FacultyRoute>} />
      <Route path="/my-posts"               element={<FacultyRoute><MyPostsPage /></FacultyRoute>} />
      <Route path="/jobs/:id/applicants"    element={<FacultyRoute><ApplicantsPage /></FacultyRoute>} />

      {/* Fallback */}
      <Route path="/"   element={<Navigate to="/dashboard" replace />} />
      <Route path="*"   element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
