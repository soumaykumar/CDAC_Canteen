import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import logo from "../assets/images/Campus Crave Logo.png";
import { apiRequest, getStudentUser, saveStudentSession } from "../api/api";
import "../styles/MyOrders.css";

const STATUS_BADGE = {
  Placed: "bg-purple-100 text-purple-800",
  Preparing: "bg-amber-100 text-amber-800",
  Ready: "bg-blue-100 text-blue-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-rose-100 text-rose-800",
};

const ORDER_STEPS = ["Placed", "Preparing", "Ready", "Completed"];

function MyOrders() {
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.message || "");
  const [selectedDate, setSelectedDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      const data = await apiRequest("/api/orders/my", { auth: "student" });
      setOrders(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to fetch your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(true);
    const interval = setInterval(() => loadOrders(false), 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const filteredOrders = orders.filter((order) => {
    const dateMatch = !selectedDate || order.isoDate === selectedDate;
    const statusMatch =
      statusFilter === "All" || order.orderStatus === statusFilter;
    return dateMatch && statusMatch;
  });

  const handleCancelOrder = async (order) => {
    if (
      !window.confirm(
        `Cancel order ${order.orderCode}? If paid via Campus Wallet, ₹${order.totalAmount} will be refunded instantly.`
      )
    ) {
      return;
    }

    try {
      setCancellingId(order.id);
      const res = await apiRequest(`/api/orders/${order.id}/cancel`, {
        method: "PATCH",
        auth: "student",
      });

      const currentStudent = getStudentUser();
      if (currentStudent && typeof res.walletBalance === "number") {
        saveStudentSession({
          student: { ...currentStudent, walletBalance: res.walletBalance },
        });
      }

      setNotice(
        order.paymentMethod === "Campus Wallet"
          ? `Order ${order.orderCode} cancelled and refunded to your wallet.`
          : `Order ${order.orderCode} cancelled.`
      );
      await loadOrders(false);
    } catch (err) {
      setError(err.message || "Could not cancel this order.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8fc] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-4xl">
          {/* PAGE HEADER */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold tracking-widest text-purple-700">
                CAMPUS CRAVE
              </p>
              <h1 className="text-3xl font-bold text-[#352451] sm:text-4xl">
                My Orders
              </h1>
              <p className="mt-2 text-gray-500">
                Track live preparation status, view invoices, or cancel newly
                placed orders.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadOrders(true)}
              className="rounded-lg border border-purple-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#352451] hover:bg-purple-50"
            >
              ↻ Refresh Status
            </button>
          </div>

          {notice && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800"
            >
              ✓ {notice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* FILTERS */}
          <div className="mb-6 rounded-xl border border-purple-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="date-search"
                />

                {selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate("")}
                    className="rounded-lg bg-[#352451] px-4 py-3 text-sm font-semibold text-white hover:bg-purple-900"
                  >
                    Clear Date
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {["All", "Placed", "Preparing", "Ready", "Completed", "Cancelled"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        statusFilter === st
                          ? "bg-[#352451] text-white"
                          : "bg-purple-50 text-[#49345f] hover:bg-purple-100"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-purple-100 bg-white py-16 text-center text-sm text-gray-500">
              Loading your order history...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-purple-100 bg-white px-5 py-16 text-center shadow-sm">
              <div className="mb-4 text-5xl">📦</div>
              <h2 className="text-xl font-bold text-[#352451]">
                No orders yet!
              </h2>
              <p className="mt-2 text-gray-500">
                Your placed orders will appear here with live status updates.
              </p>
              <button
                type="button"
                onClick={() => navigate("/menu")}
                className="mt-6 rounded-lg bg-[#352451] px-6 py-3 font-semibold text-white hover:bg-purple-900"
              >
                Order Now
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-purple-100 bg-white px-5 py-12 text-center shadow-sm">
              <div className="mb-4 text-5xl">🔍</div>
              <h2 className="text-xl font-bold text-[#352451]">
                No matching orders found
              </h2>
              <p className="mt-2 text-gray-500">
                Try clearing the date or status filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDate("");
                  setStatusFilter("All");
                }}
                className="mt-6 rounded-lg bg-[#352451] px-6 py-3 font-semibold text-white hover:bg-purple-900"
              >
                Show All Orders
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order) => {
                const currentStepIndex = ORDER_STEPS.indexOf(order.orderStatus);
                return (
                  <div
                    key={order.id}
                    className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm"
                  >
                    {/* ORDER SUMMARY */}
                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7">
                      <div>
                        <p className="text-xs font-semibold tracking-widest text-purple-600">
                          CAMPUS CRAVE
                        </p>
                        <h2 className="mt-1.5 text-lg font-bold text-[#352451]">
                          Order {order.orderCode}
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          {order.itemsSummary}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.orderDate} at {order.orderTime} ·{" "}
                          {order.paymentMethod} ({order.paymentStatus})
                        </p>
                        <p className="mt-2 font-bold text-[#352451]">
                          Total: ₹{order.totalAmount}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-2.5 sm:items-end">
                        <span
                          className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                            STATUS_BADGE[order.orderStatus] ||
                            "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {order.orderStatus}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          {order.orderStatus === "Placed" && (
                            <button
                              type="button"
                              disabled={cancellingId === order.id}
                              onClick={() => handleCancelOrder(order)}
                              className="rounded-lg border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                            >
                              {cancellingId === order.id
                                ? "Cancelling..."
                                : "Cancel Order"}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrder(
                                expandedOrder === order.id ? null : order.id
                              )
                            }
                            className="rounded-lg bg-[#352451] px-4 py-2 text-xs font-semibold text-white hover:bg-purple-900"
                          >
                            {expandedOrder === order.id
                              ? "Hide Invoice"
                              : "View Invoice"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* LIVE PROGRESS TRACKER */}
                    {order.orderStatus !== "Cancelled" && (
                      <div className="border-t border-purple-50 bg-[#fcfbfe] px-5 py-3.5 sm:px-7">
                        <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                          {ORDER_STEPS.map((step, idx) => {
                            const done = currentStepIndex >= idx;
                            return (
                              <div key={step} className="flex flex-col items-center gap-1.5">
                                <div
                                  className={`h-1.5 w-full rounded-full ${
                                    done ? "bg-[#8753a5]" : "bg-purple-100"
                                  }`}
                                />
                                <span
                                  className={
                                    done ? "text-[#352451]" : "text-gray-400"
                                  }
                                >
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* FULL INVOICE */}
                    {expandedOrder === order.id && (
                      <div className="invoice-print border-t border-purple-100 p-5 sm:p-7">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-purple-100 pb-5">
                          <img
                            src={logo}
                            alt="Campus Crave Logo"
                            className="h-14 w-auto object-contain"
                          />

                          <div className="text-right">
                            <h2 className="text-2xl font-bold text-[#352451]">
                              INVOICE
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                              Order ID: {order.orderCode}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 border-b border-purple-100 pb-5 sm:grid-cols-2">
                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-400">
                              Student Name
                            </p>
                            <p className="mt-1 font-semibold text-[#352451]">
                              {order.studentName}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-400">
                              Student ID
                            </p>
                            <p className="mt-1 font-semibold text-[#352451]">
                              {order.studentId} ({order.category})
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-400">
                              Order Date & Time
                            </p>
                            <p className="mt-1 font-semibold text-[#352451]">
                              {order.orderDate}, {order.orderTime}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-400">
                              Transaction ID
                            </p>
                            <p className="mt-1 font-semibold text-[#352451]">
                              {order.transactionId}
                            </p>
                          </div>
                        </div>

                        <div className="py-5">
                          <h3 className="mb-3 font-bold text-[#352451]">
                            Ordered Items
                          </h3>
                          <div className="space-y-2.5">
                            {order.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex justify-between gap-3 border-b border-purple-50 pb-2.5 text-sm"
                              >
                                <div>
                                  <p className="font-semibold text-[#352451]">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    ₹{item.price} × {item.quantity}
                                  </p>
                                </div>
                                <p className="font-semibold text-[#352451]">
                                  ₹{item.subtotal}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {order.notes && (
                          <div className="mb-4 rounded-lg bg-purple-50 px-4 py-2.5 text-xs text-purple-900">
                            <strong>Order Notes:</strong> {order.notes}
                          </div>
                        )}

                        <div className="rounded-xl bg-purple-50 p-4">
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Total Items</span>
                            <span>{order.totalItems}</span>
                          </div>
                          <div className="mt-2 flex justify-between text-sm text-gray-600">
                            <span>Payment</span>
                            <span>
                              {order.paymentMethod} — {order.paymentStatus}
                            </span>
                          </div>
                          <div className="mt-3 flex justify-between text-lg font-bold text-[#352451]">
                            <span>Total Amount</span>
                            <span>₹{order.totalAmount}</span>
                          </div>
                        </div>

                        <div className="invoice-actions mt-6 text-center">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="rounded-lg bg-[#352451] px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-900"
                          >
                            Print / Download Invoice
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default MyOrders;
