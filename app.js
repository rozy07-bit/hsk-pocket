
// ВРЕМЕННЫЕ ДЕМО-СЛОВА
// Позже заменим их полным проверенным списком HSK 3.0.

const words = [
  { id: 1, hanzi: "你好", pinyin: "nǐ hǎo", ru: "привет", level: 1 },
  { id: 2, hanzi: "谢谢", pinyin: "xiè xie", ru: "спасибо", level: 1 },
  { id: 3, hanzi: "再见", pinyin: "zài jiàn", ru: "до свидания", level: 1 },
  { id: 4, hanzi: "我", pinyin: "wǒ", ru: "я", level: 1 },
  { id: 5, hanzi: "你", pinyin: "nǐ", ru: "ты", level: 1 },
  { id: 6, hanzi: "中国", pinyin: "Zhōngguó", ru: "Китай", level: 1 },
  { id: 7, hanzi: "学生", pinyin: "xuésheng", ru: "студент", level: 1 },
  { id: 8, hanzi: "老师", pinyin: "lǎoshī", ru: "учитель", level: 1 },
  { id: 9, hanzi: "朋友", pinyin: "péngyou", ru: "друг", level: 1 },
  { id: 10, hanzi: "学习", pinyin: "xuéxí", ru: "учиться", level: 1 },
  { id: 11, hanzi: "学校", pinyin: "xuéxiào", ru: "школа", level: 1 },
  { id: 12, hanzi: "喜欢", pinyin: "xǐhuan", ru: "нравиться", level: 1 }
];

// СОХРАНЕНИЕ ПРОГРЕССА
function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

let learned = loadData("hskLearned", []);
let favorites = loadData("hskFavorites", []);
let quizzes = loadData("hskQuizzes", 0);

function saveData() {
  localStorage.setItem("hskLearned", JSON.stringify(learned));
  localStorage.setItem("hskFavorites", JSON.stringify(favorites));
  localStorage.setItem("hskQuizzes", JSON.stringify(quizzes));
  updateStats();
}

// НАВИГАЦИЯ
function showPage(page) {
  document.querySelectorAll(".page").forEach(el => {
    el.classList.remove("active");
  });

  document.querySelectorAll(".nav-item").forEach(el => {
    el.classList.toggle("active", el.dataset.page === page);
  });

  const target = document.getElementById(page);
  if (target) target.classList.add("active");

  document.getElementById("sidebar").classList.remove("open");

  if (page === "dictionary") renderDictionary();
  if (page === "cards") renderCard();
  if (page === "quiz") startQuiz();
  if (page === "progress") updateStats();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleMenu() {
  document.getElementById("sidebar").classList.toggle("open");
}

function openLevel(level) {
  showPage("dictionary");
  setLevelFilter(level);
  document.querySelectorAll(".filter").forEach(button => {
    button.classList.toggle(
      "active",
      button.textContent.trim() === "HSK " + level
    );
  });
}

// СЛОВАРЬ
let currentFilter = "all";

function setLevelFilter(level, button) {
  currentFilter = level;

  if (button) {
    document.querySelectorAll(".filter").forEach(el => {
      el.classList.remove("active");
    });
    button.classList.add("active");
  }

  renderDictionary();
}

function renderDictionary() {
  const list = document.getElementById("dictionaryList");
  const search = document.getElementById("searchInput").value
    .toLowerCase()
    .trim();

  const filtered = words.filter(word => {
    const matchesLevel =
      currentFilter === "all" || word.level === Number(currentFilter);

    const matchesSearch =
      word.hanzi.toLowerCase().includes(search) ||
      word.pinyin.toLowerCase().includes(search) ||
      word.ru.toLowerCase().includes(search);

    return matchesLevel && matchesSearch;
  });

  if (!filtered.length) {
    list.innerHTML = '<p class="muted">Ничего не найдено.</p>';
    return;
  }

  list.innerHTML = filtered.map(word => `
    <div class="word-item">
      <div class="word-main">
        <div class="word-hanzi">${word.hanzi}</div>
        <div>
          <div class="word-pinyin">${word.pinyin} · HSK ${word.level}</div>
          <div class="word-translation">${word.ru}</div>
        </div>
      </div>
      <div class="word-actions">
        <button onclick="markLearned(${word.id})" title="Выучено">
          ${learned.includes(word.id) ? "✓" : "○"}
        </button>
        <button onclick="toggleFavorite(${word.id})" title="Избранное">
          ${favorites.includes(word.id) ? "★" : "☆"}
        </button>
      </div>
    </div>
  `).join("");
}

function markLearned(id) {
  if (!learned.includes(id)) {
    learned.push(id);
  } else {
    learned = learned.filter(item => item !== id);
  }

  saveData();
  renderDictionary();
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }

  saveData();
  renderDictionary();
}

