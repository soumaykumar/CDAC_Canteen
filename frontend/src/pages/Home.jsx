
import { Link } from "react-router-dom";

import "../styles/Home.css";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const specials = [
  {
    name: "Masala Chai",
    description: "A refreshing cup of hot Indian tea.",
    price: "₹15",
    image:
      "https://www.shutterstock.com/image-photo/masala-chai-indian-street-restaurant-260nw-2649913663.jpg",
    tag: "Campus Favourite",
  },
  {
    name: "Bread Pakoda",
    description: "Crispy, golden and delicious.",
    price: "₹25",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaNh7_neXk41ERt5Lt8KPnV0xOVBp4zkkLn8bN6_fZ4Q&s=10",
    tag: "Popular",
  },
  {
    name: "Veg Sandwich",
    description: "Fresh, tasty and perfect for a quick bite.",
    price: "₹40",
    image:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700",
    tag: "Fresh Choice",
  },
];

function Home() {
  return (
    <>
      {/* COMMON NAVBAR */}

      <Navbar />

      <main className="home-page">

        {/* HERO SECTION */}

        <section className="hero-section">

          <div className="hero-content">

            <span className="hero-label">
              YOUR CAMPUS, YOUR CANTEEN
            </span>

            <h1>
              Cravings Meet
              <br />
              Convenience.
            </h1>

            <p>
              From your favourite chai to crispy campus snacks,
              everything you crave is just a few clicks away.
              Order ahead and enjoy your break.
            </p>

            <div className="hero-buttons">

              <Link to="/menu" className="primary-btn">
                Explore Menu <span>→</span>
              </Link>

              <Link to="/menu" className="secondary-btn">
                Order Now
              </Link>

            </div>

            <div className="hero-note">
              <span>✓</span>
              Easy ordering · Convenient pickup
            </div>

          </div>

          <div className="hero-image">

            <img
              src="https://images.openai.com/static-rsc-4/2_gI_vVbuNZIVD6q1IGeh0vDLEwk41qKqxLRbMap5rvIsv4H3EQm5bdxs9I6oVv_itP6MaZ_IpHnMHpwvh2zbD9R77VmHkQVIK3E9dlruHdbe2fM10sZ78C9lgINkLxsRhCE86hYxIO302A66qbWyqpD1lM0It6CZlbolquXDdTd3nKL1vDnd9X_oDSdCiOa?purpose=fullsize"
              alt="Delicious Indian chai and snacks"
            />

            <div className="hero-image-caption">

              <span>Made for your cravings</span>

              <strong>
                Every break deserves a treat.
              </strong>

            </div>

          </div>

        </section>

        {/* TODAY'S SPECIALS */}

        <section className="specials-section">

          <div className="section-heading">

            <div>

              <span className="section-label">
                MADE FOR YOU
              </span>

              <h2>Today's Specials</h2>

              <p>
                Some delicious picks for your next campus break.
              </p>

            </div>

            <Link to="/menu" className="view-menu-link">
              View Full Menu →
            </Link>

          </div>

          <div className="specials-grid">

            {specials.map((item) => (

              <article className="food-card" key={item.name}>

                <div className="food-image">

                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <span className="food-tag">
                    {item.tag}
                  </span>

                </div>

                <div className="food-details">

                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <div className="food-bottom">

                    <strong>{item.price}</strong>

                    <Link to="/menu" className="add-btn">
                      + Add
                    </Link>

                  </div>

                  <Link to="/menu" className="food-order-link">
                    Explore item →
                  </Link>

                </div>

              </article>

            ))}

          </div>

        </section>

        {/* NO MORE QUEUES */}

        <section className="canteen-section">

          <div className="canteen-image">

            <img
              src="https://media.gettyimages.com/id/186075879/photo/a-worker-serves-food-in-the-canteen-at-the-tata-consultancy-services-ltd-campus-in-the-state.jpg?s=612x612&w=0&k=20&c=7eeR7etwNnaZh2Ir7M59jwQnYIHgFdhkntVLbycyPcs="
              alt="A welcoming food counter"
            />

          </div>

          <div className="canteen-content">

            <span className="section-label">
              A BETTER CAMPUS BREAK
            </span>

            <h2>
              No More Queues.
              <br />
              More Time for You.
            </h2>

            <p>
              Skip the waiting and make your canteen experience simpler.
              Browse the menu, place your order online and collect it
              when it's ready.
            </p>

            <Link to="/menu" className="primary-btn">
              Order Your Favourites →
            </Link>

          </div>

        </section>

      </main>

      {/* COMMON FOOTER */}

      <Footer />

    </>
  );
}

export default Home;
