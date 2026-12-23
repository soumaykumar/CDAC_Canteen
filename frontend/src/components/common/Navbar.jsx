import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import logo from "../../assets/images/Campus Crave Logo.png";
import { apiRequest, clearStudentSession, getStudentUser } from "../../api/api";
import { useCart } from "../../context/CartContext";
import "../../styles/Navbar.css";

function Navbar() {
  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [student, setStudent] = useState(getStudentUser);

  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems, clearCart } = useCart();

  useEffect(() => {
    const syncStudent = () => setStudent(getStudentUser());
    window.addEventListener("student-updated", syncStudent);
    window.addEventListener("storage", syncStudent);
    return () => {
      window.removeEventListener("student-updated", syncStudent);
      window.removeEventListener("storage", syncStudent);
    };
  }, []);

  const studentData = student || {};
  const studentName = studentData.fullName || studentData.name || "Campus Student";
  const studentCategory = studentData.category || "CDAC Student";
  const studentId = studentData.studentId || "";

  const getInitials = (name) => {
    if (!name || name === "Campus Student") return "CS";
    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const initials = getInitials(studentName);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = search.trim();
    if (query) {
      navigate(`/menu?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/menu");
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/api/users/logout", { method: "POST", auth: "student" });
    } catch {
      // Proceed with local logout even if network call fails
    }
    clearStudentSession();
    clearCart();
    setShowProfile(false);
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      {/* TOP ROW */}
      <div className="navbar-top">
        {/* LOGO */}
        <div className="navbar-logo">
          <Link to="/home">
            <img src={logo} alt="Campus Crave" />
          </Link>
        </div>

        {/* SEARCH */}
        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            placeholder="Search your favourite food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search canteen menu"
          />
        </form>

        {/* PROFILE AND CART */}
        <div className="navbar-actions">
          <Link to="/cart" className="cart-btn" aria-label="View Cart">
            🛒
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>

          <div className="profile-container">
            <button
              type="button"
              className="profile-btn"
              onClick={() => setShowProfile(!showProfile)}
              aria-expanded={showProfile}
              aria-label="Open profile menu"
            >
              <span className="profile-avatar">{initials}</span>
              <span className="profile-name">{studentName}</span>
              <span className="profile-arrow">{showProfile ? "▲" : "▼"}</span>
            </button>

            {showProfile && (
              <div className="profile-dropdown">
                <div className="profile-header">
                  <div className="profile-avatar large">{initials}</div>

                  <div className="profile-user-info">
                    <h3>{studentName}</h3>
                    <p>{studentCategory}</p>
                    {studentId && <small>{studentId}</small>}
                  </div>
                </div>

                <div className="profile-divider"></div>

                <Link
                  to="/profile"
                  className="profile-menu-item"
                  onClick={() => setShowProfile(false)}
                >
                  <span>👤</span>
                  My Profile
                </Link>

                <Link
                  to="/my-orders"
                  className="profile-menu-item"
                  onClick={() => setShowProfile(false)}
                >
                  <span>📦</span>
                  My Orders
                </Link>

                <Link
                  to="/wallet"
                  className="profile-menu-item"
                  onClick={() => setShowProfile(false)}
                >
                  <span>💳</span>
                  My Wallet
                </Link>

                <Link
                  to="/feedback"
                  className="profile-menu-item"
                  onClick={() => setShowProfile(false)}
                >
                  <span>💬</span>
                  Feedback
                </Link>

                <Link
                  to="/settings"
                  className="profile-menu-item"
                  onClick={() => setShowProfile(false)}
                >
                  <span>⚙️</span>
                  Account Settings
                </Link>

                <div className="profile-divider"></div>

                <button
                  type="button"
                  className="profile-logout"
                  onClick={handleLogout}
                >
                  <span>↪</span>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM NAVIGATION */}
      <nav className="navbar-bottom">
        <div className="navbar-links">
          <Link to="/home" className={isActive("/home") ? "active-link" : ""}>
            Home
          </Link>
          <Link to="/menu" className={isActive("/menu") ? "active-link" : ""}>
            Menu
          </Link>
          <Link
            to="/my-orders"
            className={isActive("/my-orders") ? "active-link" : ""}
          >
            My Orders
          </Link>
          <Link to="/wallet" className={isActive("/wallet") ? "active-link" : ""}>
            Wallet
          </Link>
          <Link
            to="/feedback"
            className={isActive("/feedback") ? "active-link" : ""}
          >
            Feedback
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
