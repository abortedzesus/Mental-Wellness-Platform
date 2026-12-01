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

// ---------- Prompt ----------
let currentPromptId = null;

async function loadPrompt() {
  try {
    const data = await apiRequest("/journal/prompts/random", { auth: true });
    currentPromptId = data.prompt_id;
    document.getElementById("promptText").textContent = data.prompt_text;
  } catch (err) {
    document.getElementById("promptText").textContent = "How are you feeling today?";
  }
}

// ---------- Mood chip selection ----------
let selectedMood = null;
document.querySelectorAll("#moodOptions .mood-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#moodOptions .mood-chip").forEach((c) => c.classList.remove("selected"));
    chip.classList.add("selected");
    selectedMood = chip.dataset.mood;
  });
});

// ---------- Save entry ----------
document.getElementById("saveEntryBtn").addEventListener("click", async () => {
  const content = document.getElementById("entryContent").value.trim();
  if (!content) {
    showToast("Write something before saving.");
    return;
  }

  try {
    await apiRequest("/journal/entries", {
      method: "POST",
      auth: true,
      body: { content, mood_tag: selectedMood, prompt_id: currentPromptId },
    });
    document.getElementById("entryContent").value = "";
    document.querySelectorAll("#moodOptions .mood-chip").forEach((c) => c.classList.remove("selected"));
    selectedMood = null;
    showToast("Entry saved.");
    loadEntries();
    loadInsights();
    loadPrompt();
  } catch (err) {
    showToast(err.message || "Couldn't save your entry.");
  }
});

// ---------- Insights ----------
async function loadInsights() {
  const card = document.getElementById("insightCard");
  try {
    const data = await apiRequest("/journal/insights", { auth: true });
    if (data.total_entries === 0) {
      card.textContent = data.message;
      return;
    }
    card.innerHTML = `${data.message}<br><br>
      <strong>${data.total_entries}</strong> entries total &nbsp;•&nbsp;
      <strong>${data.streak_days}</strong> day streak`;
  } catch (err) {
    card.textContent = "Couldn't load insights right now.";
  }
}

// ---------- Past entries ----------
async function loadEntries() {
  const listEl = document.getElementById("entriesList");
  const emptyEl = document.getElementById("entriesEmpty");

  try {
    const data = await apiRequest("/journal/entries", { auth: true });
    if (!data.entries.length) {
      emptyEl.style.display = "block";
      listEl.innerHTML = "";
      return;
    }
    emptyEl.style.display = "none";
    listEl.innerHTML = data.entries
      .map((e) => {
        const date = new Date(e.created_at).toLocaleDateString(undefined, {
          year: "numeric", month: "short", day: "numeric",
        });
        const moodLabel = e.mood_tag ? ` • ${e.mood_tag}` : "";
        return `
          <div class="entry-card">
            <div class="entry-meta"><span>${date}${moodLabel}</span></div>
            <p>${e.content}</p>
          </div>`;
      })
      .join("");
  } catch (err) {
    showToast("Couldn't load past entries.");
  }
}

loadPrompt();
loadInsights();
loadEntries();
