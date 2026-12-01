/* ==========================================================
   Small fetch wrapper for talking to the Flask backend.
   Change API_BASE if your backend runs on a different port.
   ========================================================== */

const API_BASE = "http://localhost:5000/api";

async function apiRequest(path, { method = "GET", body = null, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = localStorage.getItem("access_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error || "Something went wrong. Please try again.";
    throw new Error(message);
  }

  return data;
}

function saveSession(accessToken, user) {
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("user", JSON.stringify(user));
}

function getCurrentUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

function clearSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
}

function requireAuth() {
  if (!localStorage.getItem("access_token")) {
    window.location.href = "login.html";
  }
}
