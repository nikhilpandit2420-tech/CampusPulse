# 🎓 Campus Placement Intelligence Platform

> AI-Assisted Campus Placement Intelligence and Recruitment Management Platform

A clean, scalable full-stack application foundation built with **React + Vite**, **Node.js + Express**, and **PostgreSQL**.

---

## 📁 Project Structure

```
campus-placement-platform/
│
├── frontend/                        # React app (Vite)
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # Static assets (images, icons, fonts)
│   │   ├── components/              # Reusable UI components
│   │   │   ├── StatusCard.jsx
│   │   │   └── StatusCard.module.css
│   │   ├── pages/                   # One folder per route/page
│   │   │   ├── HomePage.jsx
│   │   │   └── HomePage.module.css
│   │   ├── services/                # API calls (axios instances, API functions)
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css                # Global styles + CSS variables
│   │   └── main.jsx                 # React entry point
│   ├── .env                         # Frontend env vars (VITE_ prefix)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/                         # Node.js + Express server
│   ├── config/
│   │   └── db.js                    # PostgreSQL connection pool
│   ├── controllers/                 # Business logic (one file per domain)
│   │   └── testController.js
│   ├── middleware/                  # Custom Express middleware
│   │   ├── errorHandler.js
│   │   └── requestLogger.js
│   ├── models/                      # (Future) DB query functions per entity
│   ├── routes/                      # Route definitions (one file per domain)
│   │   └── testRoutes.js
│   ├── .env                         # Backend secrets (DB creds, port, etc.)
│   ├── .env.example                 # Safe-to-commit template
│   ├── package.json
│   └── server.js                    # Express app entry point
│
├── database/
│   ├── schema.sql                   # Table definitions (run once to set up)
│   └── seed.sql                     # Sample data for development
│
├── .gitignore
└── README.md
```

---

## ⚙️ Prerequisites

Make sure you have these installed:

| Tool       | Version  | Check with         |
|------------|----------|--------------------|
| Node.js    | ≥ 18.x   | `node --version`   |
| npm        | ≥ 9.x    | `npm --version`    |
| PostgreSQL | ≥ 14.x   | `psql --version`   |

---

## 🚀 Step-by-Step Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd campus-placement-platform
```

---

### 2. Set up the Database (PostgreSQL)

#### a. Create the database

```bash
psql -U postgres
```

Inside the psql shell:

```sql
CREATE DATABASE campus_placement_db;
\q
```

#### b. Run the schema

```bash
psql -U postgres -d campus_placement_db -f database/schema.sql
```

This creates the `users` table and inserts 3 test rows.

#### c. (Optional) Insert more seed data

```bash
psql -U postgres -d campus_placement_db -f database/seed.sql
```

---

### 3. Set up the Backend

```bash
cd backend
npm install
```

#### Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your actual PostgreSQL credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=campus_placement_db
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

CLIENT_URL=http://localhost:5173
```

#### Start the backend

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

Backend will run at: **http://localhost:5000**

---

### 4. Set up the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

### 5. Verify Everything is Connected

Open **http://localhost:5173** in your browser.

| Button          | What it tests                              | Expected Result          |
|-----------------|--------------------------------------------|--------------------------|
| Test Backend    | `GET /api/test` — Express server           | `{ message: "Backend working" }` |
| Test Database   | `GET /api/test/db` — PostgreSQL query      | List of users from DB    |

---

## 🛠️ API Endpoints

| Method | Endpoint        | Description                     |
|--------|-----------------|---------------------------------|
| GET    | `/`             | Server health check             |
| GET    | `/api/test`     | Verify backend is running       |
| GET    | `/api/test/db`  | Verify DB connection + get users|

---

## 📐 Naming Conventions

| Item               | Convention           | Example                    |
|--------------------|----------------------|----------------------------|
| React components   | PascalCase           | `StatusCard.jsx`           |
| CSS modules        | Same as component    | `StatusCard.module.css`    |
| Pages              | PascalCase + Page    | `HomePage.jsx`             |
| Backend routes     | camelCase + Routes   | `testRoutes.js`            |
| Backend controllers| camelCase + Controller | `testController.js`      |
| DB tables          | snake_case, plural   | `users`, `job_posts`       |
| DB columns         | snake_case           | `created_at`, `user_id`    |
| Env variables      | UPPER_SNAKE_CASE     | `DB_PASSWORD`, `PORT`      |

---

## 🔮 Planned Modules (Future Steps)

- [ ] Step 1: Authentication (JWT + bcrypt)
- [ ] Step 2: Student Module (profile, resume, skills)
- [ ] Step 3: Company Module (registration, job postings)
- [ ] Step 4: Job Application Flow
- [ ] Step 5: AI Resume Screening
- [ ] Step 6: Interview Scheduling
- [ ] Step 7: Analytics Dashboard
- [ ] Step 8: Notifications (email/SMS)

---

## 🧰 Tech Stack

| Layer     | Technology         | Purpose                          |
|-----------|--------------------|----------------------------------|
| Frontend  | React 18 + Vite    | UI framework                     |
| Styling   | CSS Modules        | Scoped component styles          |
| HTTP      | Axios              | API calls from frontend          |
| Backend   | Node.js + Express  | REST API server                  |
| Database  | PostgreSQL + pg    | Relational data storage          |
| Env       | dotenv             | Secrets management               |
| Dev tool  | Nodemon            | Auto-restart backend on changes  |

---

## 🐛 Common Issues

**Backend won't connect to DB?**
- Check your `.env` credentials match your PostgreSQL setup
- Make sure PostgreSQL service is running: `sudo service postgresql start`

**Frontend can't reach backend?**
- Ensure backend is running on port 5000
- Check `vite.config.js` proxy settings

**psql: command not found?**
- Add PostgreSQL bin to your PATH, or use the full path to psql

---

## 📄 License

MIT
