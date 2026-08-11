import { Navigate } from "react-router-dom";

const CheckoutProtectedRoute = ({ children }) => {
  const checkoutActive = sessionStorage.getItem("checkoutActive");

  if (!checkoutActive) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default CheckoutProtectedRoute;