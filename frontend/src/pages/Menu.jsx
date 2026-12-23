import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { apiRequest } from "../api/api";
import { useCart } from "../context/CartContext";
import { Thali, resolveFoodImage } from "../utils/foodImages";
import "../styles/Menu.css";

function Menu() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const { cart, totalItems, totalAmount, changeQuantity } = useCart();

  // Keep search synced if user searches from Navbar
  useEffect(() => {
    const q = searchParams.get("search") || "";
    setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    async function fetchMenu() {
      try {
        setLoading(true);
        const data = await apiRequest("/api/menu");
        if (active) {
          setMenuItems(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load menu items.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMenu();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    return ["All", ...new Set(menuItems.map((item) => item.category))];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const categoryMatch =
        activeCategory === "All" || item.category === activeCategory;

      const searchMatch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        (item.description && item.description.toLowerCase().includes(term)) ||
        item.category.toLowerCase().includes(term);

      return categoryMatch && searchMatch;
    });
  }, [menuItems, activeCategory, search]);

  const handleSearchChange = (value) => {
    setSearch(value);
    if (value.trim()) {
      setSearchParams({ search: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <>
      <Navbar />

      <main className="menu-page">
        {/* MENU HERO */}
        <section className="menu-hero">
          <div className="menu-hero-content">
            <span className="menu-label">CAMPUS CRAVE</span>

            <h1>
              Delicious Food.
              <br />
              <span>Happy Breaks.</span>
            </h1>

            <p>
              From filling meals to your favourite chai and snacks, discover
              freshly prepared items updated live by our CDAC canteen team.
            </p>

            <a href="#food-menu" className="menu-explore-btn">
              Explore Our Menu →
            </a>
          </div>

          <div className="menu-hero-image">
            <img src={Thali} alt="Delicious Veg Thali" />

            <div className="menu-image-tag">
              <span>Freshly Prepared</span>
              <strong>Made for your cravings!</strong>
            </div>
          </div>
        </section>

        <section className="menu-section" id="food-menu">
          <div className="menu-heading">
            <div>
              <span className="menu-label">FRESH & DELICIOUS</span>
              <h2>Explore Our Menu</h2>
              <p>Find your favourite food at affordable student prices.</p>
            </div>

            <div className="menu-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search food..."
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
              />
            </div>
          </div>

          <div className="menu-categories">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "menu-category active"
                    : "menu-category"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {error && (
            <div className="max-w-[1184px] mx-auto mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="max-w-[1184px] mx-auto py-16 text-center text-sm text-[#777080]">
              Loading canteen menu...
            </div>
          ) : (
            <div className="menu-food-grid">
              {filteredItems.map((item) => {
                const quantity =
                  cart.find((cartItem) => cartItem.id === item.id)?.quantity ||
                  0;
                const isAvailable = item.available !== false;

                return (
                  <article
                    className={`menu-food-card ${!isAvailable ? "opacity-70" : ""}`}
                    key={item.id}
                  >
                    <div className="menu-food-image">
                      <img
                        src={resolveFoodImage(item.imageKey)}
                        alt={item.name}
                      />
                      <span className="menu-food-tag">{item.category}</span>
                      {!isAvailable && (
                        <span className="absolute top-3 right-3 rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold text-white">
                          Out of Stock
                        </span>
                      )}
                      {isAvailable && item.special && (
                        <span className="absolute top-3 right-3 rounded-full bg-[#302344] px-3 py-1 text-[10px] font-bold text-[#E9C8F4]">
                          ★ Special
                        </span>
                      )}
                    </div>

                    <div className="menu-food-info">
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>

                      <div className="menu-food-bottom">
                        <strong>₹{item.price}</strong>

                        {isAvailable ? (
                          <div className="menu-quantity">
                            <button
                              type="button"
                              onClick={() => changeQuantity(item, -1)}
                              disabled={quantity === 0}
                              aria-label={`Remove one ${item.name}`}
                            >
                              −
                            </button>

                            <span>{quantity}</span>

                            <button
                              type="button"
                              onClick={() => changeQuantity(item, 1)}
                              aria-label={`Add one ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                            Unavailable
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="menu-empty">
                  <h3>No food items found!</h3>
                  <p>Try searching for something else or switch category.</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* FLOATING ORDER SUMMARY */}
        {totalItems > 0 && (
          <div className="menu-order-summary">
            <div>
              <span>
                {totalItems} {totalItems === 1 ? "Item" : "Items"} Selected
              </span>
              <strong>₹{totalAmount}</strong>
            </div>

            <button type="button" onClick={() => navigate("/cart")}>
              View Cart →
            </button>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Menu;