// КАРТОЧКИ
let cardIndex = 0;

function renderCard() {
  const word = words[cardIndex % words.length];

  document.getElementById("cardHanzi").textContent = word.hanzi;
  document.getElementById("cardPinyin").textContent = word.pinyin;
  document.getElementById("cardAnswer").textContent = word.ru;

  document.getElementById("cardAnswer").classList.add("hidden");
  document.getElementById("revealButton").classList.remove("hidden");
}

function revealCard() {
  document.getElementById("cardAnswer").classList.remove("hidden");
  document.getElementById("revealButton").classList.add("hidden");
}

function nextCard() {
  cardIndex = (cardIndex + 1) % words.length;
  renderCard();
}

function previousCard() {
  cardIndex = (cardIndex - 1 + words.length) % words.length;
  renderCard();
}

// ТЕСТ
let quizIndex = 0;
let quizQuestions = [];
let quizAnswered = false;

function startQuiz() {
  quizQuestions = [...words].sort(() => Math.random() - 0.5).slice(0, 10);
  quizIndex = 0;
  renderQuestion();
}

function renderQuestion() {
  const word = quizQuestions[quizIndex];
  quizAnswered = false;

  document.getElementById("quizCounter").textContent =
    `Вопрос ${quizIndex + 1} из ${quizQuestions.length}`;

  document.getElementById("quizHanzi").textContent = word.hanzi;
  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("nextQuestion").classList.add("hidden");

  const wrongAnswers = words
    .filter(item => item.id !== word.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const options = [...wrongAnswers, word]
    .sort(() => Math.random() - 0.5);

  document.getElementById("quizOptions").innerHTML =
    options.map(option => `
      <button class="quiz-option"
        onclick="checkAnswer(${option.id}, ${word.id}, this)">
        ${option.ru}
      </button>
    `).join("");
}

function checkAnswer(selectedId, correctId, button) {
  if (quizAnswered) return;
  quizAnswered = true;

  const correct = selectedId === correctId;
  const feedback = document.getElementById("quizFeedback");

  if (correct) {
    feedback.textContent = "Правильно! Отличная работа.";
    feedback.style.color = "#31945A";
  } else {
    feedback.textContent = "Не совсем. Попробуй запомнить правильный ответ.";
    feedback.style.color = "#D46D6D";
  }

  document.querySelectorAll(".quiz-option").forEach(option => {
    option.disabled = true;
  });

  const correctWord = words.find(item => item.id === correctId);
  document.querySelectorAll(".quiz-option").forEach(option => {
    if (option.textContent.trim() === correctWord.ru) {
      option.classList.add("correct");
    }
  });

  if (!correct) button.classList.add("wrong");

  document.getElementById("nextQuestion").classList.remove("hidden");
}

function nextQuestion() {
  quizIndex++;

  if (quizIndex >= quizQuestions.length) {
    quizzes++;
    saveData();

    document.getElementById("quizCounter").textContent = "Тест завершён!";
    document.getElementById("quizHanzi").textContent = "完成!";
    document.getElementById("quizOptions").innerHTML = "";
    document.getElementById("quizFeedback").textContent =
      "Ты завершила тренировку. Отличная работа!";
    document.getElementById("nextQuestion").classList.add("hidden");
    return;
  }

  renderQuestion();
}

// СТАТИСТИКА
function updateStats() {
  document.getElementById("learnedCount").textContent = learned.length;
  document.getElementById("favoriteCount").textContent = favorites.length;
  document.getElementById("quizCount").textContent = quizzes;

  document.getElementById("progressLearned").textContent = learned.length;
  document.getElementById("progressFavorites").textContent = favorites.length;
  document.getElementById("progressQuizzes").textContent = quizzes;

  const percent = Math.min(100, Math.round(learned.length / words.length * 100));

  document.getElementById("progressBar").style.width = percent + "%";
  document.getElementById("progressText").textContent =
    `Выучено ${learned.length} из ${words.length} демонстрационных слов (${percent}%).`;
}

function resetProgress() {
  if (!confirm("Ты действительно хочешь сбросить весь прогресс?")) return;

  learned = [];
  favorites = [];
  quizzes = 0;

  saveData();
  updateStats();
  renderDictionary();
}

// ЗАПУСК
renderDictionary();
renderCard();
updateStats();
