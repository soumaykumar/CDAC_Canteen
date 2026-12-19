
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

function MyOrders() {
  const navigate = useNavigate();

  const [orders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("campusCraveOrders")) || [];
    } catch {
      return [];
    }
  });

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8fc] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-4xl">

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
          ) : (
            <div className="space-y-7">

              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm"
                >

                  {/* INVOICE HEADER */}

                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#352451] px-5 py-5 text-white sm:px-7">
                    <div>
                      <p className="text-xs font-medium tracking-widest text-purple-200">
                        CAMPUS CRAVE
                      </p>

                      <h2 className="mt-1 text-xl font-bold">
                        Order Invoice
                      </h2>

                      <p className="mt-1 text-sm text-purple-200">
                        Order ID: {order.orderId}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="p-5 sm:p-7">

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

                    <div className="mt-6 border-t border-dashed border-purple-200 pt-4 text-center">
                      <p className="text-sm font-semibold text-[#352451]">
                        Thank you for ordering with Campus Crave!
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Please show your Order ID at the canteen counter.
                      </p>
                    </div>

                  </div>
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
