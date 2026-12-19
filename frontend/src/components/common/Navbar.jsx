
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import logo from "../../assets/images/Campus Crave Logo.png";
import "../../styles/Navbar.css";

function Navbar() {
  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);

  const navigate = useNavigate();

  // Get logged-in student details
  const student = (() => {
    try {
      return JSON.parse(localStorage.getItem("student")) || {};
    } catch {
      return {};
    }
  })();

  const studentData =
    student.student ||
    student.user ||
    student.data?.student ||
    student.data?.user ||
    student.data ||
    student;

  const studentName =
    studentData.name ||
    studentData.studentName ||
    studentData.sname ||
    studentData.fullName ||
    "Campus Student";

  const studentCategory =
    studentData.category || "CDAC Student";

  const studentId =
    studentData.studentId ||
    studentData.id ||
    studentData.prn ||
    studentData.enrollmentNumber ||
    "";

  // Generate initials from student name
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

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("student");
    localStorage.removeItem("token");

    setShowProfile(false);

    navigate("/login", { replace: true });
  };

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

        <div className="navbar-search">
          <input
            type="search"
            placeholder="Search your favourite food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                navigate("/menu");
              }
            }}
          />
        </div>

        {/* PROFILE AND CART */}

        <div className="navbar-actions">

          <Link to="/cart" className="cart-btn">
            🛒
          </Link>

          <div className="profile-container">

            {/* PROFILE BUTTON */}

            <button
              type="button"
              className="profile-btn"
              onClick={() => setShowProfile(!showProfile)}
              aria-expanded={showProfile}
              aria-label="Open profile menu"
            >

              <span className="profile-avatar">
                {initials}
              </span>

              <span className="profile-name">
                {studentName}
              </span>

              <span className="profile-arrow">
                {showProfile ? "▲" : "▼"}
              </span>

            </button>

            {/* PROFILE DROPDOWN */}

            {showProfile && (

              <div className="profile-dropdown">

                {/* STUDENT INFORMATION */}

                <div className="profile-header">

                  <div className="profile-avatar large">
                    {initials}
                  </div>

                  <div className="profile-user-info">

                    <h3>{studentName}</h3>

                    <p>{studentCategory}</p>

                    {studentId && (
                      <small>{studentId}</small>
                    )}

                  </div>

                </div>

                <div className="profile-divider"></div>

                {/* PROFILE LINKS */}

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
                  to="/settings"
                  className="profile-menu-item"
                  onClick={() => setShowProfile(false)}
                >
                  <span>⚙️</span>
                  Account Settings
                </Link>

                <div className="profile-divider"></div>

                {/* LOGOUT */}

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

          <Link to="/home">Home</Link>

          <Link to="/menu">Menu</Link>

          <Link to="/my-orders">My Orders</Link>

          <Link to="/wallet">Wallet</Link>

        </div>

      </nav>

    </header>
  );
}

export default Navbar;
