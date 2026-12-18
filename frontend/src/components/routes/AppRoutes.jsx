
import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";
import Login from "../../pages/Login";
import Home from "../../pages/Home";
import Menu from "../../pages/Menu";
import Profile from "../../pages/Profile";

function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  return isLoggedIn
    ? children
    : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  return isLoggedIn
    ? <Navigate to="/home" replace />
    : children;
}

function AppRoutes() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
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
        path="*"
        element={<Navigate to="/" replace />}
      />
      <Route
       path="/profile"
       element={
      <ProtectedRoute>
      <Profile />
      </ProtectedRoute>}
      />

      <Route
       path="/settings"
       element={
       <ProtectedRoute>
       <div>Account Settings Page</div>
       </ProtectedRoute> }
      />
    </Routes>
  );
}

export default AppRoutes;
