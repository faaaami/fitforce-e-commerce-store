import { Navigate } from "react-router-dom";
import { getAdminUser, isAdminAuthenticated, isAdminRole } from "./AdminAuth";

const AdminProtectedRoute = ({ children }) => {
  if (!isAdminAuthenticated()) return <Navigate to="/admin/login" replace />;
  if (!isAdminRole(getAdminUser()?.role)) return <Navigate to="/" replace />;
  return children;
};

export default AdminProtectedRoute;
