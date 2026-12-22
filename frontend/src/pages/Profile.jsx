
import { useState } from "react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import "../styles/Profile.css";

function Profile() {

  let savedStudent = {};

  try {
    savedStudent = JSON.parse(localStorage.getItem("student") || "{}");
  } catch {
    savedStudent = {};
  }

  // Get student details from login response
  const studentData =
    savedStudent.student ||
    savedStudent.user ||
    savedStudent.data?.student ||
    savedStudent.data?.user ||
    savedStudent.data ||
    savedStudent;

  const [editing, setEditing] = useState(false);

  const [student, setStudent] = useState({
    name:
      studentData.name ||
      studentData.studentName ||
      studentData.student_name ||
      studentData.sname ||
      studentData.fullName ||
      "",

    category:
      studentData.category ||
      studentData.studentCategory ||
      "PG Diploma",

    studentId:
      studentData.studentId ||
      studentData.id ||
      studentData.prn ||
      studentData.prnNumber ||
      studentData.enrollmentNumber ||
      "",

    email:
      studentData.email ||
      studentData.studentEmail ||
      "",
  });

  const [formData, setFormData] = useState(student);

  const initials = student.name
    ? student.name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "S";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    setStudent(formData);

    const updatedStudent = {
      ...savedStudent,
      name: formData.name,
      category: formData.category,
      studentId: formData.studentId,
      email: formData.email,
    };

    localStorage.setItem(
      "student",
      JSON.stringify(updatedStudent)
    );

    setEditing(false);

    alert("Profile updated successfully!");
  };

  const handleCancel = () => {
    setFormData(student);
    setEditing(false);
  };

  return (
    <>
      <Navbar />

      <main className="profile-page">

        <div className="profile-page-heading">
          <span>YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        <div className="profile-layout">

          {/* PROFILE CARD */}

          <section className="profile-card">

            <div className="profile-cover"></div>

            <div className="profile-card-content">

              <div className="profile-big-avatar">
                {initials}
              </div>

              <h2>{student.name || "Student Name"}</h2>

              <p>{student.category}</p>

              <span className="student-badge">
                CDAC Student
              </span>

              <div className="profile-card-divider"></div>

              <div className="profile-card-info">
                <span>Student ID</span>
                <strong>{student.studentId || "Not available"}</strong>
              </div>

              <div className="profile-card-info">
                <span>Email Address</span>
                <strong>{student.email || "Not available"}</strong>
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
                  className="edit-profile-btn"
                  onClick={() => {
                    setFormData(student);
                    setEditing(true);
                  }}
                >
                  ✎ Edit Profile
                </button>
              )}
            </div>

            <div className="profile-form">

              <div className="profile-field">
                <label>Full Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your name"
                />
              </div>

              <div className="profile-field">
                <label>Student Category</label>
                <input
                  value={student.category}
                  disabled
                />
              </div>

              <div className="profile-field">
                <label>
                  {student.category === "PG Diploma"
                    ? "PRN Number"
                    : "Enrollment Number"}
                </label>
                <input
                  name="studentId"
                  value={formData.studentId}
                  disabled
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your email"
                />
              </div>

            </div>

            {editing && (
              <div className="profile-buttons">

                <button
                  className="save-profile-btn"
                  onClick={handleSave}
                >
                  Save Changes
                </button>

                <button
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
                <strong>Your account is secure</strong>
                <p>Your student information is used for Campus Crave services.</p>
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
