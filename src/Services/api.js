import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

let onAuthFailure = null;

export const setAuthFailureHandler = (handler) => {
  onAuthFailure = handler;
};

// Admin panel calls (/admin/...) use the admin session; everything else uses the shopper session.
const isAdminCall = (config) => (config?.url || "").replace(/^\//, "").toLowerCase().startsWith("admin");
const tokenKey = (config) => (isAdminCall(config) ? "adminToken" : "token");

// Login, register, refresh and password reset answer 401 for bad input; never refresh on those.
const isAuthCall = (config) => /^\/?auth\//i.test(config?.url || "");

// ================= REQUEST INTERCEPTOR =================
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(tokenKey(config));
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// One refresh at a time: parallel 401s wait for the same request instead of
// each spending the (rotating) refresh cookie.
let refreshing = null;
const refreshAccessToken = () => {
  if (!refreshing) {
    refreshing = axios
      .post(`${BASE_URL}/auth/refresh-token`, {}, { withCredentials: true })
      .then((res) => {
        const token = res.data?.data?.accessToken;
        if (!token) throw new Error("No access token returned");
        return token;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

const endSession = (config) => {
  if (isAdminCall(config)) {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    if (!window.location.pathname.startsWith("/admin/login")) window.location.assign("/admin/login");
    return;
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  if (onAuthFailure) onAuthFailure();
};

// ================= RESPONSE INTERCEPTOR =================
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const key = tokenKey(original);

    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthCall(original) &&
      localStorage.getItem(key); // only refresh a session that exists

    if (!shouldRefresh) return Promise.reject(error);

    original._retry = true;
    try {
      const token = await refreshAccessToken();
      localStorage.setItem(key, token);
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (refreshError) {
      endSession(original);
      return Promise.reject(refreshError);
    }
  }
);

export default api;
