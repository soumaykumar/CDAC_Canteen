
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "../../pages/Home";
import Login from "../../pages/Login";
import Register from "../../pages/Register";
import Menu from "../../pages/Menu";
import Profile from "../../pages/Profile";
import Cart from "../../pages/Cart";
import MyOrders from "../../pages/MyOrders";

import AdminDashboard from "../../pages/AdminDashboard";
import AdminLogin from "../../pages/AdminLogin";
import AdminRegister from "../../pages/AdminRegister";

// Student protected route
function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

// Student public route
function PublicRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  return isLoggedIn ? <Navigate to="/home" replace /> : children;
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
        element={<PublicRoute><Login /></PublicRoute>}
      />

      <Route
        path="/register"
        element={<PublicRoute><Register /></PublicRoute>}
      />

      <Route
        path="/home"
        element={<ProtectedRoute><Home /></ProtectedRoute>}
      />

      <Route
        path="/menu"
        element={<ProtectedRoute><Menu /></ProtectedRoute>}
      />

      <Route
        path="/profile"
        element={<ProtectedRoute><Profile /></ProtectedRoute>}
      />

      <Route
        path="/cart"
        element={<ProtectedRoute><Cart /></ProtectedRoute>}
      />

      <Route
        path="/my-orders"
        element={<ProtectedRoute><MyOrders /></ProtectedRoute>}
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

      {/* INVALID ROUTE */}

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}
