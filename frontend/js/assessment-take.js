/* ==========================================================
   Handles the one-question-at-a-time quiz flow, then submits
   answers and shows the scored result.
   ========================================================== */

requireAuth();

const user = getCurrentUser();
if (user) {
  document.getElementById("dropdownName").textContent = user.full_name;
  document.getElementById("dropdownEmail").textContent = user.email;
  const initials = user.full_name.trim().split(/\s+/).length > 1
    ? user.full_name.trim().split(/\s+/)[0][0] + user.full_name.trim().split(/\s+/).slice(-1)[0][0]
    : user.full_name.slice(0, 2);
  document.getElementById("avatarBtn").innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-7 8-7s8 3 8 7"/></svg>';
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

// ---------- Get assessment id from URL ----------
const params = new URLSearchParams(window.location.search);
const assessmentId = params.get("id");

if (!assessmentId) {
  window.location.href = "assessment.html";
}

// ---------- State ----------
let questions = [];
let currentIndex = 0;
const selectedAnswers = {}; // question_id -> 'a' | 'b' | 'c' | 'd'

// ---------- DOM refs ----------
const questionText = document.getElementById("questionText");
const quizOptions = document.getElementById("quizOptions");
const quizStep = document.getElementById("quizStep");
const progressBar = document.getElementById("progressBar");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");
const quizSection = document.getElementById("quizSection");
const resultSection = document.getElementById("resultSection");

function renderQuestion() {
  const q = questions[currentIndex];
  questionText.textContent = q.question_text;
  quizStep.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  progressBar.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;

  quizOptions.innerHTML = Object.entries(q.options)
    .map(([key, label]) => {
      const isSelected = selectedAnswers[q.question_id] === key;
      return `
        <label class="quiz-option ${isSelected ? "selected" : ""}" data-key="${key}">
          <input type="radio" name="option" value="${key}" ${isSelected ? "checked" : ""} />
          <span>${label}</span>
        </label>`;
    })
    .join("");

  quizOptions.querySelectorAll(".quiz-option").forEach((el) => {
    el.addEventListener("click", () => {
      selectedAnswers[q.question_id] = el.dataset.key;
      renderQuestion();
    });
  });

  backBtn.disabled = currentIndex === 0;
  nextBtn.disabled = !selectedAnswers[q.question_id];
  nextBtn.textContent = currentIndex === questions.length - 1 ? "See my result" : "Next";
}

backBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex -= 1;
    renderQuestion();
  }
});

nextBtn.addEventListener("click", async () => {
  const isLast = currentIndex === questions.length - 1;

  if (!isLast) {
    currentIndex += 1;
    renderQuestion();
    return;
  }

  // Submit
  nextBtn.disabled = true;
  nextBtn.textContent = "Submitting…";

  try {
    const answers = questions.map((q) => ({
      question_id: q.question_id,
      selected_option: selectedAnswers[q.question_id],
    }));

    const data = await apiRequest(`/assessments/${assessmentId}/submit`, {
      method: "POST",
      auth: true,
      body: { answers },
    });

    showResult(data.result);
  } catch (err) {
    showToast(err.message || "Couldn't submit your answers. Try again.");
    nextBtn.disabled = false;
    nextBtn.textContent = "See my result";
  }
});

function showResult(result) {
  quizSection.style.display = "none";
  resultSection.style.display = "block";

  document.getElementById("resultLabel").textContent = result.result_label;
  document.getElementById("resultTitle").textContent = `${result.assessment_title} — ${result.result_label}`;
  document.getElementById("resultScore").textContent = `Score: ${result.score} / ${result.max_score}`;
  document.getElementById("resultSuggestion").textContent = result.suggestion;
}

// ---------- Load questions ----------
async function init() {
  try {
    const data = await apiRequest(`/assessments/${assessmentId}/questions`, { auth: true });
    questions = data.questions;

    if (!questions.length) {
      questionText.textContent = "No questions available for this assessment yet.";
      nextBtn.style.display = "none";
      backBtn.style.display = "none";
      return;
    }

    renderQuestion();
  } catch (err) {
    questionText.textContent = "Couldn't load this assessment.";
    showToast(err.message || "Something went wrong loading the assessment.");
  }
}

init();
