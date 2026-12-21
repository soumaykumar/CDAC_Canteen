
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import Thali from "../assets/images/thali.jpg";
import Rajma from "../assets/images/rajma.jpg";
import Samosa from "../assets/images/samosa.jpg";
import Sandwich from "../assets/images/sandwhich.jpg";
import MasalaChai from "../assets/images/masala_chai.jpg";
import FilterCoffee from "../assets/images/filter_coffee.jpg";
import DaalChawal from "../assets/images/Daal_Chawal.jpg";
import AlooParatha from "../assets/images/Aloo_paratha.jpg";
import "../styles/Menu.css";

const menuItems = [
  { id: 1, name: "Veg Thali", category: "Meals", price: 90, description: "Dal, sabzi, rice, roti and salad.", image: Thali },
  { id: 2, name: "Rajma Chawal", category: "Meals", price: 70, description: "Rajma served with steamed rice.", image: Rajma },
  { id: 3, name: "Samosa", category: "Snacks", price: 20, description: "Crispy pastry with spicy potato filling.", image: Samosa },
  { id: 4, name: "Veg Sandwich", category: "Snacks", price: 50, description: "Toasted sandwich with fresh vegetables.", image: Sandwich },
  { id: 5, name: "Masala Chai", category: "Drinks", price: 20, description: "Hot tea with ginger and cardamom.", image: MasalaChai },
  { id: 6, name: "Coffee", category: "Drinks", price: 50, description: "Chilled creamy coffee.", image: FilterCoffee },
  { id: 7, name: "Daal Chawal", category: "Meals", price: 40, description: "A simple and satisfying meal.", image: DaalChawal },
  { id: 8, name: "Aloo Paratha", category: "Breakfast", price: 40, description: "Hot aloo paratha served with curd.", image: AlooParatha },
];

const CART_KEY = "campusCraveCart";

function getSavedCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function Menu() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(getSavedCart);

  const categories = [
    "All",
    ...new Set(menuItems.map((item) => item.category)),
  ];

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const categoryMatch =
        activeCategory === "All" || item.category === activeCategory;

      const searchMatch = item.name.toLowerCase().includes(term);

      return categoryMatch && searchMatch;
    });
  }, [activeCategory, search]);

  const saveCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
  };

  const changeQuantity = (item, amount) => {
    const existing = cart.find((cartItem) => cartItem.id === item.id);

    let updatedCart;

    if (existing) {
      updatedCart = cart
        .map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + amount }
            : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0);
    } else if (amount > 0) {
      updatedCart = [...cart, { ...item, quantity: 1 }];
    } else {
      updatedCart = cart;
    }

    saveCart(updatedCart);
  };

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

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
              From filling meals to your favourite chai and snacks,
              discover something delicious for every campus break.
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
              <p>Find your favourite food at affordable prices.</p>
            </div>

            <div className="menu-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search food..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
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

          <div className="menu-food-grid">
            {filteredItems.map((item) => {
              const quantity =
                cart.find((cartItem) => cartItem.id === item.id)?.quantity || 0;

              return (
                <article className="menu-food-card" key={item.id}>
                  <div className="menu-food-image">
                    <img src={item.image} alt={item.name} />
                    <span className="menu-food-tag">{item.category}</span>
                  </div>

                  <div className="menu-food-info">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>

                    <div className="menu-food-bottom">
                      <strong>₹{item.price}</strong>

                      <div className="menu-quantity">
                        <button
                          onClick={() => changeQuantity(item, -1)}
                          disabled={quantity === 0}
                          aria-label={`Remove one ${item.name}`}
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        <button
                          onClick={() => changeQuantity(item, 1)}
                          aria-label={`Add one ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {filteredItems.length === 0 && (
              <div className="menu-empty">
                <h3>No food items found!</h3>
                <p>Try searching for something else.</p>
              </div>
            )}
          </div>

        </section>

        {/* ORDER SUMMARY */}

        {totalItems > 0 && (
          <div className="menu-order-summary">
            <div>
              <span>{totalItems} Items Selected</span>
              <strong>₹{totalPrice}</strong>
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
