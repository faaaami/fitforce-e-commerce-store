import { Navigate } from "react-router-dom";
import { useAuth } from "../Contexts/AuthContext";

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  // ❌ if already logged in → block login/signup pages
  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PublicRoute;