import { Link } from "react-router-dom";
import "../../styles/Footer.css";

function Footer() {
  return (
    <footer className="footer">
      {/* MAIN FOOTER */}
      <div className="footer-container">
        {/* BRAND */}
        <div className="footer-brand">
          <h2>
            Campus <span>Crave.</span>
          </h2>

          <p className="footer-tagline">Your Campus, Your Canteen.</p>

          <p className="footer-description">
            Making campus food ordering easier. Browse your favourites, order
            online and enjoy more time with friends.
          </p>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-links">
          <h3>Quick Links</h3>

          <Link to="/home">Home</Link>
          <Link to="/menu">Explore Menu</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/wallet">My Wallet</Link>
        </div>

        {/* ACCOUNT */}
        <div className="footer-links">
          <h3>Your Account</h3>

          <Link to="/profile">My Profile</Link>
          <Link to="/settings">Account Settings</Link>
          <Link to="/feedback">Feedback</Link>
          <Link to="/admin/login">Admin Portal</Link>
        </div>

        {/* CONTACT / INFORMATION */}
        <div className="footer-info">
          <h3>Campus Crave</h3>

          <p>
            <span>☕</span>
            Made for CDAC campus students
          </p>

          <p>
            <span>🥪</span>
            Fresh food. Easy ordering.
          </p>

          <p>
            <span>♡</span>
            Skip queues during your breaks.
          </p>
        </div>
      </div>

      {/* BOTTOM FOOTER */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Campus Crave. All rights reserved.</p>

        <p>
          Made with <span>♥</span> for campus life.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
