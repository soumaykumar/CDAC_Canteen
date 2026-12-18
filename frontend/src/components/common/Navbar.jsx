import { Link } from "react-router-dom";
import { useState } from "react";
import logo from "../../assets/images/Campus Crave Logo.png";
import "../../styles/Navbar.css";

function Navbar() {
  const [search, setSearch] = useState("");

  return (
    <header className="navbar">

      {/* Top Row */}
      <div className="navbar-top">

        {/* Logo */}
        <div className="navbar-logo">
          <Link to="/">
            <img src={logo} alt="Campus Crave" />
          </Link>
        </div>

        {/* Search Bar */}
        <div className="navbar-search">
          <input
            type="text"
            placeholder="Search your favourite food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Login and Cart */}
        <div className="navbar-actions">

            <Link to="/login" className="login-btn">
              Login
            </Link>

          <Link to="/cart" className="cart-btn">
            🛒
          </Link>
        </div>

      </div>

      {/* Bottom Navigation */}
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
