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

// ---------- Chat ----------
const chatWindow = document.getElementById("chatWindow");
const chatEmpty = document.getElementById("chatEmpty");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatSendBtn = document.getElementById("chatSendBtn");

function addBubble(sender, message, isCrisis = false) {
  if (chatEmpty) chatEmpty.remove();
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender}${isCrisis ? " crisis" : ""}`;
  bubble.textContent = message;
  chatWindow.appendChild(bubble);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function loadHistory() {
  try {
    const data = await apiRequest("/chat/history", { auth: true });
    data.messages.forEach((m) => {
      const isCrisis = m.sentiment === "concerning";
      addBubble(m.sender, m.message, isCrisis);
    });
  } catch (err) {
    showToast("Couldn't load chat history.");
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;

  addBubble("user", message);
  chatInput.value = "";
  chatSendBtn.disabled = true;

  try {
    const data = await apiRequest("/chat/send", {
      method: "POST",
      auth: true,
      body: { message },
    });
    addBubble("ai", data.ai_message.message, data.flagged);
  } catch (err) {
    showToast(err.message || "Message failed to send.");
  } finally {
    chatSendBtn.disabled = false;
    chatInput.focus();
  }
});

loadHistory();
