import { Navigate } from "react-router-dom";
import { isAdminAuthenticated } from "./AdminAuth";

const AdminProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("adminUser"));

  if (!isAdminAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }

  if (
    user?.role !== "admin" &&
    user?.role !== "superadmin"
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminProtectedRoute;