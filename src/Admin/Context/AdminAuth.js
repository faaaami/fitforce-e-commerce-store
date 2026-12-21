import { jwtDecode } from "jwt-decode";

const clearAdminSession = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
};

export const getAdminUser = () => {
  try {
    return JSON.parse(localStorage.getItem("adminUser") || "null");
  } catch {
    return null;
  }
};

/** Roles are stored as "Admin" / "SuperAdmin"; compare without case. */
export const isAdminRole = (role) => ["admin", "superadmin"].includes(String(role || "").toLowerCase());
export const isSuperAdmin = () => String(getAdminUser()?.role || "").toLowerCase() === "superadmin";

export const isAdminAuthenticated = () => {
  const token = localStorage.getItem("adminToken");
  if (!token) return false;

  try {
    const decoded = jwtDecode(token);
    if (decoded.exp * 1000 < Date.now()) {
      clearAdminSession();
      return false;
    }
    return true;
  } catch {
    clearAdminSession();
    return false;
  }
};

export const adminLogout = clearAdminSession;
