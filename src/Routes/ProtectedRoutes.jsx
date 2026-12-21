import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../Contexts/AuthContext";

/** Sends signed-out visitors to login, remembering where they were going. */
const ProtectedRoutes = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search, fromState: location.state }}
      />
    );
  }

  return children;
};

export default ProtectedRoutes;
