// frontend/src/pages/ProfilePage.jsx
import { useState, useEffect } from "react";
import { profileService } from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import styles from "./ProfilePage.module.css";
import "../components/common/index.css";

const BRANCHES = [
  "Computer Science", "Information Technology", "Electronics & Communication",
  "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
  "Chemical Engineering", "Biotechnology", "MBA", "Other",
];

export default function ProfilePage() {
  const [form, setForm] = useState({
    cgpa: "", branch: "", skills: "", resume_url: "",
    phone: "", graduation_year: "", bio: "",
  });
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [msg,      setMsg]      = useState(null); // { type, text }
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await profileService.get();
      const p   = res.data.profile;
      setForm({
        cgpa:            p.cgpa            || "",
        branch:          p.branch          || "",
        skills:          Array.isArray(p.skills) ? p.skills.join(", ") : p.skills || "",
        resume_url:      p.resume_url      || "",
        phone:           p.phone           || "",
        graduation_year: p.graduation_year || "",
        bio:             p.bio             || "",
      });
      setHasProfile(true);
    } catch (err) {
      // 404 = no profile yet — that's fine
      if (err.response?.status !== 404) console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const payload = {
        ...form,
        cgpa:            parseFloat(form.cgpa),
        graduation_year: form.graduation_year ? parseInt(form.graduation_year) : null,
        skills:          form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      };
      await profileService.save(payload);
      setMsg({ type: "success", text: "Profile saved successfully!" });
      setHasProfile(true);
    } catch (err) {
      const errMsg =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        "Failed to save profile.";
      setMsg({ type: "error", text: errMsg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>My Profile</h1>
            <p className={styles.subtitle}>
              {hasProfile
                ? "Update your academic profile and skills."
                : "Complete your profile to start applying to jobs."}
            </p>
          </div>
          {!hasProfile && (
            <span className="badge badge-rejected" style={{ alignSelf: "flex-start" }}>
              Profile Incomplete
            </span>
          )}
          {hasProfile && (
            <span className="badge badge-selected" style={{ alignSelf: "flex-start" }}>
              ✓ Profile Complete
            </span>
          )}
        </div>

        {loading ? (
          <div className={styles.skeleton} />
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            {msg && (
              <div className={`alert alert-${msg.type}`}>{msg.text}</div>
            )}

            {/* Academic Info */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Academic Information</h2>
              <div className={styles.grid2}>
                <div className="field">
                  <label>CGPA <span className={styles.required}>*</span></label>
                  <input
                    className="input"
                    name="cgpa"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    placeholder="e.g. 8.5"
                    value={form.cgpa}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="field">
                  <label>Branch <span className={styles.required}>*</span></label>
                  <select
                    className="input"
                    name="branch"
                    value={form.branch}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select your branch</option>
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Graduation Year</label>
                  <input
                    className="input"
                    name="graduation_year"
                    type="number"
                    min="2020"
                    max="2035"
                    placeholder="e.g. 2025"
                    value={form.graduation_year}
                    onChange={handleChange}
                  />
                </div>
                <div className="field">
                  <label>Phone Number</label>
                  <input
                    className="input"
                    name="phone"
                    type="tel"
                    placeholder="+91 9876543210"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Skills & Resume */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Skills & Resume</h2>
              <div className="field">
                <label>Skills <span className={styles.hint}>(comma-separated)</span></label>
                <input
                  className="input"
                  name="skills"
                  placeholder="e.g. Python, React, SQL, Machine Learning"
                  value={form.skills}
                  onChange={handleChange}
                />
                {form.skills && (
                  <div className={styles.skillPreview}>
                    {form.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                      <span key={s} className={styles.skillChip}>{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="field">
                <label>Resume URL</label>
                <input
                  className="input"
                  name="resume_url"
                  type="url"
                  placeholder="https://drive.google.com/your-resume"
                  value={form.resume_url}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Bio */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>About Me</h2>
              <div className="field">
                <label>Bio <span className={styles.hint}>(optional)</span></label>
                <textarea
                  className="input"
                  name="bio"
                  rows={4}
                  placeholder="A brief introduction about yourself, your interests, and goals..."
                  value={form.bio}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={styles.formFooter}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <><span className="spinner" /> Saving…</> : "Save Profile"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppLayout>
  );
}
