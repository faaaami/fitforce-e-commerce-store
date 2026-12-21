import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../Contexts/AuthContext";

/**
 * Returns a check for actions that need an account (cart, wishlist).
 * Signed-out visitors are sent to login and brought back afterwards.
 */
export const useAuthGate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (message = "Please sign in to continue") => {
    if (user) return true;
    toast.info(message);
    navigate("/login", { state: { from: location.pathname + location.search } });
    return false;
  };
};
