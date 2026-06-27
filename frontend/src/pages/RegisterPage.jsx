// frontend/src/pages/RegisterPage.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import styles from "./AuthPage.module.css";
import "../components/common/index.css";

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", password: "", role: "student",
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.register(form);
      login(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.decorPanel}>
        <div className={styles.decorContent}>
          <div className={styles.decorIcon}>🎓</div>
          <h2 className={styles.decorTitle}>Start Your Journey</h2>
          <p className={styles.decorText}>
            Join thousands of students and faculty on the AI-powered campus placement platform.
          </p>
          <ul className={styles.decorList}>
            <li>✦ Smart eligibility matching</li>
            <li>✦ One-click job applications</li>
            <li>✦ Real-time application tracking</li>
          </ul>
        </div>
      </div>

      <div className={styles.formPanel}>
        <div className={styles.formBox}>
          <div className={styles.formHeader}>
            <h1 className={styles.formTitle}>Create Account</h1>
            <p className={styles.formSub}>
              Already have an account? <Link to="/login" className={styles.link}>Sign in</Link>
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="field">
              <label>Full Name</label>
              <input
                className="input"
                name="name"
                placeholder="e.g. Rahul Gupta"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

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
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>

            <div className="field">
              <label>I am a</label>
              <div className={styles.roleToggle}>
                {["student", "faculty"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`${styles.roleBtn} ${form.role === r ? styles.roleBtnActive : ""}`}
                    onClick={() => setForm((p) => ({ ...p, role: r }))}
                  >
                    {r === "student" ? "👨‍🎓 Student" : "👩‍🏫 Faculty"}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account…</> : "Create Account →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
