import { Navigate } from "react-router-dom";
import { useAuth } from "../Contexts/AuthContext";

/** Login and signup pages: signed-in users go back to the store. */
const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;
  return children;
};

export default PublicRoute;
