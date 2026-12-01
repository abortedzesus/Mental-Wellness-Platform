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

// ---------- Load counselors ----------
let selectedCounselor = null;

async function loadCounselors() {
  const grid = document.getElementById("counselorGrid");
  try {
    const data = await apiRequest("/counseling/counselors", { auth: true });
    grid.innerHTML = data.counselors
      .map(
        (c) => `
        <div class="counselor-card">
          <span class="counselor-tag">${c.specialization || "General"}</span>
          <h3>${c.full_name}</h3>
          <p>${c.bio || ""}</p>
          <button class="btn-book" data-id="${c.counselor_id}" data-name="${c.full_name}" data-spec="${c.specialization || ""}">Book appointment</button>
        </div>`
      )
      .join("");

    grid.querySelectorAll(".btn-book").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.id, btn.dataset.name, btn.dataset.spec));
    });
  } catch (err) {
    grid.innerHTML = "<p>Couldn't load counselors right now.</p>";
  }
}

// ---------- Booking modal ----------
const modal = document.getElementById("bookingModal");

function openModal(id, name, spec) {
  selectedCounselor = id;
  document.getElementById("modalCounselorName").textContent = `Book with ${name}`;
  document.getElementById("modalCounselorSpec").textContent = spec;

  const now = new Date();
  now.setDate(now.getDate() + 1);
  now.setMinutes(0, 0, 0);
  document.getElementById("apptDateTime").min = now.toISOString().slice(0, 16);
  document.getElementById("apptDateTime").value = now.toISOString().slice(0, 16);

  modal.classList.add("open");
}

document.getElementById("modalCancelBtn").addEventListener("click", () => {
  modal.classList.remove("open");
});

document.getElementById("modalConfirmBtn").addEventListener("click", async () => {
  const dateTime = document.getElementById("apptDateTime").value;
  if (!dateTime) {
    showToast("Choose a date and time first.");
    return;
  }

  try {
    await apiRequest("/counseling/appointments", {
      method: "POST",
      auth: true,
      body: { counselor_id: Number(selectedCounselor), appointment_time: dateTime },
    });
    modal.classList.remove("open");
    showToast("Appointment booked.");
    loadAppointments();
  } catch (err) {
    showToast(err.message || "Couldn't book that appointment.");
  }
});

// ---------- Appointments list ----------
async function loadAppointments() {
  const emptyEl = document.getElementById("apptEmpty");
  const tableEl = document.getElementById("apptTable");
  const bodyEl = document.getElementById("apptBody");

  try {
    const data = await apiRequest("/counseling/appointments", { auth: true });
    if (!data.appointments.length) {
      emptyEl.style.display = "block";
      tableEl.style.display = "none";
      return;
    }
    emptyEl.style.display = "none";
    tableEl.style.display = "table";

    bodyEl.innerHTML = data.appointments
      .map((a) => {
        const dt = new Date(a.appointment_time).toLocaleString(undefined, {
          year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
        });
        const cancelBtn =
          a.status === "pending" || a.status === "confirmed"
            ? `<button class="cancel-link" data-id="${a.appointment_id}">Cancel</button>`
            : "";
        return `
          <tr>
            <td>${a.counselor_name}</td>
            <td>${a.specialization || "—"}</td>
            <td>${dt}</td>
            <td><span class="status-badge ${a.status}">${a.status}</span></td>
            <td>${cancelBtn}</td>
          </tr>`;
      })
      .join("");

    bodyEl.querySelectorAll(".cancel-link").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await apiRequest(`/counseling/appointments/${btn.dataset.id}/cancel`, { method: "PUT", auth: true });
          showToast("Appointment cancelled.");
          loadAppointments();
        } catch (err) {
          showToast(err.message || "Couldn't cancel that appointment.");
        }
      });
    });
  } catch (err) {
    showToast("Couldn't load appointments.");
  }
}

loadCounselors();
loadAppointments();
