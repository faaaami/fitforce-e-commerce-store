import { Navigate } from "react-router-dom";
import { getAdminUser, isAdminAuthenticated, isAdminRole } from "./AdminAuth";

const AdminPublicRoute = ({ children }) => {
  if (!isAdminAuthenticated()) return children;
  if (!isAdminRole(getAdminUser()?.role)) return <Navigate to="/" replace />;
  return <Navigate to="/admin/dashboard" replace />;
};

export default AdminPublicRoute;
