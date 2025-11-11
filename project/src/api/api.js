import axios from "axios";

// ✅ Axios instance with cookie-based auth
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // important for cookies
});

// ✅ Response interceptor (handle expired sessions)
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      console.warn("⚠️ Session expired — redirecting to login...");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

// ===========================
// 🟢 ADMIN AUTH
// ===========================

// ✅ Login
export const loginAdmin = (email, password) =>
  api.post("/auth/login", { email, password });

// ✅ Get Admin Profile
export const getAdminProfile = () => api.get("/auth/profile");

// ✅ Update Admin Profile
export const updateAdminProfile = (data) => api.put("/auth/profile", data);

// ✅ Change Password
export const changePassword = (oldPassword, newPassword) =>
  api.put("/auth/change-password", { oldPassword, newPassword });

// ✅ Logout
export const logoutAdmin = () =>
  api.post("/auth/logout").finally(() => {
    window.location.href = "/login";
  });

// ✅ Settings
export const getSettings = () => api.get("/settings");
export const updateSettings = (data) => api.put("/settings", data);

// ✅ Notifications
export const fetchNotifications = () => api.get("/notifications");

// ✅ Stats
export const fetchStats = () => api.get("/stats");

export default api;








