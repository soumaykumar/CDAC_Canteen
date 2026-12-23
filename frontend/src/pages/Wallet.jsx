import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { apiRequest, getStudentUser, saveStudentSession } from "../api/api";

const QUICK_AMOUNTS = [100, 200, 500, 1000];

export default function Wallet() {
  const [wallet, setWallet] = useState({
    balance: 0,
    totalCredited: 0,
    totalSpent: 0,
    transactions: [],
  });
  const [amount, setAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI (Demo)");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWallet = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/api/wallet", { auth: "student" });
      setWallet(data);
      const currentStudent = getStudentUser();
      if (currentStudent && typeof data.balance === "number") {
        saveStudentSession({
          student: { ...currentStudent, walletBalance: data.balance },
        });
      }
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load wallet details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const handleAddMoney = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount < 10 || numericAmount > 5000) {
      setError("Please enter an amount between ₹10 and ₹5,000.");
      return;
    }

    try {
      setSubmitting(true);
      const data = await apiRequest("/api/wallet/add", {
        method: "POST",
        auth: "student",
        body: {
          amount: numericAmount,
          paymentMode,
        },
      });

      setWallet(data);
      const currentStudent = getStudentUser();
      if (currentStudent && typeof data.balance === "number") {
        saveStudentSession({
          student: { ...currentStudent, walletBalance: data.balance },
        });
      }

      setAmount("");
      setSuccess(data.message || "Money added to Campus Wallet!");
    } catch (err) {
      setError(err.message || "Unable to top up wallet.");
    } finally {
      setSubmitting(false);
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
              My Campus Wallet
            </h1>
            <p className="mt-2 text-gray-500">
              Pre-load balance for one-click canteen checkout and instant order
              refunds.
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

          {success && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800"
            >
              ✓ {success}
            </div>
          )}

          {/* SUMMARY CARDS */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#302344] via-[#49345F] to-[#76518D] p-6 text-white shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E9C8F4]">
                Available Balance
              </p>
              <p className="mt-3 text-4xl font-bold">
                ₹{Number(wallet.balance || 0).toFixed(2)}
              </p>
              <p className="mt-2 text-xs text-white/75">
                Ready for instant canteen checkout
              </p>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                Total Added
              </p>
              <p className="mt-3 text-3xl font-bold text-[#352451]">
                ₹{Number(wallet.totalCredited || 0).toFixed(2)}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                Includes top-ups & refunds
              </p>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-500">
                Total Spent
              </p>
              <p className="mt-3 text-3xl font-bold text-[#352451]">
                ₹{Number(wallet.totalSpent || 0).toFixed(2)}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                Paid toward canteen orders
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* ADD MONEY */}
            <section className="h-fit rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#352451]">Add Money</h2>
              <p className="mt-1 text-xs text-gray-500">
                Demo top-up between ₹10 and ₹5,000.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(String(val))}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                      Number(amount) === val
                        ? "border-[#8753a5] bg-[#f5edf9] text-[#352451]"
                        : "border-purple-100 bg-white text-gray-600 hover:border-purple-300"
                    }`}
                  >
                    + ₹{val}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddMoney} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                    Enter Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="5000"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g., 250"
                    className="w-full rounded-xl border border-purple-100 px-4 py-3 text-sm outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                    Top-Up Method (Demo)
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full rounded-xl border border-purple-100 bg-white px-4 py-3 text-sm outline-none focus:border-purple-600"
                  >
                    <option>UPI (Demo)</option>
                    <option>Debit Card (Demo)</option>
                    <option>Net Banking (Demo)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#352451] py-3 text-sm font-semibold text-white transition hover:bg-purple-900 disabled:opacity-50"
                >
                  {submitting ? "Adding Money..." : "Add to Wallet →"}
                </button>
              </form>
            </section>

            {/* TRANSACTION HISTORY */}
            <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="mb-5 text-xl font-bold text-[#352451]">
                Transaction History
              </h2>

              {loading ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  Loading transactions...
                </p>
              ) : wallet.transactions.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-4xl mb-3">💳</p>
                  <p className="font-semibold text-[#352451]">
                    No transactions yet
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Top up your wallet to get started.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-purple-50">
                  {wallet.transactions.map((tx) => {
                    const isCredit = tx.type === "CREDIT";
                    return (
                      <div
                        key={tx.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#352451]">
                            {tx.description}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {tx.date} at {tx.time} · Balance after: ₹
                            {Number(tx.balanceAfter).toFixed(2)}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-sm font-bold ${
                            isCredit
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {isCredit ? "+" : "−"} ₹{Number(tx.amount).toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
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
