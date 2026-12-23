import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { apiRequest, clearStudentSession, getStudentUser } from "../api/api";
import { useCart } from "../context/CartContext";

export default function Settings() {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const student = getStudentUser() || {};

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setSaving(true);
      const data = await apiRequest("/api/users/change-password", {
        method: "PUT",
        auth: "student",
        body: {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
      });

      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setSuccess(data.message || "Password changed successfully!");
    } catch (err) {
      setError(err.message || "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/api/users/logout", { method: "POST", auth: "student" });
    } catch {
      // Proceed with local logout
    }
    clearStudentSession();
    clearCart();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8fc] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold tracking-widest text-purple-700">
              YOUR ACCOUNT
            </p>
            <h1 className="text-3xl font-bold text-[#352451] sm:text-4xl">
              Account Settings
            </h1>
            <p className="mt-2 text-gray-500">
              Update your account password or manage your active session.
            </p>
          </div>

          <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-[#352451]">
              Change Password
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Signed in as{" "}
              <strong>{student.fullName || student.name || "Student"}</strong> (
              {student.studentId || "CDAC"})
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
                className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              >
                ✓ {success}
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                  Current Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  value={form.currentPassword}
                  onChange={(e) =>
                    setForm({ ...form, currentPassword: e.target.value })
                  }
                  placeholder="Enter your current password"
                  className="w-full rounded-xl border border-purple-100 px-4 py-3 text-sm outline-none focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                    New Password
                  </label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    required
                    minLength={8}
                    value={form.newPassword}
                    onChange={(e) =>
                      setForm({ ...form, newPassword: e.target.value })
                    }
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl border border-purple-100 px-4 py-3 text-sm outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#352451] mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    required
                    minLength={8}
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm({ ...form, confirmPassword: e.target.value })
                    }
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-purple-100 px-4 py-3 text-sm outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  className="accent-purple-700"
                />
                Show passwords
              </label>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#352451] px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-900 disabled:opacity-50"
              >
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>

          <section className="mt-6 rounded-2xl border border-purple-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-[#352451]">Session</h2>
            <p className="mt-1 text-sm text-gray-500">
              Logging out ends your current session and clears your local cart.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-6 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-100"
            >
              ↪ Logout of Campus Crave
            </button>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
