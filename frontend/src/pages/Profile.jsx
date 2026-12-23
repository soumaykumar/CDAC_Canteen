import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import {
  apiRequest,
  getStudentUser,
  saveStudentSession,
} from "../api/api";
import "../styles/Profile.css";

function Profile() {
  const initialStudent = getStudentUser() || {};

  const [student, setStudent] = useState({
    fullName: initialStudent.fullName || initialStudent.name || "",
    category: initialStudent.category || "PG Diploma",
    studentId: initialStudent.studentId || "",
    email: initialStudent.email || "",
    phone: initialStudent.phone || "",
    walletBalance: initialStudent.walletBalance || 0,
  });

  const [formData, setFormData] = useState(student);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    async function fetchProfile() {
      try {
        const data = await apiRequest("/api/users/me", { auth: "student" });
        if (active && data.student) {
          setStudent(data.student);
          setFormData(data.student);
          saveStudentSession({ student: data.student });
        }
      } catch (err) {
        if (active) setError(err.message || "Could not refresh profile.");
      }
    }
    fetchProfile();
    return () => {
      active = false;
    };
  }, []);

  const initials = student.fullName
    ? student.fullName
        .trim()
        .split(/\s+/)
        .map((word) => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "CS";

  const handleChange = (e) => {
    let value = e.target.value;
    if (e.target.name === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: value,
    }));
    setError("");
    setSuccess("");
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (!formData.fullName.trim()) {
      setError("Full name cannot be empty.");
      return;
    }
    if (!/^\d{10}$/.test(formData.phone || "")) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSaving(true);
      const data = await apiRequest("/api/users/profile", {
        method: "PUT",
        auth: "student",
        body: {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        },
      });

      setStudent(data.student);
      setFormData(data.student);
      saveStudentSession({ student: data.student });
      setEditing(false);
      setSuccess(data.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(student);
    setEditing(false);
    setError("");
  };

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <div className="profile-page-heading">
          <span>YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information synced with the CDAC database.</p>
        </div>

        <div className="profile-layout">
          {/* PROFILE CARD */}
          <section className="profile-card">
            <div className="profile-cover"></div>

            <div className="profile-card-content">
              <div className="profile-big-avatar">{initials}</div>

              <h2>{student.fullName || "Student Name"}</h2>
              <p>{student.category}</p>

              <span className="student-badge">CDAC Student</span>

              <div className="profile-card-divider"></div>

              <div className="profile-card-info">
                <span>Student ID</span>
                <strong>{student.studentId || "Not available"}</strong>
              </div>

              <div className="profile-card-info">
                <span>Email Address</span>
                <strong>{student.email || "Not available"}</strong>
              </div>

              <div className="profile-card-info">
                <span>Mobile Number</span>
                <strong>{student.phone || "Not available"}</strong>
              </div>

              <div className="profile-card-info">
                <span>Campus Wallet Balance</span>
                <strong>₹{Number(student.walletBalance || 0).toFixed(2)}</strong>
              </div>
            </div>
          </section>

          {/* PROFILE DETAILS */}
          <section className="profile-details">
            <div className="profile-details-heading">
              <div>
                <span>PERSONAL INFORMATION</span>
                <h2>Account Details</h2>
              </div>

              {!editing && (
                <button
                  type="button"
                  className="edit-profile-btn"
                  onClick={() => {
                    setFormData(student);
                    setEditing(true);
                    setSuccess("");
                    setError("");
                  }}
                >
                  ✎ Edit Profile
                </button>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700"
              >
                ✓ {success}
              </div>
            )}

            <div className="profile-form">
              <div className="profile-field">
                <label>Full Name</label>
                <input
                  name="fullName"
                  value={formData.fullName || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your name"
                />
              </div>

              <div className="profile-field">
                <label>Student Category</label>
                <input value={student.category || ""} disabled />
              </div>

              <div className="profile-field">
                <label>
                  {student.category === "PG Diploma"
                    ? "PRN Number"
                    : "Enrollment Number"}
                </label>
                <input value={student.studentId || ""} disabled />
              </div>

              <div className="profile-field">
                <label>Mobile Number</label>
                <input
                  name="phone"
                  type="tel"
                  maxLength={10}
                  value={formData.phone || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="profile-field sm:col-span-2">
                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {editing && (
              <div className="profile-buttons">
                <button
                  type="button"
                  disabled={saving}
                  className="save-profile-btn"
                  onClick={handleSave}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="cancel-profile-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            )}

            <div className="profile-security">
              <span>🛡️</span>
              <div>
                <strong>Database-Backed Profile</strong>
                <p>
                  All updates are saved permanently in the Spring Boot + MySQL
                  backend.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Profile;
