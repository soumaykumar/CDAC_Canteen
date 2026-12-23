const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/$/, "");

export function getStudentToken() {
  return localStorage.getItem("token") || "";
}

export function getStudentUser() {
  try {
    return JSON.parse(localStorage.getItem("student") || "null");
  } catch {
    return null;
  }
}

export function saveStudentSession({ token, student }) {
  localStorage.setItem("isLoggedIn", "true");
  if (token) {
    localStorage.setItem("token", token);
  }
  if (student) {
    localStorage.setItem("student", JSON.stringify(student));
  }
  window.dispatchEvent(new Event("student-updated"));
}

export function clearStudentSession() {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("token");
  localStorage.removeItem("student");
  window.dispatchEvent(new Event("student-updated"));
}

export function getAdminToken() {
  return sessionStorage.getItem("adminToken") || "";
}

export function getAdminUser() {
  try {
    return JSON.parse(sessionStorage.getItem("adminUser") || "null");
  } catch {
    return null;
  }
}

export function saveAdminSession({ token, admin }) {
  if (token) {
    sessionStorage.setItem("adminToken", token);
  }
  if (admin) {
    sessionStorage.setItem("adminUser", JSON.stringify(admin));
  }
}

export function clearAdminSession() {
  sessionStorage.removeItem("adminToken");
  sessionStorage.removeItem("adminUser");
}

export async function apiRequest(path, { method = "GET", body, auth = "none" } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (auth === "student") {
    const token = getStudentToken();
    if (token) {
      headers["X-Auth-Token"] = token;
    }
  } else if (auth === "admin") {
    const token = getAdminToken();
    if (token) {
      headers["X-Auth-Token"] = token;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Unable to connect to Spring Boot server. Make sure the backend is running on port 8080.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      if (auth === "student") {
        clearStudentSession();
      } else if (auth === "admin") {
        clearAdminSession();
      }
    }
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export { API_BASE_URL };
