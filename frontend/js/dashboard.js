/* ==========================================================
   Guards the dashboard behind login, populates the user
   menu, and handles the "coming soon" state for modules
   that haven't been built yet.
   ========================================================== */

requireAuth();

const user = getCurrentUser();

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/);
  const initials = parts.length > 1
    ? parts[0][0] + parts[parts.length - 1][0]
    : parts[0].slice(0, 2);
  return initials.toUpperCase();
}

if (user) {
  const firstName = user.full_name.split(" ")[0];
  document.getElementById("welcomeHeading").textContent = `Welcome back, ${firstName}`;
  document.getElementById("avatarBtn").innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-7 8-7s8 3 8 7"/></svg>';
  document.getElementById("dropdownName").textContent = user.full_name;
  document.getElementById("dropdownEmail").textContent = user.email;
}

// ---------- User dropdown menu ----------
const avatarBtn = document.getElementById("avatarBtn");
const userDropdown = document.getElementById("userDropdown");

function closeDropdown() {
  userDropdown.classList.remove("open");
  avatarBtn.setAttribute("aria-expanded", "false");
}

function toggleDropdown() {
  const isOpen = userDropdown.classList.toggle("open");
  avatarBtn.setAttribute("aria-expanded", String(isOpen));
}

avatarBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleDropdown();
});

document.addEventListener("click", (e) => {
  if (!document.getElementById("userMenu").contains(e.target)) {
    closeDropdown();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDropdown();
});

// ---------- Logout ----------
document.getElementById("logoutBtn").addEventListener("click", () => {
  clearSession();
  window.location.href = "login.html";
});

// ---------- Placeholder items in the dropdown ----------
document.getElementById("profileItem").addEventListener("click", () => {
  showToast("Profile page is coming soon.");
  closeDropdown();
});

document.getElementById("settingsItem").addEventListener("click", () => {
  showToast("Settings page is coming soon.");
  closeDropdown();
});

// ---------- "Coming soon" toast for unbuilt modules ----------
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll(".module-card.disabled, .dash-nav a.disabled").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    const moduleName = el.dataset.module || "This module";
    showToast(`${moduleName} hasn't been built yet — coming in the next phase.`);
  });
});

// ---------- Verify the token is still valid ----------
(async () => {
  try {
    await apiRequest("/auth/me", { auth: true });
  } catch (err) {
    clearSession();
    window.location.href = "login.html";
  }
})();
