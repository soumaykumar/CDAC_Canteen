import React, { useState } from "react";

const foodItems = [
  { id: 1, name: "Veg Burger", price: 50, emoji: "🍔" },
  { id: 2, name: "Pizza", price: 120, emoji: "🍕" },
  { id: 3, name: "Sandwich", price: 60, emoji: "🥪" },
  { id: 4, name: "French Fries", price: 70, emoji: "🍟" },
  { id: 5, name: "Cold Coffee", price: 80, emoji: "🥤" },
  { id: 6, name: "Pasta", price: 100, emoji: "🍝" },
];

function StudentDashboard() {
  const [cart, setCart] = useState([]);

  // Add item to cart
  const addToCart = (item) => {
    const existing = cart.find((c) => c.id === item.id);

    if (existing) {
      setCart(
        cart.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  // Increase quantity
  const increaseQty = (id) => {
    setCart(
      cart.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  // Decrease quantity
  const decreaseQty = (id) => {
    setCart(
      cart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Remove item
  const removeItem = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // Total amount
  const totalAmount = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-orange-600 text-white px-8 py-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold">🍽️ Campus Crave</h1>

        <div className="font-semibold">🛒 Cart ({totalItems})</div>
      </nav>

      <div className="p-8">
        <h2 className="text-3xl font-bold mb-2">Welcome Student!</h2>

        <p className="text-gray-500 mb-8">
          Order your favourite food from our campus canteen.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Food Menu */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-5">Our Food Menu</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {foodItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow p-5 text-center"
                >
                  <div className="text-6xl mb-4">{item.emoji}</div>

                  <h3 className="text-lg font-bold">{item.name}</h3>

                  <p className="text-orange-600 font-bold my-3">
                    ₹{item.price}
                  </p>

                  <button
                    onClick={() => addToCart(item)}
                    className="bg-orange-600 hover:bg-orange-700 text-white w-full py-2 rounded-lg"
                  >
                    Add to Cart +
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cart Section */}
          <div className="bg-white rounded-xl shadow p-6 h-fit">
            <h2 className="text-2xl font-bold mb-5">
              🛒 My Cart ({totalItems})
            </h2>

            {cart.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Your cart is empty!
              </p>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.id} className="border-b py-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold">
                          {item.emoji} {item.name}
                        </h3>

                        <p className="text-sm text-gray-500">
                          ₹{item.price} × {item.quantity}
                        </p>

                        <p className="text-orange-600 font-bold">
                          ₹{item.price * item.quantity}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decreaseQty(item.id)}
                          className="bg-gray-200 px-3 py-1 rounded"
                        >
                          -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => increaseQty(item.id)}
                          className="bg-orange-500 text-white px-3 py-1 rounded"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 text-sm mt-2"
                    >
                      Remove
                    </button>
                  </div>
                ))}

                {/* Total Amount */}
                <div className="mt-6">
                  <div className="flex justify-between mb-3">
                    <span>Total Items</span>
                    <span>{totalItems}</span>
                  </div>

                  <div className="flex justify-between text-xl font-bold">
                    <span>Total Amount</span>
                    <span className="text-orange-600">₹{totalAmount}</span>
                  </div>

                  <button
                    onClick={() =>
                      alert(`Order placed! Total: ₹${totalAmount}`)
                    }
                    className="bg-green-600 hover:bg-green-700 text-white w-full py-3 rounded-lg mt-6 font-bold"
                  >
                    Place Order
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
