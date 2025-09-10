const QUESTIONS = [
  {
    q: "Which HTML element is used for JavaScript?",
    choices: ["<script>", "<js>", "<javascript>", "<code>"],
    answer: 0
  },
  {
    q: "What does CSS stand for?",
    choices: ["Cascading Style Sheets", "Computer Style Syntax", "Creative Styling System", "Control Style Sheets"],
    answer: 0
  },
  {
    q: "Which method converts a JSON string to an object in JS?",
    choices: ["JSON.parse()", "JSON.stringify()", "parseJSON()", "toObject()"],
    answer: 0
  },
  {
    q: "Which is NOT a JavaScript data type?",
    choices: ["Boolean", "Undefined", "Float32", "Symbol"],
    answer: 2
  },
  {
    q: "Which attribute makes an element responsive in HTML meta?",
    choices: ["viewport", "charset", "http-equiv", "content"],
    answer: 0
  },
  {
    q: "Which array method returns a new array with results of calling a function for every element?",
    choices: ["map()", "forEach()", "filter()", "reduce()"],
    answer: 0
  },
  {
    q: "Which CSS property controls layout in a single dimension?",
    choices: ["flexbox", "grid", "display", "position"],
    answer: 0
  },
  {
    q: "Which keyword declares a block-scoped variable in ES6?",
    choices: ["let", "var", "const", "both let and const"],
    answer: 3
  },
  {
    q: "Which HTML tag is used for the largest heading?",
    choices: ["<h6>", "<h1>", "<header>", "<title>"],
    answer: 1
  },
  {
    q: "Which method cancels a running timer set by setTimeout?",
    choices: ["clearTimeout()", "stopTimeout()", "cancelTimeout()", "resetTimeout()"],
    answer: 0
  }
];

// CONFIG
const TOTAL = QUESTIONS.length;

// elements
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const difficultySelect = document.getElementById('difficulty');

const questionEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const questionNumberEl = document.getElementById('question-number');
const progressBar = document.getElementById('progress-bar');

const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const nextBtn = document.getElementById('next-btn');
const skipBtn = document.getElementById('skip-btn');

const finalScoreEl = document.getElementById('final-score');
const initialsInput = document.getElementById('initials');
const saveScoreBtn = document.getElementById('save-score');
const playAgainBtn = document.getElementById('play-again');
const highscoreEl = document.getElementById('highscore');

// state
let currentIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 12;
let perQuestionTime = 12;
let answered = false;
let shuffledQuestions = [];

// helpers
function shuffle(arr) {
  return arr.slice().sort(() => Math.random() - 0.5);
}
function setTimerDisplay(sec) {
  const s = sec.toString().padStart(2, '0');
  timerEl.textContent = `00:${s}`;
}
function updateProgress() {
  const pct = ((currentIndex) / TOTAL) * 100;
  progressBar.style.width = `${pct}%`;
}
function loadHighscore() {
  const raw = localStorage.getItem('quizblitz_highscore');
  if (!raw) { highscoreEl.textContent = '—'; return; }
  const { initials, score, total, date } = JSON.parse(raw);
  highscoreEl.textContent = `${initials} — ${score}/${total} on ${new Date(date).toLocaleDateString()}`;
}
function saveHighscore(initials) {
  const payload = { initials, score, total: TOTAL, date: new Date().toISOString() };
  localStorage.setItem('quizblitz_highscore', JSON.stringify(payload));
  loadHighscore();
}

// UI render
function renderQuestion() {
  answered = false;
  nextBtn.disabled = true;
  const qObj = shuffledQuestions[currentIndex];
  questionNumberEl.textContent = `Question ${currentIndex + 1} / ${TOTAL}`;
  questionEl.textContent = qObj.q;
  choicesEl.innerHTML = '';

  qObj.choices.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.type = 'button';
    btn.innerHTML = `<span class="choice-index">${i+1}.</span> <span class="choice-text">${c}</span>`;
    btn.dataset.index = i;
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', onChoiceClick);
    choicesEl.appendChild(btn);
  });

  // reset timer
  startTimer(perQuestionTime);
  updateProgress();
  scoreEl.textContent = `Score: ${score}`;
}

