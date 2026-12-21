
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const CART_KEY = "campusCraveCart";
const ORDERS_KEY = "campusCraveOrders";

function getSavedCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(getSavedCart);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [showPayment, setShowPayment] = useState(false);

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalAmount = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
  };

  const increaseQty = (id) => {
    updateCart(
      cart.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQty = (id) => {
    updateCart(
      cart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    updateCart(cart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    updateCart([]);
    setShowPayment(false);
  };

  const proceedToPayment = () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    setShowPayment(true);
  };

  const confirmPayment = () => {
    if (cart.length === 0) return;

    const student = JSON.parse(localStorage.getItem("student")) || {};

    const orderId = "CC" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const transactionId =
      "DEMO" + Date.now().toString().slice(-10);

    const now = new Date();

    const newOrder = {
      orderId,
      transactionId,
      studentName:
        student.name || student.studentName || student.sname || "Campus Student",
      studentId:
        student.studentId || student.prn || student.enrollmentNumber || "N/A",
      category: student.category || "CDAC Student",
      items: cart.map((item) => ({ ...item })),
      totalItems,
      totalAmount,
      paymentMethod,
      paymentStatus: "Paid (Demo)",
      orderDate: now.toLocaleDateString("en-IN"),
      orderTime: now.toLocaleTimeString("en-IN"),
      orderStatus: "Order Placed",
    };

    const previousOrders = JSON.parse(
      localStorage.getItem(ORDERS_KEY) || "[]"
    );

    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([newOrder, ...previousOrders])
    );

    localStorage.removeItem(CART_KEY);

    alert("Demo payment successful! Your order has been placed.");

    navigate("/my-orders");
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8fc] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl">

          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold tracking-widest text-purple-700">
              CAMPUS CRAVE
            </p>

            <h1 className="text-3xl font-bold text-[#352451] sm:text-4xl">
              Your Cart
            </h1>

            <p className="mt-2 text-gray-500">
              Review your selected items before placing your order.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

            {/* CART ITEMS */}

            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm lg:col-span-2 sm:p-7">

              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#352451]">
                  Order Items ({totalItems})
                </h2>

                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-sm font-semibold text-red-500 hover:text-red-700"
                  >
                    Clear Cart
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="mb-4 text-5xl">🛒</div>

                  <h3 className="text-lg font-bold text-[#352451]">
                    Your cart is empty
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Add your favourite food from the menu.
                  </p>

                  <button
                    onClick={() => navigate("/menu")}
                    className="mt-6 rounded-lg bg-[#352451] px-6 py-3 font-semibold text-white transition hover:bg-purple-900"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div>
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-100 py-5"
                    >
                      <div className="min-w-0">
                        <h3 className="font-bold text-[#352451]">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          ₹{item.price} × {item.quantity}
                        </p>

                        <p className="mt-1 font-semibold text-purple-700">
                          ₹{item.price * item.quantity}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => decreaseQty(item.id)}
                          className="h-8 w-8 rounded-lg bg-purple-100 font-bold text-[#352451] hover:bg-purple-200"
                        >
                          −
                        </button>

                        <span className="min-w-4 text-center font-semibold text-[#352451]">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQty(item.id)}
                          className="h-8 w-8 rounded-lg bg-[#352451] font-bold text-white hover:bg-purple-900"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-sm font-medium text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </section>

            {/* BILL SUMMARY */}

            <section className="h-fit rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-xl font-bold text-[#352451]">
                Order Summary
              </h2>

              <div className="mb-4 flex justify-between text-gray-600">
                <span>Total Items</span>
                <span className="font-semibold">{totalItems}</span>
              </div>

              <div className="mb-4 flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold">₹{totalAmount}</span>
              </div>

              <div className="my-5 border-t border-dashed border-purple-200" />

              <div className="flex justify-between text-lg font-bold text-[#352451]">
                <span>Total Amount</span>
                <span>₹{totalAmount}</span>
              </div>

              {!showPayment ? (
                <button
                  onClick={proceedToPayment}
                  disabled={cart.length === 0}
                  className="mt-7 w-full rounded-xl bg-[#352451] py-3 font-semibold text-white transition hover:bg-purple-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Proceed to Payment
                </button>
              ) : (
                <div className="mt-7 border-t border-purple-100 pt-5">
                  <h3 className="mb-4 font-bold text-[#352451]">
                    Payment Method
                  </h3>

                  <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-lg border border-purple-100 p-3">
                    <input
                      type="radio"
                      value="UPI"
                      checked={paymentMethod === "UPI"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      UPI Payment (Demo)
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-purple-100 p-3">
                    <input
                      type="radio"
                      value="Cash at Counter"
                      checked={paymentMethod === "Cash at Counter"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Pay at Counter (Demo)
                    </span>
                  </label>

                  <p className="mt-4 rounded-lg bg-purple-50 p-3 text-xs leading-5 text-purple-800">
                    This is a frontend payment demonstration. No real money
                    will be transferred.
                  </p>

                  <button
                    onClick={confirmPayment}
                    className="mt-5 w-full rounded-xl bg-purple-700 py-3 font-semibold text-white transition hover:bg-purple-800"
                  >
                    Confirm Demo Payment · ₹{totalAmount}
                  </button>

                  <button
                    onClick={() => setShowPayment(false)}
                    className="mt-3 w-full py-2 text-sm font-semibold text-gray-500 hover:text-[#352451]"
                  >
                    Back to Cart
                  </button>
                </div>
              )}

            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Cart;
