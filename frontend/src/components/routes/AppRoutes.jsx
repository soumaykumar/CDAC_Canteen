import { Routes, Route, Navigate } from "react-router-dom";

import Home from "../../pages/Home";
import Login from "../../pages/Login";
import Register from "../../pages/Register";
import ForgotPassword from "../../pages/ForgotPassword";
import Menu from "../../pages/Menu";
import Profile from "../../pages/Profile";
import Cart from "../../pages/Cart";
import MyOrders from "../../pages/MyOrders";
import Wallet from "../../pages/Wallet";
import Settings from "../../pages/Settings";
import Feedback from "../../pages/Feedback";

import AdminDashboard from "../../pages/AdminDashboard";
import AdminLogin from "../../pages/AdminLogin";
import AdminRegister from "../../pages/AdminRegister";

// Student protected route (requires active student token)
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  return token && isLoggedIn ? children : <Navigate to="/login" replace />;
}

// Student public route
function PublicRoute({ children }) {
  const token = localStorage.getItem("token");
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  return token && isLoggedIn ? <Navigate to="/home" replace /> : children;
}

// Admin protected route
function AdminProtectedRoute({ children }) {
  const token = sessionStorage.getItem("adminToken");

  return token ? children : <Navigate to="/admin/login" replace />;
}

// Admin public route
function AdminPublicRoute({ children }) {
  const token = sessionStorage.getItem("adminToken");

  return token ? <Navigate to="/admin" replace /> : children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* STUDENT ROUTES */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />

      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      <Route
        path="/menu"
        element={
          <ProtectedRoute>
            <Menu />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-orders"
        element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        }
      />

      <Route
        path="/wallet"
        element={
          <ProtectedRoute>
            <Wallet />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/feedback"
        element={
          <ProtectedRoute>
            <Feedback />
          </ProtectedRoute>
        }
      />

      {/* ADMIN ROUTES */}
      <Route
        path="/admin/login"
        element={
          <AdminPublicRoute>
            <AdminLogin />
          </AdminPublicRoute>
        }
      />

      <Route
        path="/admin/register"
        element={
          <AdminPublicRoute>
            <AdminRegister />
          </AdminPublicRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        }
      />

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
