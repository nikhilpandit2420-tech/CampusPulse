// frontend/src/services/api.js
// Central Axios instance. All API calls go through here.

import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",          // Vite proxies /api → localhost:5000
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handling
api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Token expired → force logout
    if (error.response?.status === 401) {
      const isLoginRoute = error.config.url.includes("/auth/login");
      if (!isLoginRoute) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ── Named service helpers ──────────────────────────────────────────────────────

export const authService = {
  register: (data)   => api.post("/auth/register", data),
  login:    (data)   => api.post("/auth/login", data),
  getMe:    ()       => api.get("/auth/me"),
};

export const profileService = {
  get:    ()     => api.get("/profile"),
  save:   (data) => api.post("/profile", data),
};

export const jobService = {
  getAll:       ()       => api.get("/jobs"),
  getById:      (id)     => api.get(`/jobs/${id}`),
  create:       (data)   => api.post("/jobs", data),
  getMyPosts:   ()       => api.get("/jobs/my-posts"),
  getApplicants:(id)     => api.get(`/jobs/${id}/applicants`),
};

export const applicationService = {
  getMine:       ()              => api.get("/applications"),
  apply:         (data)          => api.post("/applications/apply", data),
  updateStatus:  (id, status)    => api.patch(`/applications/${id}/status`, { status }),
};
