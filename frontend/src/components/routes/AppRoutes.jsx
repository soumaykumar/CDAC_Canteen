import { Routes, Route } from "react-router-dom";
import Home from "../../pages/Home.jsx";
import Login from "../../pages/Login.jsx";
import Register from "../../pages/Register.jsx";
import Menu from "../../pages/Menu.jsx";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/Studentdashboard" element={<Studentdashboard />} />
    </Routes>
  );
}

export default AppRoutes;
