/* ==========================================================
   Assessment list page: shows the 4 assessments as cards,
   plus the user's past results.
   ========================================================== */

requireAuth();

const user = getCurrentUser();

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/);
  return parts.length > 1
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

if (user) {
  document.getElementById("avatarBtn").innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-7 8-7s8 3 8 7"/></svg>';
  document.getElementById("dropdownName").textContent = user.full_name;
  document.getElementById("dropdownEmail").textContent = user.email;
}

// ---------- User dropdown ----------
const avatarBtn = document.getElementById("avatarBtn");
const userDropdown = document.getElementById("userDropdown");

avatarBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  userDropdown.classList.toggle("open");
});

document.addEventListener("click", (e) => {
  if (!document.getElementById("userMenu").contains(e.target)) {
    userDropdown.classList.remove("open");
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  clearSession();
  window.location.href = "login.html";
});

// ---------- Toast ----------
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll(".dash-nav a.disabled").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    showToast(`${el.dataset.module || "This module"} hasn't been built yet — coming in the next phase.`);
  });
});

// ---------- Icons per assessment title ----------
const ICONS = {
  "Stress Level": "🧠",
  "Anxiety Level": "🌊",
  "Mood Check": "🙂",
  "Emotional Well-being": "💚",
};

// ---------- Load assessments ----------
async function loadAssessments() {
  const grid = document.getElementById("assessmentGrid");
  try {
    const data = await apiRequest("/assessments", { auth: true });
    grid.innerHTML = data.assessments
      .map(
        (a) => `
        <a class="module-card" href="assessment-take.html?id=${a.assessment_id}" style="text-decoration:none; display:block;">
          <div class="icon-dot">${ICONS[a.title] || "📝"}</div>
          <h3>${a.title}</h3>
          <p>${a.description || ""}</p>
          <span class="status-pill">Start check-in</span>
        </a>`
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `<p>Couldn't load assessments right now. Make sure the backend is running.</p>`;
  }
}

// ---------- Load history ----------
function badgeClass(label) {
  if (label === "Low") return "low";
  if (label === "High") return "high";
  return "moderate";
}

async function loadHistory() {
  const emptyEl = document.getElementById("historyEmpty");
  const tableEl = document.getElementById("historyTable");
  const bodyEl = document.getElementById("historyBody");

  try {
    const data = await apiRequest("/assessments/results", { auth: true });

    if (!data.results.length) {
      emptyEl.style.display = "block";
      tableEl.style.display = "none";
      return;
    }

    emptyEl.style.display = "none";
    tableEl.style.display = "table";

    bodyEl.innerHTML = data.results
      .map((r) => {
        const date = new Date(r.taken_at).toLocaleDateString(undefined, {
          year: "numeric", month: "short", day: "numeric",
        });
        return `
          <tr>
            <td>${r.assessment_title}</td>
            <td>${r.score} / 15</td>
            <td><span class="history-badge ${badgeClass(r.result_label)}">${r.result_label}</span></td>
            <td>${date}</td>
          </tr>`;
      })
      .join("");
  } catch (err) {
    emptyEl.style.display = "block";
    emptyEl.textContent = "Couldn't load your history right now.";
  }
}

loadAssessments();
loadHistory();
