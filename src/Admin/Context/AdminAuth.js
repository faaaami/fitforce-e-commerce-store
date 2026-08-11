import { jwtDecode } from "jwt-decode";

export const isAdminAuthenticated = () => {
  const token = localStorage.getItem("adminToken");

  if (!token) return false;

  try {
    const decoded = jwtDecode(token);

    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");
      return false;
    }

    return true;
  } catch {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    return false;
  }
};