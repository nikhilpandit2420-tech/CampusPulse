-- =============================================================
-- campus_placement_db  —  Phase 1 Schema
-- Run: psql -U <user> -d campus_placement_db -f database/schema.sql
-- =============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Drop tables (order matters — children before parents) ──────────────────────
DROP TABLE IF EXISTS applications   CASCADE;
DROP TABLE IF EXISTS jobs            CASCADE;
DROP TABLE IF EXISTS student_profiles CASCADE;
DROP TABLE IF EXISTS users           CASCADE;

-- ── 1. users ───────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100)        NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  password    TEXT                NOT NULL,            -- bcrypt hash
  role        VARCHAR(20)         NOT NULL DEFAULT 'student'
                CHECK (role IN ('student', 'faculty')),
  created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- ── 2. student_profiles ────────────────────────────────────────────────────────
CREATE TABLE student_profiles (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cgpa        NUMERIC(4,2)        NOT NULL CHECK (cgpa >= 0 AND cgpa <= 10),
  branch      VARCHAR(100)        NOT NULL,
  skills      JSONB               NOT NULL DEFAULT '[]',   -- array of strings
  resume_url  TEXT,
  phone       VARCHAR(20),
  graduation_year INT,
  bio         TEXT,
  created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- ── 3. jobs ────────────────────────────────────────────────────────────────────
CREATE TABLE jobs (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title             VARCHAR(200)  NOT NULL,
  company_name      VARCHAR(200)  NOT NULL,
  description       TEXT          NOT NULL,
  location          VARCHAR(150),
  job_type          VARCHAR(50)   DEFAULT 'Full-time'
                      CHECK (job_type IN ('Full-time', 'Internship', 'Part-time', 'Contract')),
  salary_range      VARCHAR(100),
  eligibility_cgpa  NUMERIC(4,2)  NOT NULL CHECK (eligibility_cgpa >= 0 AND eligibility_cgpa <= 10),
  eligible_branches JSONB         NOT NULL DEFAULT '[]',  -- array of branch strings
  deadline          DATE          NOT NULL,
  created_by        UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_active         BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ── 4. applications ────────────────────────────────────────────────────────────
CREATE TABLE applications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  job_id      UUID NOT NULL REFERENCES jobs(id)   ON DELETE CASCADE,
  status      VARCHAR(50)  NOT NULL DEFAULT 'Applied'
                CHECK (status IN ('Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected')),
  cover_note  TEXT,
  applied_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

  -- Prevent a student from applying to the same job twice
  CONSTRAINT unique_application UNIQUE (student_id, job_id)
);

-- ── Indexes for common queries ─────────────────────────────────────────────────
CREATE INDEX idx_jobs_created_by      ON jobs(created_by);
CREATE INDEX idx_jobs_deadline        ON jobs(deadline);
CREATE INDEX idx_jobs_is_active       ON jobs(is_active);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_job     ON applications(job_id);

-- ── Auto-update updated_at trigger ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON student_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_jobs_updated_at
  BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Seed data ──────────────────────────────────────────────────────────────────
-- Password for all seed users: "password123"  (bcrypt hash below)
INSERT INTO users (name, email, password, role) VALUES
  ('Dr. Priya Sharma',   'faculty@college.edu',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'faculty'),
  ('Rahul Gupta',        'rahul@student.edu',    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
  ('Ananya Singh',       'ananya@student.edu',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student')
ON CONFLICT (email) DO NOTHING;

SELECT 'Schema setup complete ✅' AS status;
SELECT role, COUNT(*) FROM users GROUP BY role;