function onChoiceClick(e) {
  if (answered) return;
  answered = true;
  const btn = e.currentTarget;
  const chosen = parseInt(btn.dataset.index, 10);
  const qObj = shuffledQuestions[currentIndex];

  // stop timer
  stopTimer();

  if (chosen === qObj.answer) {
    btn.classList.add('correct');
    score += 1;
  } else {
    btn.classList.add('wrong');
    // highlight correct
    const correctBtn = [...choicesEl.children].find(ch => parseInt(ch.dataset.index,10) === qObj.answer);
    if (correctBtn) correctBtn.classList.add('correct');
  }

  nextBtn.disabled = false;
  scoreEl.textContent = `Score: ${score}`;
}

function startTimer(seconds) {
  timeLeft = seconds;
  setTimerDisplay(timeLeft);
  timer = setInterval(() => {
    timeLeft--;
    setTimerDisplay(timeLeft);
    if (timeLeft <= 0) {
      stopTimer();
      onTimeUp();
    }
  }, 1000);
}
function stopTimer() {
  if (timer) { clearInterval(timer); timer = null; }
}
function onTimeUp() {
  if (answered) return;
  answered = true;
  // mark correct answer visibly
  const qObj = shuffledQuestions[currentIndex];
  const correctBtn = [...choicesEl.children].find(ch => parseInt(ch.dataset.index,10) === qObj.answer);
  if (correctBtn) correctBtn.classList.add('correct');
  nextBtn.disabled = false;
}

// flow controls
startBtn.addEventListener('click', () => {
  const diff = difficultySelect.value;
  perQuestionTime = diff === 'easy' ? 15 : diff === 'medium' ? 12 : 8;
  initQuiz();
});

nextBtn.addEventListener('click', () => {
  stopTimer();
  currentIndex++;
  if (currentIndex >= TOTAL) {
    showResults();
  } else {
    renderQuestion();
  }
});

skipBtn.addEventListener('click', () => {
  stopTimer();
  currentIndex++;
  if (currentIndex >= TOTAL) showResults();
  else renderQuestion();
});

saveScoreBtn.addEventListener('click', () => {
  const initials = initialsInput.value.trim().toUpperCase().slice(0,3) || '---';
  saveHighscore(initials);
  saveScoreBtn.textContent = 'Saved ✓';
  saveScoreBtn.disabled = true;
});

playAgainBtn.addEventListener('click', () => {
  resetToStart();
});

// keyboard support: 1-4 to answer, Enter for next
window.addEventListener('keydown', (e) => {
  if (quizScreen.classList.contains('hidden')) return;
  if (!answered && ['1','2','3','4'].includes(e.key)) {
    const idx = parseInt(e.key,10) - 1;
    const btn = [...choicesEl.children][idx];
    if (btn) btn.click();
  }
  if (e.key === 'Enter' && !nextBtn.disabled) {
    nextBtn.click();
  }
});

// init / results
function initQuiz() {
  shuffledQuestions = shuffle(QUESTIONS);
  currentIndex = 0;
  score = 0;
  startScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');
  renderQuestion();
  loadHighscore();
}

function showResults() {
  stopTimer();
  quizScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');
  finalScoreEl.textContent = `You scored ${score} / ${TOTAL}`;
  initialsInput.value = '';
  saveScoreBtn.disabled = false;
  saveScoreBtn.textContent = 'Save Score';
}

function resetToStart() {
  stopTimer();
  quizScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
  progressBar.style.width = '0%';
  setTimerDisplay(perQuestionTime);
}

// initial
loadHighscore();
setTimerDisplay(perQuestionTime);
