import { useMemo, useState } from "react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import "../styles/Menu.css";

import Thali from "../assets/images/thali.jpg";
import Rajma from "../assets/images/rajma.jpg";
import Samosa from "../assets/images/samosa.jpg";
import Sandwich from "../assets/images/sandwhich.jpg";
import MasalaChai from "../assets/images/masala_chai.jpg";
import FilterCoffee from "../assets/images/filter_coffee.jpg";
import DaalChawal from "../assets/images/Daal_Chawal.jpg";
import AlooParatha from "../assets/images/Aloo_paratha.jpg";

const menuItems = [
  {
    id: 1,
    name: "Veg Thali",
    category: "Meals",
    price: 90,
    description: "Dal, sabzi, rice, roti and salad.",
    image: Thali,
  },
  {
    id: 2,
    name: "Rajma Chawal",
    category: "Meals",
    price: 70,
    description: "Rajma served with steamed rice.",
    image: Rajma,
  },
  {
    id: 3,
    name: "Samosa",
    category: "Snacks",
    price: 20,
    description: "Crispy pastry with spicy potato filling.",
    image: Samosa,
  },
  {
    id: 4,
    name: "Veg Sandwich",
    category: "Snacks",
    price: 50,
    description: "Toasted sandwich with fresh vegetables.",
    image: Sandwich,
  },
  {
    id: 5,
    name: "Masala Chai",
    category: "Drinks",
    price: 20,
    description: "Hot tea with ginger and cardamom.",
    image: MasalaChai,
  },
  {
    id: 6,
    name: "Coffee",
    category: "Drinks",
    price: 50,
    description: "Chilled creamy coffee.",
    image: FilterCoffee,
  },
  {
    id: 7,
    name: "Daal Chawal",
    category: "Meals",
    price: 40,
    description: "A simple and satisfying meal.",
    image: DaalChawal,
  },
  {
    id: 8,
    name: "Aloo Paratha",
    category: "Breakfast",
    price: 40,
    description: "Hot aloo paratha served with curd.",
    image: AlooParatha,
  },
];

function Menu() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState({});

  const categories = [
    "All",
    ...new Set(menuItems.map((item) => item.category)),
  ];

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const categoryMatch =
        activeCategory === "All" ||
        item.category === activeCategory;

      const searchMatch =
        item.name.toLowerCase().includes(term);

      return categoryMatch && searchMatch;
    });
  }, [activeCategory, search]);

  const changeQuantity = (id, amount) => {
    setQuantities((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] || 0) + amount),
    }));
  };

  const totalItems = Object.values(quantities).reduce(
    (total, quantity) => total + quantity,
    0
  );

  const totalPrice = menuItems.reduce(
    (total, item) =>
      total + item.price * (quantities[item.id] || 0),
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

        {/* FOOD MENU */}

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

          {/* CATEGORY FILTER */}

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

          {/* FOOD CARDS */}

          <div className="menu-food-grid">

            {filteredItems.map((item) => (
              <article className="menu-food-card" key={item.id}>

                <div className="menu-food-image">
                  <img src={item.image} alt={item.name} />

                  <span className="menu-food-tag">
                    {item.category}
                  </span>
                </div>

                <div className="menu-food-info">

                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <div className="menu-food-bottom">

                    <strong>₹{item.price}</strong>

                    <div className="menu-quantity">

                      <button
                        onClick={() => changeQuantity(item.id, -1)}
                        disabled={!quantities[item.id]}
                        aria-label={`Remove one ${item.name}`}
                      >
                        −
                      </button>

                      <span>{quantities[item.id] || 0}</span>

                      <button
                        onClick={() => changeQuantity(item.id, 1)}
                        aria-label={`Add one ${item.name}`}
                      >
                        +
                      </button>

                    </div>

                  </div>

                </div>
              </article>
            ))}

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

            <button type="button">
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
