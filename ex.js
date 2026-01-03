let index = 0;
let known = 0;
let unknown = 0;

const study = document.getElementById("study");
const startBtn = document.getElementById("startStudy");
const questionEl = document.getElementById("question");
const answerEl = document.getElementById("answer");
const counterEl = document.getElementById("counter");
const choicesContainer = document.getElementById('choices');
const nextBtn = document.getElementById('next');
const jumpNumber = document.getElementById('jumpNumber');
const jumpBtn = document.getElementById('jumpBtn');
const startExamBtn = document.getElementById('startExam');
const examCountInput = document.getElementById('examCount');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

let examMode = false;
let examTotal = 0;
let examIndex = 0;
let examList = [];

startBtn.addEventListener("click", () => {
  if (!window.questions || !questions.length) {
    alert('Вопросы не загружены. Поместите файл с массивом `questions` или создайте js/questions.js.');
    return;
  }
  study.classList.remove("hidden");
  loadQuestion();
});

// jump to specific question
if (jumpBtn) jumpBtn.addEventListener('click', () => {
  const n = parseInt(jumpNumber.value, 10);
  if (!n || n < 1 || n > questions.length) return alert('Неверный номер вопроса');
  index = questions.findIndex(q => q.id === n);
  if (index === -1) index = n - 1;
  loadQuestion();
});

// start exam mode
if (startExamBtn) startExamBtn.addEventListener('click', () => {
  const count = parseInt(examCountInput.value, 10) || 5;
  examTotal = Math.min(count, questions.length);
  examList = shuffle(questions).slice(0, examTotal);
  examIndex = 0;
  examMode = true;
  index = 0; // index used for study list, but we'll display from examList
  study.classList.remove('hidden');
  loadExamQuestion();
});

function loadExamQuestion() {
  const q = examList[examIndex];
  if (!q) return;
  counterEl.textContent = `Экзамен ${examIndex + 1} / ${examTotal}`;
  questionEl.textContent = q.question;
  answerEl.textContent = q.answer;
  answerEl.classList.add('hidden');
  buildChoices(q);
  if (progressBar) {
    const val = Math.round(((examIndex) / examTotal) * 100);
    progressBar.value = val;
    progressText.textContent = `${examIndex} / ${examTotal}`;
  }
  if (nextBtn) nextBtn.style.display = 'none';
}

function loadQuestion() {
  if (examMode) return loadExamQuestion();
  const q = questions[index];
  counterEl.textContent = `Вопрос ${q.id} из ${questions.length}`;
  questionEl.textContent = q.question;
  answerEl.textContent = q.answer;
  answerEl.classList.add("hidden");
  buildChoices(q);
  if (nextBtn) nextBtn.style.display = 'none';
}

function loadQuestion() {
  const q = questions[index];
  counterEl.textContent = `Вопрос ${q.id} из ${questions.length}`;
  questionEl.textContent = q.question;
  answerEl.textContent = q.answer;
  answerEl.classList.add("hidden");
  buildChoices(q);
  if (nextBtn) nextBtn.style.display = 'none';
}

document.getElementById("show").addEventListener("click", () => {
  answerEl.classList.remove("hidden");
});

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildChoices(item) {
  if (!choicesContainer) return;
  choicesContainer.innerHTML = '';
  // collect other answers
  const others = questions.map(q => q.answer).filter(a => a && a !== item.answer);
  const sample = shuffle(others).slice(0, 3);
  const opts = shuffle([item.answer, ...sample]);
  opts.forEach(opt => {
    const b = document.createElement('button');
    b.className = 'choice';
    b.textContent = opt;
    b.style.display = 'block';
    b.style.marginTop = '6px';
    b.addEventListener('click', () => handleChoice(b, opt === item.answer));
    choicesContainer.appendChild(b);
  });
}

function handleChoice(button, correct) {
  // disable all choices
  const btns = choicesContainer.querySelectorAll('button');
  btns.forEach(b => b.disabled = true);
  if (correct) {
    button.style.background = '#4caf50';
    button.style.color = '#fff';
    known++;
  } else {
    button.style.background = '#e53935';
    button.style.color = '#fff';
    unknown++;
    // highlight correct
    btns.forEach(b => { if (b.textContent === (answerEl.textContent || '')) { b.style.background = '#4caf50'; b.style.color = '#fff'; } });
  }
  // show answer and allow next
  answerEl.classList.remove('hidden');
  if (nextBtn) nextBtn.style.display = 'inline-block';
}

if (nextBtn) nextBtn.addEventListener('click', () => next());

function next() {
  if (examMode) {
    examIndex++;
    if (examIndex >= examTotal) {
      progressBar.value = 100;
      alert(`Экзамен завершён\nЗнаю: ${known}\nНе знаю: ${unknown}`);
      examMode = false;
      return;
    }
    loadExamQuestion();
    return;
  }
  index++;
  if (index >= questions.length) {
    alert(
      `Подготовка завершена\n` +
      `Знаю: ${known}\nНе знаю: ${unknown}`
    );
    return;
  }
  loadQuestion();
}
