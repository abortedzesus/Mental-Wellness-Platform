/* ==========================================================
   Handles both the login form (index.html) and the
   register form (register.html). Each page only has one
   of these forms in the DOM, so the other block is skipped.
   ========================================================== */

function showAlert(message, type = "error") {
  const banner = document.getElementById("alertBanner");
  if (!banner) return;
  banner.textContent = message;
  banner.className = `alert-banner ${type === "success" ? "success" : ""}`;
  banner.style.display = "block";
}

function setLoading(button, isLoading, loadingText, defaultText) {
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : defaultText;
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("submitBtn");
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    setLoading(submitBtn, true, "Logging in…", "Log in");

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      saveSession(data.access_token, data.user);
      window.location.href = "dashboard.html";
    } catch (err) {
      showAlert(err.message);
      setLoading(submitBtn, false, "Logging in…", "Log in");
    }
  });
}

// ---------- REGISTER ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("submitBtn");
    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const passwordError = document.getElementById("passwordError");

    if (password.length < 6) {
      passwordError.style.display = "block";
      return;
    }
    passwordError.style.display = "none";

    setLoading(submitBtn, true, "Creating account…", "Create account");

    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: { full_name: fullName, email, password },
      });
      saveSession(data.access_token, data.user);
      showAlert("Account created! Redirecting…", "success");
      setTimeout(() => (window.location.href = "dashboard.html"), 700);
    } catch (err) {
      showAlert(err.message);
      setLoading(submitBtn, false, "Creating account…", "Create account");
    }
  });
}
