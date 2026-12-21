import "./App.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Routes, Route, Navigate } from "react-router-dom";

// USER PAGES
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import ResetPassword from "./Pages/ResetPassword";
import Home from "./Pages/Home";
import Products from "./Pages/Products";
import ProductDetails from "./Pages/ProductDetails";
import Cart from "./Pages/Cart";
import Profile from "./Pages/Profile";
import Wishlist from "./Pages/Wishlist";
import Checkout from "./Pages/Checkout";
import OrderSuccess from "./Pages/OrderSuccess";
import About from "./Pages/About";
import Payment from "./Pages/Payment";
import OrderDetails from "./Pages/OrderDetails";
import Contact from "./Pages/Contact";
import AddAddress from "./Pages/AddAddress";
import Addresses from "./Pages/Addresses";
import CategoryPage from "./Pages/CategoryPage";
import AiAssistant from "./Components/AiAssistant";

// ROUTES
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

function App() {
  return (
    <>
    <AiAssistant/>
      <Routes>

        {/* ================= PUBLIC USER ROUTES ================= */}
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />

      <Route path="/category/:category"element={<CategoryPage />}/>

        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* ================= AUTH ROUTES ================= */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/signin"
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />

        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ================= PROTECTED USER ROUTES ================= */}
        <Route
          path="/cart"
          element={
            <ProtectedRoutes>
              <Cart />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoutes>
              <Profile />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoutes>
              <Wishlist />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoutes>
              <Checkout />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/payment"
          element={
            <ProtectedRoutes>
              <Payment />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/ordersuccess"
          element={
            <ProtectedRoutes>
              <OrderSuccess />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/orderdetails/:id"
          element={
            <ProtectedRoutes>
              <OrderDetails />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/addresses"
          element={
            <ProtectedRoutes>
              <Addresses />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/add-address"
          element={
            <ProtectedRoutes>
              <AddAddress />
            </ProtectedRoutes>
          }
        />

        {/* ================= ADMIN AUTH ================= */}
        <Route
          path="/admin/login"
          element={
            <AdminPublicRoute>
              <AdminLogin />
            </AdminPublicRoute>
          }
        />

        {/* redirect /admin → dashboard */}
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* ================= ADMIN PANEL ================= */}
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
        </Route>

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />
    </>
  );
}

export default App;