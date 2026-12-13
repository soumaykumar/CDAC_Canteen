
import { useState } from "react";

function Login() {
  const [category, setCategory] = useState("PG Diploma");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const idLabel =
    category === "PG Diploma"
      ? "PRN Number"
      : "Enrollment Number";

  const handleCategoryChange = (value) => {
    setCategory(value);
    setStudentId("");
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!studentId.trim() || !password.trim()) {
      alert("Please enter your login credentials.");
      return;
    }

    const loginData = {
      category,
      studentId: studentId.trim(),
      password,
    };

    console.log("Login Data:", loginData);

    // Backend API integration here
  };

  const categories = [
    { name: "PG Diploma", icon: "🎓" },
    { name: "MCA", icon: "📚" },
    { name: "MBA", icon: "💻" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[radial-gradient(ellipse_at_0%_10%,#dfeaff_0%,transparent_45%),radial-gradient(ellipse_at_100%_90%,#fae7f3_0%,transparent_43%),#eff5ff]">

      <div className="w-full max-w-[1050px] min-h-[620px] grid grid-cols-1 md:grid-cols-2 bg-[#fffcff] border border-[#e3ddec] rounded-[25px] overflow-hidden shadow-[0_20px_60px_rgba(53,36,81,0.09)]">

        {/* LEFT PANEL */}

        <section className="hidden md:flex flex-col justify-between p-10 bg-[radial-gradient(circle_at_10%_15%,#ffffff_0%,transparent_35%),linear-gradient(145deg,#e5efff,#fce4ef_65%,#ede8ff)]">

          {/* BRAND */}

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-[15px] bg-ink text-white flex items-center justify-center text-2xl font-bold">
              C
            </div>

            <div>
              <h2 className="text-[21px] font-bold text-ink">
                Campus Crave
              </h2>

              <span className="text-[13px] text-muted">
                CDAC Canteen
              </span>
            </div>

          </div>


          {/* WELCOME CONTENT */}

          <div className="max-w-[380px]">

            <div className="flex gap-3 mb-8">

              {["🍔", "🍕", "🥤", "🍟"].map((food, index) => (
                <div
                  key={index}
                  className="w-[67px] h-[67px] flex items-center justify-center bg-white/85 border border-[#dcd7eb] rounded-[19px] text-[33px] shadow-md"
                >
                  {food}
                </div>
              ))}

            </div>

            <span className="text-[10px] font-bold tracking-[1.5px] text-plum">
              YOUR CAMPUS, YOUR CANTEEN
            </span>

            <h1 className="font-display text-[46px] leading-[1.15] text-ink mt-4 mb-5">
              Good Food.
              <br />
              Great Moments.
            </h1>

            <p className="text-[15px] leading-8 text-muted">
              Your favourite campus meals are just a few
              clicks away. Order online, pay securely
              and collect your food at the counter.
            </p>

          </div>


          {/* FOOTER */}

          <p className="text-[13px] text-muted">
            Made for CDAC Students
            <span className="text-[#c35d92] ml-1">♥</span>
          </p>

        </section>


        {/* RIGHT PANEL */}

        <section className="flex flex-col justify-center p-6 sm:p-10 md:px-[50px] md:py-12">

          {/* MOBILE BRAND */}

          <div className="flex md:hidden items-center gap-3 mb-9">

            <div className="w-12 h-12 rounded-[15px] bg-ink text-white flex items-center justify-center text-2xl font-bold">
              C
            </div>

            <div>
              <h2 className="text-xl font-bold text-ink">
                Campus Crave
              </h2>

              <span className="text-[13px] text-muted">
                CDAC Canteen
              </span>
            </div>

          </div>


          {/* LOGIN HEADING */}

          <div className="mb-8">

            <span className="inline-block text-[10px] font-bold tracking-[1.5px] text-plum mb-4">
              STUDENT PORTAL
            </span>

            <h1 className="font-display text-[34px] sm:text-[38px] text-ink mb-2">
              Welcome Back!
            </h1>

            <p className="text-sm text-muted">
              Login to continue with your food order.
            </p>

          </div>


          {/* LOGIN FORM */}

          <form onSubmit={handleLogin}>

            {/* CATEGORY */}

            <div className="mb-6">

              <label className="block text-sm font-semibold text-[#302941] mb-3">
                Student Category
              </label>

              <div className="grid grid-cols-3 gap-2.5">

                {categories.map((item) => (

                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleCategoryChange(item.name)}
                    className={`min-h-[76px] flex flex-col items-center justify-center gap-2 rounded-[13px] border text-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-plum ${
                      category === item.name
                        ? "border-plum bg-[#fceaf4] text-ink font-bold"
                        : "border-line bg-white text-muted"
                    }`}
                  >

                    <span className="text-[21px]">
                      {item.icon}
                    </span>

                    <span>{item.name}</span>

                  </button>

                ))}

              </div>

            </div>


            {/* STUDENT ID */}

            <div className="mb-6">

              <label className="block text-sm font-semibold text-[#302941] mb-2.5">
                {idLabel}
              </label>

              <div className="h-[51px] flex items-center gap-3 px-4 border border-line rounded-xl bg-white transition-all focus-within:border-plum focus-within:ring-4 focus-within:ring-[#914078]/10">

                <span className="text-lg text-muted">
                  ♙
                </span>

                <input
                  type="text"
                  placeholder={`Enter your ${idLabel}`}
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                  className="w-full h-full outline-none bg-transparent text-sm text-[#302941] placeholder:text-[#aaa3b4]"
                />

              </div>

            </div>


            {/* PASSWORD */}

            <div className="mb-6">

              <div className="flex justify-between items-center mb-2.5">

                <label className="text-sm font-semibold text-[#302941]">
                  Password
                </label>

                <a
                  href="/forgot-password"
                  className="text-xs text-plum hover:underline"
                >
                  Forgot password?
                </a>

              </div>

              <div className="h-[51px] flex items-center gap-3 px-4 border border-line rounded-xl bg-white transition-all focus-within:border-plum focus-within:ring-4 focus-within:ring-[#914078]/10">

                <span className="text-lg text-muted">
                  🔒
                </span>

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-full outline-none bg-transparent text-sm text-[#302941] placeholder:text-[#aaa3b4]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-sm cursor-pointer"
                >
                  {showPassword ? "🙈" : "👁"}
                </button>

              </div>

            </div>


            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="w-full h-[52px] flex items-center justify-center gap-2 rounded-xl bg-ink text-white text-[15px] font-semibold transition-all duration-200 hover:bg-[#563b76] hover:-translate-y-0.5 hover:shadow-lg"
            >
              Login to Continue
              <span className="text-lg">→</span>
            </button>

          </form>


          {/* SECURITY FOOTER */}

          <div className="flex items-center justify-center gap-2 mt-7">

            <span>🛡️</span>

            <p className="text-[11px] text-muted">
              Secure login for registered CDAC students
            </p>

          </div>


          {/* BACK TO HOME */}

          <div className="text-center mt-5">

            <a
              href="/"
              className="text-xs text-plum hover:underline"
            >
              ← Back to Home
            </a>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Login;
