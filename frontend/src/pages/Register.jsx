import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000";

const categories = [
  { name: "PG Diploma", icon: "🎓" },
  { name: "MCA", icon: "💻" },
  { name: "MBA", icon: "📚" },
];

const navigate = useNavigate();

function Register() {
  const [form, setForm] = useState({
    category: "PG Diploma",
    studentId: "",
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
    setSuccess("");
  };

  const changeCategory = (category) => {
    setForm((previous) => ({ ...previous, category, studentId: "" }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.studentId.trim().length === 0) {
      return setError("Please enter your PRN / Enrollment Number.");
    }
    if (form.password.length < 8) {
      return setError("Password must contain at least 8 characters.");
    }
    if (form.password !== form.confirmPassword) {
      return setError("Password and Confirm Password do not match.");
    }
    if (!/^\d{10}$/.test(form.phone)) {
      return setError("Please enter a valid 10-digit mobile number.");
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: form.category,
          studentId: form.studentId.trim(),
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess(
        data.message || "Registration successful! You can now log in.",
      );
      navigate("/login");
      setForm({
        category: "PG Diploma",
        studentId: "",
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const idLabel =
    form.category === "PG Diploma" ? "PRN Number" : "Enrollment Number";

  const textField = (
    label,
    name,
    placeholder,
    icon,
    type = "text",
    maxLength,
  ) => (
    <div className="mb-5">
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-[#302344] mb-2"
      >
        {label}
      </label>
      <div className="h-12 sm:h-[52px] flex items-center gap-3 px-4 border border-[#E5DFEB] rounded-xl bg-white transition-all focus-within:border-[#8753A5] focus-within:ring-4 focus-within:ring-[#8753A5]/10">
        <span className="text-lg text-[#91869D]">{icon}</span>
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={form[name]}
          maxLength={maxLength}
          required
          autoComplete={
            name === "studentId"
              ? "username"
              : name === "fullName"
                ? "name"
                : name === "email"
                  ? "email"
                  : name === "phone"
                    ? "tel"
                    : "off"
          }
          onChange={(e) => {
            let value = e.target.value;
            if (name === "phone") value = value.replace(/\D/g, "").slice(0, 10);
            updateField(name, value);
          }}
          className="w-full h-full min-w-0 outline-none bg-transparent text-sm text-[#302344] placeholder:text-[#AAA3B4]"
        />
      </div>
    </div>
  );

  const passwordField = (label, name, placeholder, visible, setVisible) => (
    <div className="mb-5">
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-[#302344] mb-2"
      >
        {label}
      </label>
      <div className="h-12 sm:h-[52px] flex items-center gap-3 px-4 border border-[#E5DFEB] rounded-xl bg-white transition-all focus-within:border-[#8753A5] focus-within:ring-4 focus-within:ring-[#8753A5]/10">
        <span className="text-base">🔒</span>
        <input
          id={name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={form[name]}
          minLength={8}
          autoComplete="new-password"
          required
          onChange={(e) => updateField(name, e.target.value)}
          className="w-full h-full min-w-0 outline-none bg-transparent text-sm text-[#302344] placeholder:text-[#AAA3B4]"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="text-sm text-[#8753A5] font-medium whitespace-nowrap hover:text-[#302344]"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F5F3FA] px-4 py-8 sm:px-6 sm:py-12 flex items-center justify-center">
      <div className="w-full max-w-[1050px] bg-white rounded-3xl overflow-hidden border border-[#EAE5F0] shadow-[0_15px_55px_rgba(48,35,68,0.10)] grid grid-cols-1 md:grid-cols-2">
        {/* Left branding panel */}
        <section className="hidden md:flex flex-col justify-between bg-gradient-to-br from-[#302344] via-[#49345F] to-[#76518D] p-9 lg:p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#302344] text-2xl font-bold">
              C
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide">Campus Crave</h2>
              <p className="text-xs text-white/70">CDAC Canteen</p>
            </div>
          </div>

          <div className="my-12">
            <div className="flex gap-3 mb-9">
              {["☕", "🥪", "🍟"].map((food) => (
                <div
                  key={food}
                  className="w-[68px] h-[68px] rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl backdrop-blur-sm"
                >
                  {food}
                </div>
              ))}
            </div>
            <span className="text-[11px] font-bold tracking-[3px] text-[#E9C8F4]">
              YOUR CAMPUS, YOUR CANTEEN
            </span>
            <h1 className="text-4xl lg:text-[46px] font-bold leading-[1.15] tracking-tight mt-5 mb-6">
              Cravings Meet
              <br />
              <span className="text-[#E9C8F4]">Convenience.</span>
            </h1>
            <p className="text-sm lg:text-base text-white/75 leading-7 max-w-[390px]">
              From your favourite chai to crispy campus snacks, everything you
              crave is just a few clicks away. Order ahead, skip the queue and
              enjoy your break.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-3 mt-8 text-xs text-white/80">
              <span>✓ Easy Ordering</span>
              <span>✓ Convenient Pickup</span>
              <span>✓ Campus Favourites</span>
            </div>
          </div>

          <p className="text-xs text-white/60">
            Made for CDAC Students <span className="text-pink-300 ml-1">♥</span>
          </p>
        </section>

        {/* Registration form */}
        <section className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-10 lg:px-14">
          <div className="flex md:hidden items-center gap-3 mb-9">
            <div className="w-11 h-11 rounded-xl bg-[#302344] text-white flex items-center justify-center text-xl font-bold">
              C
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#302344]">Campus Crave</h2>
              <p className="text-xs text-[#888093]">CDAC Canteen</p>
            </div>
          </div>

          <div className="mb-8">
            <span className="inline-block text-[11px] font-bold tracking-[2px] text-[#8753A5] mb-3">
              STUDENT REGISTRATION
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#302344] mb-3">
              Create Account!
            </h1>
            <p className="text-sm text-[#888093] leading-6">
              Join Campus Crave and enjoy easy campus food ordering.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#302344] mb-3">
                Student Category
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {categories.map((item) => {
                  const selected = form.category === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => changeCategory(item.name)}
                      aria-pressed={selected}
                      className={`min-w-0 min-h-[82px] rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-200 ${
                        selected
                          ? "border-[#8753A5] bg-[#F5EDF9] text-[#302344] shadow-sm"
                          : "border-[#EAE5F0] bg-white text-[#777080] hover:border-[#B99ACD]"
                      }`}
                    >
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-[11px] sm:text-xs font-semibold">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {textField(
              idLabel,
              "studentId",
              `Enter your ${idLabel}`,
              "♙",
              "text",
              12,
            )}
            {textField("Full Name", "fullName", "Enter your full name", "👤")}
            {textField(
              "Email Address",
              "email",
              "Enter your email address",
              "✉️",
              "email",
            )}
            {textField(
              "Mobile Number",
              "phone",
              "Enter your mobile number",
              "📱",
              "tel",
              10,
            )}

            {passwordField(
              "Create Password",
              "password",
              "Create your password",
              showPassword,
              setShowPassword,
            )}
            {passwordField(
              "Confirm Password",
              "confirmPassword",
              "Re-enter your password",
              showConfirmPassword,
              setShowConfirmPassword,
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs"
              >
                {error}
              </div>
            )}
            {success && (
              <div
                role="status"
                className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs leading-5"
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[52px] rounded-xl bg-[#302344] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:bg-[#49345F] hover:shadow-lg active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? "Registering..." : "Register to Continue"}
              {!loading && <span className="text-lg">→</span>}
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 mt-7 text-center">
            <span>🛡️</span>
            <p className="text-[11px] text-[#91869D]">
              Secure registration for CDAC students
            </p>
          </div>

          <div className="text-center mt-7">
            <p className="text-sm text-[#777080]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-[#8753A5] hover:underline"
              >
                Login
              </Link>
            </p>
          </div>

          <div className="text-center mt-5">
            <Link
              to="/"
              className="text-xs font-medium text-[#8753A5] hover:underline"
            >
              ← Back to Home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
