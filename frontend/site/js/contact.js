const API_BASE = "http://localhost:5000/api";

const form = document.getElementById("contactForm");
const msgBox = document.getElementById("formMsg");
const submitBtn = document.getElementById("submitBtn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const category = document.getElementById("category").value;
  const message = document.getElementById("message").value.trim();

  msgBox.className = "form-msg";
  msgBox.textContent = "";

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";

  try {
    const response = await fetch(`${API_BASE}/support/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, category, message }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong. Please try again.");
    }

    msgBox.className = "form-msg success";
    msgBox.textContent = "Thanks — your message has been sent. We'll get back to you soon.";
    form.reset();
  } catch (err) {
    msgBox.className = "form-msg error";
    msgBox.textContent = err.message || "Couldn't send your message. Please try again.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send message";
  }
});
