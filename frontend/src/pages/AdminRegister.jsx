import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000/api/admin";

export default function AdminRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    employeeId: "",
    registrationCode: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!form.registrationCode.trim()) {
      setError("Administrator invitation code is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          employeeId: form.employeeId.trim(),
          registrationCode: form.registrationCode.trim(),
          password: form.password
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Admin registration failed.");
      }

      setSuccess(data.message || "Admin account created successfully.");

      setTimeout(() => {
        navigate("/admin/login", { replace: true });
      }, 1200);

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-[#e3ddec] bg-[#fffcff] px-4 py-3 text-sm text-[#302344] outline-none transition placeholder:text-[#aaa1b3] focus:border-[#8753a5] focus:ring-4 focus:ring-[#8753a5]/10";

  return (
    <main className="min-h-screen bg-[#f7f6fb] px-4 py-8 text-[#302344] sm:px-8">

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-[#e3ddec] bg-white shadow-[0_20px_60px_rgba(53,36,81,0.08)] lg:grid-cols-[0.85fr_1.15fr]">

        {/* LEFT SECTION */}

        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e9e4f4] via-[#f9e9f1] to-[#e9efff] p-12 lg:flex">

          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#302344] text-2xl font-bold text-white">
              C.
            </div>

            <div>
              <p className="font-bold">Campus Crave</p>
              <p className="text-xs tracking-[0.2em] text-[#777080]">
                CDAC CANTEEN
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#8753a5]">
              ADMINISTRATION
            </p>

            <h1 className="mt-4 font-serif text-5xl font-bold leading-tight">
              Manage your
              <br />
              canteen with ease.
            </h1>

            <p className="mt-5 max-w-sm leading-8 text-[#777080]">
              Create an authorized administrator account to manage menus,
              orders and campus service.
            </p>

            <div className="mt-8 flex gap-3 text-3xl">
              <span className="rounded-2xl bg-white/70 p-4">☕</span>
              <span className="rounded-2xl bg-white/70 p-4">🥪</span>
              <span className="rounded-2xl bg-white/70 p-4">🍱</span>
            </div>
          </div>

          <p className="text-xs text-[#777080]">
            Campus Crave · Admin console
          </p>

        </section>

        {/* RIGHT SECTION */}

        <section className="flex items-center justify-center px-5 py-8 sm:px-10">

          <form
            onSubmit={handleSubmit}
            className="w-full max-w-xl"
          >

            <div className="mb-7 flex items-center gap-3 lg:hidden">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#302344] text-xl font-bold text-white">
                C.
              </div>
              <span className="text-lg font-bold">Campus Crave</span>
            </div>

            <p className="text-xs font-bold tracking-[0.2em] text-[#8753a5]">
              ADMINISTRATION
            </p>

            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Create admin account
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#777080]">
              Register using the invitation details provided by your system owner.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              <label className="text-sm font-semibold sm:col-span-2">
                Full name

                <input
                  className={field}
                  name="name"
                  value={form.name}
                  onChange={update}
                  placeholder="Your full name"
                  required
                  autoComplete="name"
                />
              </label>

              <label className="text-sm font-semibold sm:col-span-2">
                Official email

                <input
                  className={field}
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update}
                  placeholder="name@campus.edu"
                  required
                  autoComplete="email"
                />
              </label>

              <label className="text-sm font-semibold">
                Employee / Staff ID

                <input
                  className={field}
                  name="employeeId"
                  value={form.employeeId}
                  onChange={update}
                  placeholder="Enter your staff ID"
                  required
                />
              </label>

              <label className="text-sm font-semibold">
                Admin invitation code

                <input
                  className={field}
                  name="registrationCode"
                  type="password"
                  value={form.registrationCode}
                  onChange={update}
                  placeholder="Provided by system owner"
                  required
                />
              </label>

              <label className="text-sm font-semibold">
                Password

                <input
                  className={field}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  autoComplete="new-password"
                />
              </label>

              <label className="text-sm font-semibold">
                Confirm password

                <input
                  className={field}
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={update}
                  placeholder="Re-enter password"
                  required
                  autoComplete="new-password"
                />
              </label>

            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-[#777080]">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="h-4 w-4 accent-[#8753a5]"
              />
              Show passwords
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-full bg-[#302344] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#302344]/15 transition hover:-translate-y-0.5 hover:bg-[#49345f] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create admin account →"}
            </button>

            <p className="mt-6 text-center text-sm text-[#777080]">
              Already registered?{" "}
              <Link
                to="/admin/login"
                className="font-bold text-[#8753a5] hover:underline"
              >
                Sign in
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
