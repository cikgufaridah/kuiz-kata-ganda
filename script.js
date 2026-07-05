import { ref, push, set } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js";
import { database } from "./firebase.js";

let currentQuestion = 0;
let score = 0;
let studentName = "";
let studentClass = "";
let quizQuestions = [];
let hasAnswered = false;

const QUIZ_PATH = "kuiz-kata-ganda";

const correctSound = new Audio("sounds/correct.mp3");
const wrongSound = new Audio("sounds/wrong.mp3");

correctSound.preload = "auto";
wrongSound.preload = "auto";

window.startQuiz = function () {
  studentName = document.getElementById("studentName").value.trim();
  studentClass = document.getElementById("studentClass").value;

  if (studentName === "" || studentClass === "") {
    alert("Sila taip nama murid dan pilih kelas.");
    return;
  }

  currentQuestion = 0;
  score = 0;
  hasAnswered = false;

  quizQuestions = [...questions].sort(() => Math.random() - 0.5);

  document.getElementById("startBox").classList.add("hidden");
  document.getElementById("quizBox").classList.remove("hidden");

  showQuestion();
};

function showQuestion() {
  hasAnswered = false;

  const q = quizQuestions[currentQuestion];

  document.getElementById("questionText").textContent = q.question;
  document.getElementById("answerInput").value = "";
  document.getElementById("answerInput").disabled = false;
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "";

  document.getElementById("progressText").textContent =
    `Soalan ${currentQuestion + 1} / ${quizQuestions.length}`;

  document.getElementById("scoreText").textContent =
    `⭐ Markah : ${score}`;

  const progress = (currentQuestion / quizQuestions.length) * 100;
  document.getElementById("progressBar").style.width = progress + "%";

  document.getElementById("answerInput").focus();
}

function cleanAnswer(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

window.checkAnswer = function () {
  if (hasAnswered) return;

  const answerBox = document.getElementById("answerInput");
  const userAnswer = cleanAnswer(answerBox.value);
  const correctAnswers = quizQuestions[currentQuestion].answers.map(a => cleanAnswer(a));
  const feedback = document.getElementById("feedback");

  if (userAnswer === "") {
    alert("Sila taip jawapan dahulu.");
    return;
  }

  hasAnswered = true;
  answerBox.disabled = true;

  if (correctAnswers.includes(userAnswer)) {
    correctSound.pause();
    correctSound.currentTime = 0;
    correctSound.play();

    score++;
    feedback.textContent = "✅ Betul!";
    feedback.className = "correct";
  } else {
    wrongSound.pause();
    wrongSound.currentTime = 0;
    wrongSound.play();

    feedback.textContent =
      "❌ Salah. Jawapan: " + quizQuestions[currentQuestion].answers.join(" / ");
    feedback.className = "wrong";
  }

  document.getElementById("scoreText").textContent = `⭐ Markah : ${score}`;

  setTimeout(() => {
    currentQuestion++;

    if (currentQuestion < quizQuestions.length) {
      showQuestion();
    } else {
      endQuiz();
    }
  }, 2500);
};

async function endQuiz() {
  document.getElementById("quizBox").classList.add("hidden");
  document.getElementById("resultBox").classList.remove("hidden");

  const total = quizQuestions.length;
  const percent = Math.round((score / total) * 100);

  document.getElementById("progressBar").style.width = "100%";
  document.getElementById("finalName").textContent =
    studentName + " - " + studentClass;
  document.getElementById("finalScore").textContent =
    score + " / " + total;
  document.getElementById("finalPercent").textContent =
    percent + "%";

  await saveResult(studentName, studentClass, score, total, percent);
}

async function saveResult(name, kelas, score, total, percent) {
  const resultRef = push(ref(database, QUIZ_PATH));

  await set(resultRef, {
    nama: name,
    kelas: kelas,
    markah: score,
    jumlah: total,
    peratus: percent,
    masa: new Date().toLocaleString("ms-BN"),
    timestamp: Date.now()
  });
}

document.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    if (!document.getElementById("quizBox").classList.contains("hidden")) {
      window.checkAnswer();
    }
  }
});