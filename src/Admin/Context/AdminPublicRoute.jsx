import React from "react";
import { Navigate } from "react-router-dom";
import { isAdminAuthenticated } from "./AdminAuth";

const AdminPublicRoute = ({ children }) => {
  if (!isAdminAuthenticated()) {
    return children;
  }

  const user = JSON.parse(localStorage.getItem("adminUser"));

  if (
    user?.role !== "admin" &&
    user?.role !== "superadmin"
  ) {
    return <Navigate to="/" replace />;
  }

  return <Navigate to="/admin/dashboard" replace />;
};

export default AdminPublicRoute;