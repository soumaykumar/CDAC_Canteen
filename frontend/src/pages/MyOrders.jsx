
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import logo from "../assets/images/Campus Crave Logo.png";
import "../styles/MyOrders.css";

function MyOrders() {
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);

  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("campusCraveOrders")) || [];
    } catch {
      return [];
    }
  });

  // Convert date into YYYY-MM-DD format
  const convertDate = (date) => {
    if (!date) return "";

    if (/^\d{4}-\d{2}-\d{2}/.test(date)) {
      return date.substring(0, 10);
    }

    const parts = date.split("/");

    if (parts.length === 3) {
      return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "";

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Search orders by selected date
  const filteredOrders = orders.filter((order) => {
    if (!selectedDate) return true;

    return convertDate(order.orderDate) === selectedDate;
  });

  // View or hide invoice
  const handleViewInvoice = (orderId) => {
    setExpandedOrder(
      expandedOrder === orderId ? null : orderId
    );
  };

  // Clear complete order history
  const clearOrderHistory = () => {
    const confirmClear = window.confirm(
      "Are you sure you want to clear your entire order history?"
    );

    if (confirmClear) {
      localStorage.removeItem("campusCraveOrders");
      setOrders([]);
      setExpandedOrder(null);
      setSelectedDate("");
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8fc] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-4xl">

          {/* PAGE HEADER */}

          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold tracking-widest text-purple-700">
              CAMPUS CRAVE
            </p>

            <h1 className="text-3xl font-bold text-[#352451] sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 text-gray-500">
              Your order history and payment details.
            </p>
          </div>

          {/* DATE SEARCH */}

          <div className="mb-6 rounded-xl border border-purple-100 bg-white p-5 shadow-sm">

            <label className="mb-3 block font-semibold text-[#352451]">
              Search Order History by Date
            </label>

            <div className="flex flex-wrap items-center gap-3">

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="date-search"
              />

              <button
                onClick={() => setSelectedDate("")}
                className="rounded-lg bg-[#352451] px-5 py-3 font-semibold text-white hover:bg-purple-900"
              >
                Clear Date
              </button>

            </div>

            {selectedDate && (
              <p className="mt-3 text-sm text-gray-500">
                Showing orders for {selectedDate}
              </p>
            )}

          </div>

          {/* CLEAR ORDER HISTORY */}

          {orders.length > 0 && (
            <div className="mb-6 flex justify-end">
              <button
                onClick={clearOrderHistory}
                className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
              >
                🗑 Clear Order History
              </button>
            </div>
          )}

          {/* NO ORDERS */}

          {orders.length === 0 ? (

            <div className="rounded-2xl border border-purple-100 bg-white px-5 py-16 text-center shadow-sm">

              <div className="mb-4 text-5xl">📦</div>

              <h2 className="text-xl font-bold text-[#352451]">
                No orders yet!
              </h2>

              <p className="mt-2 text-gray-500">
                Your placed orders will appear here.
              </p>

              <button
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
                No orders found!
              </h2>

              <p className="mt-2 text-gray-500">
                No orders were placed on the selected date.
              </p>

              <button
                onClick={() => setSelectedDate("")}
                className="mt-6 rounded-lg bg-[#352451] px-6 py-3 font-semibold text-white hover:bg-purple-900"
              >
                Show All Orders
              </button>

            </div>

          ) : (

            /* ORDER HISTORY */

            <div className="space-y-6">

              {filteredOrders.map((order) => (

                <div
                  key={order.orderId}
                  className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm"
                >

                  {/* ORDER SUMMARY */}

                  <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7">

                    <div>

                      <p className="text-xs font-semibold tracking-widest text-purple-600">
                        CAMPUS CRAVE
                      </p>

                      <h2 className="mt-2 text-lg font-bold text-[#352451]">
                        Order ID: {order.orderId}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        Date: {order.orderDate}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Time: {order.orderTime}
                      </p>

                      <p className="mt-2 font-semibold text-[#352451]">
                        Total: ₹{order.totalAmount}
                      </p>

                    </div>

                    <div className="flex flex-col items-start gap-3 sm:items-end">

                      <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
                        {order.orderStatus}
                      </span>

                      <button
                        onClick={() => handleViewInvoice(order.orderId)}
                        className="rounded-lg bg-[#352451] px-5 py-2.5 font-semibold text-white hover:bg-purple-900"
                      >
                        {expandedOrder === order.orderId
                          ? "Hide Invoice"
                          : "View Invoice"}
                      </button>

                    </div>

                  </div>

                  {/* FULL INVOICE */}

                  {expandedOrder === order.orderId && (

                    <div className="invoice-print border-t border-purple-100 p-5 sm:p-7">

                      {/* INVOICE HEADER */}

                      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-purple-100 pb-5">

                        <img
                          src={logo}
                          alt="Campus Crave Logo"
                          className="h-16 w-auto object-contain"
                        />

                        <div className="text-right">

                          <h2 className="text-2xl font-bold text-[#352451]">
                            INVOICE
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            Order ID: {order.orderId}
                          </p>

                        </div>

                      </div>

                      {/* STUDENT DETAILS */}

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
                            {order.studentId}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase text-gray-400">
                            Order Date
                          </p>

                          <p className="mt-1 font-semibold text-[#352451]">
                            {order.orderDate}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase text-gray-400">
                            Order Time
                          </p>

                          <p className="mt-1 font-semibold text-[#352451]">
                            {order.orderTime}
                          </p>
                        </div>

                      </div>

                      {/* ORDER ITEMS */}

                      <div className="py-5">

                        <h3 className="mb-4 font-bold text-[#352451]">
                          Ordered Items
                        </h3>

                        <div className="space-y-3">

                          {order.items.map((item) => (

                            <div
                              key={item.id}
                              className="flex justify-between gap-3 border-b border-purple-50 pb-3 text-sm"
                            >

                              <div>

                                <p className="font-semibold text-[#352451]">
                                  {item.name}
                                </p>

                                <p className="mt-1 text-gray-500">
                                  ₹{item.price} × {item.quantity}
                                </p>

                              </div>

                              <p className="font-semibold text-[#352451]">
                                ₹{item.price * item.quantity}
                              </p>

                            </div>

                          ))}

                        </div>

                      </div>

                      {/* BILL TOTAL */}

                      <div className="rounded-xl bg-purple-50 p-4">

                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Total Items</span>
                          <span>{order.totalItems}</span>
                        </div>

                        <div className="mt-3 flex justify-between text-lg font-bold text-[#352451]">
                          <span>Total Paid</span>
                          <span>₹{order.totalAmount}</span>
                        </div>

                      </div>

                      {/* PAYMENT DETAILS */}

                      <div className="mt-5 border-t border-purple-100 pt-5">

                        <h3 className="mb-4 font-bold text-[#352451]">
                          Payment Details
                        </h3>

                        <div className="space-y-3 text-sm">

                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="text-gray-500">
                              Payment Method
                            </span>

                            <span className="font-semibold text-[#352451]">
                              {order.paymentMethod}
                            </span>
                          </div>

                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="text-gray-500">
                              Transaction ID
                            </span>

                            <span className="font-semibold text-[#352451]">
                              {order.transactionId}
                            </span>
                          </div>

                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="text-gray-500">
                              Payment Status
                            </span>

                            <span className="font-bold text-green-600">
                              {order.paymentStatus}
                            </span>
                          </div>

                        </div>

                      </div>

                      {/* INVOICE FOOTER */}

                      <div className="mt-6 border-t border-dashed border-purple-200 pt-4 text-center">

                        <p className="text-sm font-semibold text-[#352451]">
                          Thank you for ordering with Campus Crave!
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Please show your Order ID at the canteen counter.
                        </p>

                      </div>

                      {/* DOWNLOAD INVOICE */}

                      <div className="invoice-actions mt-6 text-center">

                        <button
                          onClick={() => window.print()}
                          className="rounded-lg bg-[#352451] px-6 py-3 font-semibold text-white hover:bg-purple-900"
                        >
                          Download Invoice
                        </button>

                      </div>

                    </div>

                  )}

                </div>

              ))}

            </div>

          )}

        </div>
      </main>

      <Footer />

    </>
  );
}

export default MyOrders;
