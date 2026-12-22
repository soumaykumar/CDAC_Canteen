
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [category, setCategory] = useState("PG Diploma");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const categories = [
    { name: "PG Diploma", icon: "🎓" },
    { name: "MCA", icon: "💻" },
    { name: "MBA", icon: "📚" },
  ];

  const idLabel =
    category === "PG Diploma"
      ? "PRN Number"
      : "Enrollment Number";

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!studentId.trim() || !password.trim()) {
      alert("Please enter your login credentials.");
      return;
    }

    const loginData = {
      category: category,
      studentId: studentId.trim(),
      password: password,
    };

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/users/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Save login status
        localStorage.setItem("isLoggedIn", "true");

        // Save student details
        if (data.student) {
          localStorage.setItem(
            "student",
            JSON.stringify(data.student)
          );
        }

        // Save JWT if backend returns it
        if (data.token) {
          localStorage.setItem("token", data.token);
        }

        alert(data.message || "Login successful!");

        // Redirect to Home
        navigate("/home", { replace: true });

      } else {
        alert(data.message || "Invalid login credentials!");
      }

    } catch (error) {
      console.error("Login API Error:", error);
      alert("Unable to connect to server. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F3FA] px-4 py-8 sm:px-6 sm:py-12 flex items-center justify-center">

      {/* MAIN LOGIN CARD */}

      <div className="w-full max-w-[1050px] bg-white rounded-3xl overflow-hidden border border-[#EAE5F0] shadow-[0_15px_55px_rgba(48,35,68,0.10)] grid grid-cols-1 md:grid-cols-2">

        {/* LEFT BRANDING PANEL */}

        <section className="hidden md:flex flex-col justify-between bg-gradient-to-br from-[#302344] via-[#49345F] to-[#76518D] p-9 lg:p-12 text-white">

          {/* BRAND */}

          <div>
            <div className="flex items-center gap-3">

              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#302344] text-2xl font-bold">
                C
              </div>

              <div>
                <h2 className="text-xl font-bold tracking-wide">
                  Campus Crave
                </h2>

                <p className="text-xs text-white/70">
                  CDAC Canteen
                </p>
              </div>

            </div>
          </div>

          {/* BRAND CONTENT */}

          <div className="my-12">

            {/* FOOD ICONS */}

            <div className="flex gap-3 mb-9">

              {[
                { icon: "☕", label: "Chai" },
                { icon: "🥪", label: "Quick Bites" },
                { icon: "🍟", label: "Snacks" },
              ].map((food) => (

                <div
                  key={food.label}
                  className="w-[68px] h-[68px] rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl backdrop-blur-sm"
                >
                  {food.icon}
                </div>

              ))}

            </div>

            {/* EYEBROW TEXT */}

            <span className="text-[11px] font-bold tracking-[3px] text-[#E9C8F4]">
              YOUR CAMPUS, YOUR CANTEEN
            </span>

            {/* MAIN HEADING */}

            <h1 className="text-4xl lg:text-[46px] font-bold leading-[1.15] tracking-tight mt-5 mb-6">
              Cravings Meet
              <br />
              <span className="text-[#E9C8F4]">
                Convenience.
              </span>
            </h1>

            {/* DESCRIPTION */}

            <p className="text-sm lg:text-base text-white/75 leading-7 max-w-[390px]">
              From your favourite chai to crispy campus snacks,
              everything you crave is just a few clicks away.
              Order ahead, skip the queue and enjoy your break.
            </p>

            {/* BENEFITS */}

            <div className="flex flex-wrap gap-x-5 gap-y-3 mt-8 text-xs text-white/80">
              <span>✓ Easy Ordering</span>
              <span>✓ Convenient Pickup</span>
              <span>✓ Campus Favourites</span>
            </div>

          </div>

          {/* BRAND FOOTER */}

          <p className="text-xs text-white/60">
            Made for CDAC Students
            <span className="text-pink-300 ml-1">♥</span>
          </p>

        </section>

        {/* RIGHT LOGIN PANEL */}

        <section className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-10 lg:px-14">

          {/* MOBILE BRAND */}

          <div className="flex md:hidden items-center gap-3 mb-9">

            <div className="w-11 h-11 rounded-xl bg-[#302344] text-white flex items-center justify-center text-xl font-bold">
              C
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#302344]">
                Campus Crave
              </h2>

              <p className="text-xs text-[#888093]">
                CDAC Canteen
              </p>
            </div>

          </div>

          {/* LOGIN HEADING */}

          <div className="mb-8">

            <span className="inline-block text-[11px] font-bold tracking-[2px] text-[#8753A5] mb-3">
              STUDENT PORTAL
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#302344] mb-3">
              Welcome Back!
            </h1>

            <p className="text-sm text-[#888093] leading-6">
              Login to continue with your food order.
            </p>

          </div>

          {/* LOGIN FORM */}

          <form onSubmit={handleLogin}>

            {/* STUDENT CATEGORY */}

            <div className="mb-6">

              <label className="block text-sm font-semibold text-[#302344] mb-3">
                Student Category
              </label>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">

                {categories.map((item) => {

                  const isSelected = category === item.name;

                  return (

                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setCategory(item.name);
                        setStudentId("");
                      }}
                      aria-pressed={isSelected}
                      className={`min-w-0 min-h-[82px] rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-200 ${
                        isSelected
                          ? "border-[#8753A5] bg-[#F5EDF9] text-[#302344] shadow-sm"
                          : "border-[#EAE5F0] bg-white text-[#777080] hover:border-[#B99ACD]"
                      }`}
                    >

                      <span className="text-xl">
                        {item.icon}
                      </span>

                      <span className="text-[11px] sm:text-xs font-semibold">
                        {item.name}
                      </span>

                    </button>

                  );
                })}

              </div>

            </div>

            {/* STUDENT ID */}

            <div className="mb-5">

              <label
                htmlFor="studentId"
                className="block text-sm font-semibold text-[#302344] mb-2"
              >
                {idLabel}
              </label>

              <div className="h-12 sm:h-[52px] flex items-center gap-3 px-4 border border-[#E5DFEB] rounded-xl bg-white transition-all focus-within:border-[#8753A5] focus-within:ring-4 focus-within:ring-[#8753A5]/10">

                <span className="text-lg text-[#91869D]">
                  ♙
                </span>

                <input
                  id="studentId"
                  type="text"
                  placeholder={`Enter your ${idLabel}`}
                  value={studentId}
                  maxLength={12}
                  onChange={(e) => setStudentId(e.target.value)}
                  autoComplete="username"
                  required
                  className="w-full h-full min-w-0 outline-none bg-transparent text-sm text-[#302344] placeholder:text-[#AAA3B4]"
                />

              </div>

            </div>

            {/* PASSWORD */}

            <div className="mb-7">

              <div className="flex justify-between items-center gap-2 mb-2">

                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-[#302344]"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#8753A5] hover:underline"
                >
                  Forgot Password?
                </Link>

              </div>

              <div className="h-12 sm:h-[52px] flex items-center gap-3 px-4 border border-[#E5DFEB] rounded-xl bg-white transition-all focus-within:border-[#8753A5] focus-within:ring-4 focus-within:ring-[#8753A5]/10">

                <span className="text-base">
                  🔒
                </span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="w-full h-full min-w-0 outline-none bg-transparent text-sm text-[#302344] placeholder:text-[#AAA3B4]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-sm text-[#8753A5] font-medium whitespace-nowrap hover:text-[#302344]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[52px] rounded-xl bg-[#302344] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:bg-[#49345F] hover:shadow-lg active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login to Continue"}

              {!loading && (
                <span className="text-lg">→</span>
              )}

            </button>

          </form>

          {/* SECURITY INFORMATION */}

          <div className="flex items-center justify-center gap-2 mt-7 text-center">

            <span>🛡️</span>

            <p className="text-[11px] text-[#91869D]">
              Secure login for registered CDAC students
            </p>

          </div>

          {/* REGISTER LINK */}

          <div className="text-center mt-7">

            <p className="text-sm text-[#777080]">
              Don't have an account?{" "}

              <Link
                to="/register"
                className="font-bold text-[#8753A5] hover:underline"
              >
                Create Account
              </Link>

            </p>

          </div>

          {/* BACK TO HOME */}
         
<div className="text-center mt-5">
  <Link
    to="/admin/login"
    className="inline-block px-6 py-2.5 bg-[#8753A5] text-white text-sm font-semibold rounded-lg shadow-md hover:bg-[#70418C] hover:shadow-lg transition duration-300"
  >
    Admin Login
  </Link>
</div>

        </section>

      </div>

    </main>
  );
}

export default Login;
