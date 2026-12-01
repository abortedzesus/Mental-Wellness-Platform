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

document.getElementById("avatarBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  document.getElementById("userDropdown").classList.toggle("open");
});
document.addEventListener("click", (e) => {
  if (!document.getElementById("userMenu").contains(e.target)) {
    document.getElementById("userDropdown").classList.remove("open");
  }
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  clearSession();
  window.location.href = "login.html";
});

const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// ---------- Quick mood check-in ----------
async function loadTodayMood() {
  try {
    const data = await apiRequest("/analytics/mood/today", { auth: true });
    if (data.mood) {
      document.querySelectorAll("#quickMoodOptions .mood-chip").forEach((c) => {
        c.classList.toggle("selected", c.dataset.mood === data.mood);
      });
    }
  } catch (err) {
    /* non-critical */
  }
}

document.querySelectorAll("#quickMoodOptions .mood-chip").forEach((chip) => {
  chip.addEventListener("click", async () => {
    document.querySelectorAll("#quickMoodOptions .mood-chip").forEach((c) => c.classList.remove("selected"));
    chip.classList.add("selected");
    try {
      await apiRequest("/analytics/mood", { method: "POST", auth: true, body: { mood: chip.dataset.mood } });
      showToast("Mood logged for today.");
      loadSummary();
    } catch (err) {
      showToast(err.message || "Couldn't log mood.");
    }
  });
});

// ---------- Charts ----------
let scoreChart, moodChart;

const MOOD_COLORS = {
  happy: "#3F6259",
  neutral: "#8FA396",
  low: "#C97B84",
  stressed: "#B3453D",
};

function renderStatRow(summary) {
  const statRow = document.getElementById("statRow");
  statRow.innerHTML = `
    <div class="stat-box">
      <div class="stat-value">${summary.total_assessments_taken}</div>
      <div class="stat-label">Assessments taken</div>
    </div>
    <div class="stat-box">
      <div class="stat-value">${summary.journal_entry_count}</div>
      <div class="stat-label">Journal entries</div>
    </div>
    <div class="stat-box">
      <div class="stat-value">${Object.keys(summary.latest_by_type).length}</div>
      <div class="stat-label">Areas tracked</div>
    </div>
  `;
}

function renderScoreTrend(trend) {
  const ctx = document.getElementById("scoreTrendChart");

  if (!trend.length) {
    ctx.parentElement.innerHTML = '<h3>Assessment scores over time</h3><p class="empty-state" style="margin-top:8px;">Take an assessment to see your trend here.</p>';
    return;
  }

  const labels = trend.map((t) =>
    new Date(t.taken_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })
  );
  const data = trend.map((t) => t.score);

  if (scoreChart) scoreChart.destroy();
  scoreChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Score (out of 15)",
        data,
        borderColor: "#3F6259",
        backgroundColor: "rgba(63, 98, 89, 0.12)",
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#3F6259",
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { min: 0, max: 15 } },
    },
  });
}

function renderMoodChart(distribution) {
  const ctx = document.getElementById("moodChart");
  const entries = Object.entries(distribution);

  if (!entries.length) {
    ctx.parentElement.innerHTML = '<h3>Mood distribution (last 30 days)</h3><p class="empty-state" style="margin-top:8px;">Log your mood to see this chart fill in.</p>';
    return;
  }

  if (moodChart) moodChart.destroy();
  moodChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: entries.map(([mood]) => mood),
      datasets: [{
        data: entries.map(([, count]) => count),
        backgroundColor: entries.map(([mood]) => MOOD_COLORS[mood] || "#8FA396"),
        borderWidth: 0,
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { position: "bottom" } },
    },
  });
}

async function loadSummary() {
  try {
    const data = await apiRequest("/analytics/summary", { auth: true });
    renderStatRow(data);
    renderScoreTrend(data.score_trend);
    renderMoodChart(data.mood_distribution);
  } catch (err) {
    showToast("Couldn't load analytics right now.");
  }
}

loadTodayMood();
loadSummary();
