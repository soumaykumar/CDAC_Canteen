import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveAdminSession } from "../api/api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/admin/login", {
        method: "POST",
        body: {
          email: form.email.trim().toLowerCase(),
          password: form.password,
        },
      });

      if (!data.token) {
        throw new Error("Authentication token was not returned by server.");
      }

      saveAdminSession({
        token: data.token,
        admin: data.admin || {
          name: "Administrator",
          email: form.email,
        },
      });

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f6fb] text-[#302344]">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT SECTION */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#e9e4f4] via-[#f9e9f1] to-[#e9efff] p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
          <div className="absolute -left-24 top-28 h-72 w-72 rounded-full bg-white/50 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#302344] text-2xl font-bold text-white">
              C<span className="text-[#d9b5ec]">.</span>
            </div>

            <div>
              <p className="text-lg font-bold">Campus Crave</p>
              <p className="text-xs tracking-[0.2em] text-[#777080]">
                CDAC CANTEEN
              </p>
            </div>
          </div>

          <div className="relative max-w-lg">
            <p className="mb-4 text-xs font-bold tracking-[0.22em] text-[#8753a5]">
              ADMINISTRATOR PORTAL
            </p>

            <h1 className="font-serif text-5xl font-bold leading-tight xl:text-6xl">
              Good food.
              <br />
              Great campus.
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-[#777080]">
              Manage your campus canteen, keep orders moving, review student
              feedback, and track live sales analytics.
            </p>

            <div className="mt-9 flex gap-3 text-3xl">
              <span className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm">
                ☕
              </span>
              <span className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm">
                🥪
              </span>
              <span className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm">
                🍱
              </span>
            </div>
          </div>

          <p className="relative text-xs text-[#777080]">
            Powered by Java Spring Boot + MySQL
          </p>
        </section>

        {/* RIGHT SECTION */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-3xl border border-[#e3ddec] bg-white p-7 shadow-[0_20px_60px_rgba(53,36,81,0.08)] sm:p-10"
          >
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#302344] text-xl font-bold text-white">
                C.
              </div>
              <span className="text-lg font-bold">Campus Crave</span>
            </div>

            <p className="text-xs font-bold tracking-[0.2em] text-[#8753a5]">
              ADMIN PORTAL
            </p>

            <h2 className="mt-3 font-serif text-4xl font-bold">Welcome back</h2>

            <p className="mt-3 text-sm leading-6 text-[#777080]">
              Sign in to access your canteen dashboard.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <label className="mt-7 block text-sm font-semibold">
              Email address
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                value={form.email}
                onChange={update}
                placeholder="admin@cdac.in"
                className="mt-2 w-full rounded-xl border border-[#e3ddec] bg-[#fffcff] px-4 py-3 text-sm outline-none transition placeholder:text-[#aaa1b3] focus:border-[#8753a5] focus:ring-4 focus:ring-[#8753a5]/10"
              />
            </label>

            <label className="mt-5 block text-sm font-semibold">
              Password
              <div className="mt-2 flex overflow-hidden rounded-xl border border-[#e3ddec] bg-[#fffcff] focus-within:border-[#8753a5] focus-within:ring-4 focus-within:ring-[#8753a5]/10">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={update}
                  placeholder="Enter your password"
                  className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-[#aaa1b3]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="px-4 text-xs font-bold text-[#8753a5] hover:bg-[#f7f2fa]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-full bg-[#302344] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#302344]/15 transition hover:-translate-y-0.5 hover:bg-[#49345f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to dashboard →"}
            </button>

            <div className="mt-5 rounded-xl border border-[#e9e3ef] bg-[#faf7fd] px-4 py-3 text-xs text-[#6b5b7e]">
              <p className="font-semibold text-[#302344]">Demo Admin Login:</p>
              <p className="mt-1">
                Email: <strong>admin@cdac.in</strong> · Password:{" "}
                <strong>Admin@123</strong>
              </p>
            </div>

            <p className="mt-6 text-center text-sm text-[#777080]">
              New administrator?{" "}
              <Link
                to="/admin/register"
                className="font-bold text-[#8753a5] hover:underline"
              >
                Create admin account
              </Link>
            </p>

            <p className="mt-4 text-center text-sm">
              <Link
                to="/login"
                className="font-semibold text-[#777080] hover:text-[#302344]"
              >
                ← Back to student portal
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
