
import { useMemo, useState } from "react";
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
    description: "Rich protein diet.",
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


export default function Menu() {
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
        activeCategory === "All" || item.category === activeCategory;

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

  return (
    <>
      <Navbar />

      <main className="page">

      <section className="welcome">
        <div>
          <p className="eyebrow"><b>CAMPUS</b> CRAVE</p>
          <h1><i>Good food... Good mood...</i></h1>
          <p>Freshly prepared favourites, ready for your break.</p>
        </div>

        {/* <img
          src="/images/food.jpg"
          alt="Hot Indian chai"
        /> */}
        
        

  <img
    src={Thali}
    alt="Veg Thali"
    className="menu-item-image"
  />
      </section>

      <section className="menu-section">

        <div className="menu-heading">
          <div>
            <p className="eyebrow">WHAT'S COOKING?</p>
            <h2>Today's menu</h2>
          </div>

          <input
            className="search"
            type="search"
            placeholder="Search food..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="categories">
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category
                  ? "category active"
                  : "category"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="food-grid">
          {filteredItems.map((item) => (
            <article className="food-card" key={item.id}>

              <img
                className="food-image"
                src={item.image}
                alt={item.name}
                onError={(event) => {
                  event.currentTarget.src = "/images/chai.png";
                }}
              />

              <div className="food-info">
                <p className="food-category">{item.category}</p>

                <h3>{item.name}</h3>

                <p className="description">
                  {item.description}
                </p>

                <div className="food-bottom">
                  <strong>₹{item.price}</strong>

                  <div className="quantity-control">
                    <button
                      onClick={() => changeQuantity(item.id, -1)}
                      disabled={!quantities[item.id]}
                    >
                      −
                    </button>

                    <span>{quantities[item.id] || 0}</span>

                    <button
                      onClick={() => changeQuantity(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}

          {filteredItems.length === 0 && (
            <p className="empty">No food items found.</p>
          )}
        </div>

      </section>
    </main>
    </>
  );
}
