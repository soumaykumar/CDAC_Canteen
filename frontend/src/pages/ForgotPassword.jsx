import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/api";

const categories = [
  { name: "PG Diploma", icon: "🎓" },
  { name: "MCA", icon: "💻" },
  { name: "MBA", icon: "📚" },
];

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    category: "PG Diploma",
    studentId: "",
    email: "",
    phone: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!/^\d{10}$/.test(form.phone)) {
      setError("Please enter your registered 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      const data = await apiRequest("/api/users/forgot-password", {
        method: "POST",
        body: {
          category: form.category,
          studentId: form.studentId.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          newPassword: form.newPassword,
        },
      });

      setSuccess(
        data.message || "Password reset successfully! Redirecting to login..."
      );
      setTimeout(() => navigate("/login", { replace: true }), 1400);
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const idLabel =
    form.category === "PG Diploma" ? "PRN Number" : "Enrollment Number";

  return (
    <main className="min-h-screen bg-[#F5F3FA] px-4 py-8 sm:px-6 sm:py-12 flex items-center justify-center">
      <div className="w-full max-w-[980px] bg-white rounded-3xl overflow-hidden border border-[#EAE5F0] shadow-[0_15px_55px_rgba(48,35,68,0.10)] grid grid-cols-1 md:grid-cols-2">
        {/* LEFT PANEL */}
        <section className="hidden md:flex flex-col justify-between bg-gradient-to-br from-[#302344] via-[#49345F] to-[#76518D] p-10 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#302344] text-2xl font-bold">
              C
            </div>
            <div>
              <h2 className="text-xl font-bold">Campus Crave</h2>
              <p className="text-xs text-white/70">CDAC Canteen</p>
            </div>
          </div>

          <div className="my-10">
            <span className="text-[11px] font-bold tracking-[3px] text-[#E9C8F4]">
              ACCOUNT RECOVERY
            </span>
            <h1 className="text-4xl font-bold leading-tight mt-4 mb-5">
              Reset Your
              <br />
              <span className="text-[#E9C8F4]">Password Safely.</span>
            </h1>
            <p className="text-sm text-white/75 leading-7">
              Verify your registered student details (ID, email, and mobile
              number) to set a new password and get right back to ordering.
            </p>
          </div>

          <p className="text-xs text-white/60">
            Campus Crave · CDAC Student Support
          </p>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex flex-col justify-center px-6 py-8 sm:px-10">
          <div className="mb-6">
            <span className="inline-block text-[11px] font-bold tracking-[2px] text-[#8753A5] mb-2">
              FORGOT PASSWORD
            </span>
            <h1 className="text-3xl font-bold text-[#302344] mb-2">
              Verify & Reset
            </h1>
            <p className="text-sm text-[#888093]">
              Enter your registered student details to create a new password.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-700"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#302344] mb-2">
                Student Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => update("category", cat.name)}
                    className={`rounded-xl border-2 py-2.5 text-xs font-semibold transition ${
                      form.category === cat.name
                        ? "border-[#8753A5] bg-[#F5EDF9] text-[#302344]"
                        : "border-[#EAE5F0] bg-white text-[#777080]"
                    }`}
                  >
                    {cat.icon} {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302344] mb-1.5">
                {idLabel}
              </label>
              <input
                type="text"
                required
                value={form.studentId}
                onChange={(e) => update("studentId", e.target.value)}
                placeholder={`Enter your ${idLabel}`}
                className="w-full h-11 rounded-xl border border-[#E5DFEB] px-4 text-sm outline-none focus:border-[#8753A5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#302344] mb-1.5">
                  Registered Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="name@cdac.in"
                  className="w-full h-11 rounded-xl border border-[#E5DFEB] px-4 text-sm outline-none focus:border-[#8753A5]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#302344] mb-1.5">
                  Registered Mobile
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) =>
                    update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="10-digit number"
                  className="w-full h-11 rounded-xl border border-[#E5DFEB] px-4 text-sm outline-none focus:border-[#8753A5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#302344] mb-1.5">
                  New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={form.newPassword}
                  onChange={(e) => update("newPassword", e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full h-11 rounded-xl border border-[#E5DFEB] px-4 text-sm outline-none focus:border-[#8753A5]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#302344] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={form.confirmPassword}
                  onChange={(e) => update("confirmPassword", e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 rounded-xl border border-[#E5DFEB] px-4 text-sm outline-none focus:border-[#8753A5]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#777080] cursor-pointer">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="accent-[#8753A5]"
              />
              Show passwords
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#302344] text-white text-sm font-semibold hover:bg-[#49345F] transition disabled:opacity-60"
            >
              {loading ? "Resetting password..." : "Reset Password →"}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-[#777080]">
            Remembered your password?{" "}
            <Link to="/login" className="font-bold text-[#8753A5] hover:underline">
              Back to Login
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
