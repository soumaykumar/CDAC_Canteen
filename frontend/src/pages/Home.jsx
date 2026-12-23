import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../styles/Home.css";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { apiRequest } from "../api/api";
import { useCart } from "../context/CartContext";
import { DefaultFood, Thali, resolveFoodImage } from "../utils/foodImages";

function Home() {
  const [specials, setSpecials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const { changeQuantity } = useCart();

  useEffect(() => {
    let active = true;

    async function loadSpecials() {
      try {
        const items = await apiRequest("/api/menu?special=true&availableOnly=true");
        if (active) {
          setSpecials(Array.isArray(items) ? items.slice(0, 3) : []);
        }
      } catch {
        if (active) {
          setSpecials([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSpecials();
    return () => {
      active = false;
    };
  }, []);

  const handleQuickAdd = (item) => {
    changeQuantity(item, 1);
    setToast(`Added ${item.name} to your cart!`);
    setTimeout(() => setToast(""), 2200);
  };

  return (
    <>
      <Navbar />

      <main className="home-page">
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-content">
            <span className="hero-label">YOUR CAMPUS, YOUR CANTEEN</span>

            <h1>
              Cravings Meet
              <br />
              Convenience.
            </h1>

            <p>
              From your favourite chai to crispy campus snacks, everything you
              crave is just a few clicks away. Order ahead and enjoy your break.
            </p>

            <div className="hero-buttons">
              <Link to="/menu" className="primary-btn">
                Explore Menu <span>→</span>
              </Link>

              <Link to="/wallet" className="secondary-btn">
                Campus Wallet
              </Link>
            </div>

            <div className="hero-note">
              <span>✓</span>
              Easy ordering · Campus Wallet · Live pickup status
            </div>
          </div>

          <div className="hero-image">
            <img src={DefaultFood} alt="Fresh CDAC canteen food and snacks" />

            <div className="hero-image-caption">
              <span>Made for your cravings</span>
              <strong>Every break deserves a treat.</strong>
            </div>
          </div>
        </section>

        {/* TODAY'S SPECIALS */}
        <section className="specials-section">
          <div className="section-heading">
            <div>
              <span className="section-label">MADE FOR YOU</span>
              <h2>Today's Specials</h2>
              <p>Freshly curated canteen picks straight from our live menu.</p>
            </div>

            <Link to="/menu" className="view-menu-link">
              View Full Menu →
            </Link>
          </div>

          {loading ? (
            <p className="text-center text-sm text-[#777080] py-8">
              Loading today's specials...
            </p>
          ) : specials.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-[#777080] mb-4">
                Check out our complete menu for freshly prepared items!
              </p>
              <Link to="/menu" className="primary-btn">
                Browse Full Menu →
              </Link>
            </div>
          ) : (
            <div className="specials-grid">
              {specials.map((item) => (
                <article className="food-card" key={item.id}>
                  <div className="food-image">
                    <img
                      src={resolveFoodImage(item.imageKey)}
                      alt={item.name}
                    />
                    <span className="food-tag">{item.category}</span>
                  </div>

                  <div className="food-details">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>

                    <div className="food-bottom">
                      <strong>₹{item.price}</strong>

                      <button
                        type="button"
                        className="add-btn"
                        onClick={() => handleQuickAdd(item)}
                      >
                        + Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* NO MORE QUEUES */}
        <section className="canteen-section">
          <div className="canteen-image">
            <img src={Thali} alt="Fresh Indian Veg Thali at CDAC canteen" />
          </div>

          <div className="canteen-content">
            <span className="section-label">A BETTER CAMPUS BREAK</span>

            <h2>
              No More Queues.
              <br />
              More Time for You.
            </h2>

            <p>
              Skip the waiting and make your canteen experience simpler. Browse
              the live menu, pay with your Campus Wallet or UPI, track live
              preparation status, and collect your order when it's ready.
            </p>

            <Link to="/menu" className="primary-btn">
              Order Your Favourites →
            </Link>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="home-cta">
          <div>
            <span>CAMPUS FEEDBACK</span>
            <h2>Have a suggestion for our canteen?</h2>
            <p>
              Share your dish requests, food ratings, or service feedback
              directly with the canteen administrator.
            </p>
          </div>
          <Link to="/feedback" className="cta-btn">
            Share Feedback →
          </Link>
        </section>
      </main>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#302344] px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          ✓ {toast}
        </div>
      )}

      <Footer />
    </>
  );
}

export default Home;
