import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../../pages/Home.jsx";
import Login from "../../pages/Login.jsx";
import Register from "../../pages/Register.jsx";
import Menu from "../../pages/Menu.jsx";
import AdminLogin from "../../pages/AdminLogin.jsx";
import AdminRegister from "../../pages/AdminRegister.jsx";
import AdminDashboard from "../../pages/AdminDashboard.jsx";

function RequireAdmin({ children }) {
  return sessionStorage.getItem("adminToken") ? children : <Navigate to="/admin/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/register" element={<AdminRegister />} />
      <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
