import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import {
  apiRequest,
  getStudentUser,
  saveStudentSession,
} from "../api/api";
import { useCart } from "../context/CartContext";
import { resolveFoodImage } from "../utils/foodImages";

function Cart() {
  const navigate = useNavigate();
  const { cart, totalItems, totalAmount, changeQuantity, removeItem, clearCart } =
    useCart();

  const [paymentMethod, setPaymentMethod] = useState("Campus Wallet");
  const [notes, setNotes] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [walletBalance, setWalletBalance] = useState(
    () => Number(getStudentUser()?.walletBalance || 0)
  );
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadWallet() {
      try {
        const data = await apiRequest("/api/wallet", { auth: "student" });
        if (active && typeof data.balance === "number") {
          setWalletBalance(data.balance);
        }
      } catch {
        // Ignore silent fetch error on cart page
      }
    }
    loadWallet();
    return () => {
      active = false;
    };
  }, []);

  const walletInsufficient =
    paymentMethod === "Campus Wallet" && walletBalance < totalAmount;

  const handleConfirmOrder = async () => {
    if (cart.length === 0) return;
    setError("");

    if (walletInsufficient) {
      setError(
        "Insufficient Campus Wallet balance. Top up your wallet or choose UPI / Pay at Counter."
      );
      return;
    }

    try {
      setPlacing(true);
      const data = await apiRequest("/api/orders", {
        method: "POST",
        auth: "student",
        body: {
          paymentMethod,
          notes: notes.trim(),
          items: cart.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
          })),
        },
      });

      const currentStudent = getStudentUser();
      if (currentStudent && typeof data.walletBalance === "number") {
        saveStudentSession({
          student: { ...currentStudent, walletBalance: data.walletBalance },
        });
      }

      clearCart();
      navigate("/my-orders", {
        replace: true,
        state: {
          newOrderCode: data.order?.orderCode,
          message: "Order placed successfully!",
        },
      });
    } catch (err) {
      setError(err.message || "Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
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

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* CART ITEMS */}
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm lg:col-span-2 sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#352451]">
                  Order Items ({totalItems})
                </h2>

                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setShowPayment(false);
                      setError("");
                    }}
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
                    type="button"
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
                      className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-100 py-5 last:border-b-0"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={resolveFoodImage(item.imageKey)}
                          alt={item.name}
                          className="h-16 w-16 rounded-xl object-cover border border-purple-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-bold text-[#352451]">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-sm text-gray-500">
                            ₹{item.price} × {item.quantity}
                          </p>
                          <p className="mt-0.5 font-semibold text-purple-700">
                            ₹{item.price * item.quantity}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => changeQuantity(item, -1)}
                            className="h-8 w-8 rounded-lg bg-purple-100 font-bold text-[#352451] hover:bg-purple-200"
                          >
                            −
                          </button>

                          <span className="min-w-4 text-center font-semibold text-[#352451]">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => changeQuantity(item, 1)}
                            className="h-8 w-8 rounded-lg bg-[#352451] font-bold text-white hover:bg-purple-900"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-sm font-medium text-red-500 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* SPECIAL INSTRUCTIONS */}
                  <div className="mt-6 pt-5 border-t border-purple-100">
                    <label
                      htmlFor="orderNotes"
                      className="block text-sm font-semibold text-[#352451] mb-2"
                    >
                      Order Notes (Optional)
                    </label>
                    <input
                      id="orderNotes"
                      type="text"
                      maxLength={200}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Less spicy, extra chutney, no onions..."
                      className="w-full rounded-xl border border-purple-100 bg-[#faf8fc] px-4 py-3 text-sm outline-none focus:border-purple-600 focus:bg-white"
                    />
                  </div>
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

              <div className="mb-4 flex justify-between text-gray-600">
                <span>Platform Fee</span>
                <span className="font-semibold text-emerald-600">FREE</span>
              </div>

              <div className="my-5 border-t border-dashed border-purple-200" />

              <div className="flex justify-between text-lg font-bold text-[#352451]">
                <span>Total Amount</span>
                <span>₹{totalAmount}</span>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-purple-50 px-3.5 py-2.5 text-xs">
                <span className="text-purple-900 font-medium">
                  💳 Campus Wallet Balance
                </span>
                <strong className="text-[#352451]">
                  ₹{walletBalance.toFixed(2)}
                </strong>
              </div>

              {!showPayment ? (
                <button
                  type="button"
                  onClick={() => {
                    if (cart.length === 0) return;
                    setError("");
                    setShowPayment(true);
                  }}
                  disabled={cart.length === 0}
                  className="mt-6 w-full rounded-xl bg-[#352451] py-3 font-semibold text-white transition hover:bg-purple-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Proceed to Payment →
                </button>
              ) : (
                <div className="mt-6 border-t border-purple-100 pt-5">
                  <h3 className="mb-4 font-bold text-[#352451]">
                    Select Payment Method
                  </h3>

                  <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-xl border border-purple-100 p-3 hover:border-purple-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Campus Wallet"
                      checked={paymentMethod === "Campus Wallet"}
                      onChange={(e) => {
                        setPaymentMethod(e.target.value);
                        setError("");
                      }}
                    />
                    <div className="flex-1 text-sm">
                      <p className="font-semibold text-[#352451]">
                        Campus Wallet
                      </p>
                      <p className="text-xs text-gray-500">
                        Available: ₹{walletBalance.toFixed(2)}
                      </p>
                    </div>
                  </label>

                  <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-xl border border-purple-100 p-3 hover:border-purple-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="UPI"
                      checked={paymentMethod === "UPI"}
                      onChange={(e) => {
                        setPaymentMethod(e.target.value);
                        setError("");
                      }}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      UPI Payment (Demo)
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-purple-100 p-3 hover:border-purple-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Cash at Counter"
                      checked={paymentMethod === "Cash at Counter"}
                      onChange={(e) => {
                        setPaymentMethod(e.target.value);
                        setError("");
                      }}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Cash at Counter
                    </span>
                  </label>

                  {walletInsufficient && (
                    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                      Insufficient wallet balance for this order.{" "}
                      <Link
                        to="/wallet"
                        className="font-bold underline hover:text-amber-950"
                      >
                        Add money to Wallet →
                      </Link>
                    </div>
                  )}

                  <p className="mt-4 rounded-lg bg-purple-50 p-3 text-xs leading-5 text-purple-800">
                    Demo college project payment flow — no real money is
                    charged. Orders are saved directly to the database.
                  </p>

                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    disabled={placing || walletInsufficient}
                    className="mt-5 w-full rounded-xl bg-purple-700 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-50"
                  >
                    {placing
                      ? "Placing Order..."
                      : `Place Order · ₹${totalAmount}`}
                  </button>

                  <button
                    type="button"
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
