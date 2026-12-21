import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";

// LAYOUTS
import StoreLayout from "./Layouts/StoreLayout";
import CheckoutLayout from "./Layouts/CheckoutLayout";

// STORE PAGES
import Home from "./Pages/Home";
import Products from "./Pages/Products";
import ProductDetails from "./Pages/ProductDetails";
import Cart from "./Pages/Cart";
import Wishlist from "./Pages/Wishlist";
import Checkout from "./Pages/Checkout";
import OrderSuccess from "./Pages/OrderSuccess";
import OrderDetails from "./Pages/OrderDetails";
import Profile from "./Pages/Profile";
import AddAddress from "./Pages/AddAddress";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import ResetPassword from "./Pages/ResetPassword";
import About from "./Pages/About";
import Contact from "./Pages/Contact";
import AiAssistant from "./Components/AiAssistant";
import RealtimeNotifications from "./Components/RealtimeNotifications";

// ROUTE GUARDS
import ProtectedRoutes from "./Routes/ProtectedRoutes";
import PublicRoute from "./Routes/PublicRoute";

// ADMIN
import AdminLogin from "./Admin/AdminLogin";
import AdminLayout from "./Admin/AdminLayout";
import AdminProtectedRoute from "./Admin/Context/AdminProtectedRoute";
import AdminPublicRoute from "./Admin/Context/AdminPublicRoute";
import AdminProducts from "./Admin/Pages/AdminProducts";
import AdminDashboard from "./Admin/Pages/AdminDashboard";
import AdminOrders from "./Admin/Pages/AdminOrders";
import AdminUsers from "./Admin/Pages/AdminUsers";
import AdminCategories from "./Admin/Pages/AdminCategories";
import AdminDeletedProducts from "./Admin/Pages/AdminDeletedProducts";
import AdminMessages from "./Admin/Pages/AdminMessages";
import AdminNotifications from "./Admin/Pages/AdminNotifications";
import AdminReviews from "./Admin/Pages/AdminReviews";
import AdminCoupons from "./Admin/Pages/AdminCoupons";

/** Old checkout URLs (/addresses, /payment) now open the one-page checkout, keeping Buy Now state. */
const ToCheckout = () => {
  const location = useLocation();
  return <Navigate to="/checkout" state={location.state} replace />;
};

/** Old /category/:name links now open the filtered shop page. */
const ToCategory = () => {
  const { category } = useParams();
  return <Navigate to={`/products?category=${encodeURIComponent(category)}`} replace />;
};

const protect = (page) => <ProtectedRoutes>{page}</ProtectedRoutes>;
const guestOnly = (page) => <PublicRoute>{page}</PublicRoute>;

function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      <Routes>
        {/* ================= STORE ================= */}
        <Route element={<StoreLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/category/:category" element={<ToCategory />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/login" element={guestOnly(<Login />)} />
          <Route path="/signin" element={guestOnly(<Signup />)} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/cart" element={protect(<Cart />)} />
          <Route path="/wishlist" element={protect(<Wishlist />)} />
          <Route path="/profile" element={protect(<Profile />)} />
          <Route path="/orderdetails/:id" element={protect(<OrderDetails />)} />
          <Route path="/add-address" element={protect(<AddAddress />)} />
        </Route>

        {/* ================= CHECKOUT ================= */}
        <Route element={<CheckoutLayout />}>
          <Route path="/checkout" element={protect(<Checkout />)} />
          <Route path="/ordersuccess" element={protect(<OrderSuccess />)} />
        </Route>
        <Route path="/addresses" element={<ToCheckout />} />
        <Route path="/payment" element={<ToCheckout />} />

        {/* ================= ADMIN ================= */}
        <Route
          path="/admin/login"
          element={
            <AdminPublicRoute>
              <AdminLogin />
            </AdminPublicRoute>
          }
        />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="deleted-products" element={<AdminDeletedProducts />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="notifications" element={<AdminNotifications />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <RealtimeNotifications />

      {!isAdmin && <AiAssistant />}

      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
        style={{ top: "7.5rem" }}
      />
    </>
  );
}

export default App;
