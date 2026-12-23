import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { apiRequest } from "../api/api";

const CATEGORIES = [
  "Food Quality",
  "Service Speed",
  "Hygiene",
  "Pricing",
  "App Experience",
];

export default function Feedback() {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState("Food Quality");
  const [comment, setComment] = useState("");
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFeedback = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/api/feedback/my", { auth: "student" });
      setFeedbackList(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load feedback history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeedback();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (comment.trim().length < 5) {
      setError("Please write at least 5 characters of feedback.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiRequest("/api/feedback", {
        method: "POST",
        auth: "student",
        body: {
          rating,
          category,
          comment: comment.trim(),
        },
      });

      setComment("");
      setRating(5);
      setSuccess(res.message || "Thank you for your feedback!");
      await loadFeedback();
    } catch (err) {
      setError(err.message || "Failed to submit feedback.");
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
              Share Your Feedback
            </h1>
            <p className="mt-2 text-gray-500">
              Help us improve food quality, speed, and campus canteen service.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            {/* FEEDBACK FORM */}
            <section className="h-fit rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="text-xl font-bold text-[#352451]">
                Submit Feedback
              </h2>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700"
                >
                  ✓ {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-2">
                    Your Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`h-11 w-11 rounded-xl border text-lg transition ${
                          star <= rating
                            ? "border-amber-300 bg-amber-50 text-amber-500"
                            : "border-purple-100 bg-white text-gray-300"
                        }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-purple-100 bg-white px-4 py-3 text-sm outline-none focus:border-purple-600"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                    Comment
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={5}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you loved or what we can improve..."
                    className="w-full rounded-xl border border-purple-100 px-4 py-3 text-sm outline-none focus:border-purple-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#352451] py-3 text-sm font-semibold text-white transition hover:bg-purple-900 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Send Feedback →"}
                </button>
              </form>
            </section>

            {/* MY SUBMITTED FEEDBACK */}
            <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-3">
              <h2 className="mb-5 text-xl font-bold text-[#352451]">
                My Feedback History
              </h2>

              {loading ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  Loading feedback...
                </p>
              ) : feedbackList.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-4xl mb-3">💬</p>
                  <p className="font-semibold text-[#352451]">
                    No feedback submitted yet
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Your reviews and admin replies will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {feedbackList.map((fb) => (
                    <article
                      key={fb.id}
                      className="rounded-xl border border-purple-100 bg-[#fcfbfe] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
                            {fb.category}
                          </span>
                          <span className="text-sm text-amber-500">
                            {"★".repeat(fb.rating)}
                            <span className="text-gray-300">
                              {"★".repeat(5 - fb.rating)}
                            </span>
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {fb.formattedDate}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-[#352451]">
                        {fb.comment}
                      </p>

                      {fb.adminReply && (
                        <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                          <p className="font-bold text-emerald-700">
                            Admin Reply:
                          </p>
                          <p className="mt-1">{fb.adminReply}</p>
                        </div>
                      )}
                    </article>
                  ))}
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
