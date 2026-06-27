// frontend/src/pages/LoginPage.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import styles from "./AuthPage.module.css";
import "../components/common/index.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form,    setForm]    = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.login(form);
      login(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Demo login helper
  const fillDemo = (role) => {
    setForm({
      email:    role === "faculty" ? "faculty@college.edu" : "rahul@student.edu",
      password: "password123",
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.decorPanel}>
        <div className={styles.decorContent}>
          <div className={styles.decorIcon}>🎓</div>
          <h2 className={styles.decorTitle}>Welcome Back</h2>
          <p className={styles.decorText}>
            Sign in to access your campus placement dashboard.
          </p>
          <div className={styles.demoBox}>
            <p className={styles.demoLabel}>Demo Accounts</p>
            <button className={styles.demoBtn} onClick={() => fillDemo("student")}>
              👨‍🎓 Fill Student Demo
            </button>
            <button className={styles.demoBtn} onClick={() => fillDemo("faculty")}>
              👩‍🏫 Fill Faculty Demo
            </button>
            <p className={styles.demoHint}>Password: <code>password123</code></p>
          </div>
        </div>
      </div>

      <div className={styles.formPanel}>
        <div className={styles.formBox}>
          <div className={styles.formHeader}>
            <h1 className={styles.formTitle}>Sign In</h1>
            <p className={styles.formSub}>
              No account? <Link to="/register" className={styles.link}>Create one free</Link>
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="field">
              <label>Email Address</label>
              <input
                className="input"
                name="email"
                type="email"
                placeholder="you@college.edu"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                className="input"
                name="password"
                type="password"
                placeholder="Your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in…</> : "Sign In →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
