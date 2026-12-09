/**
 * Main Application Logic for "การเคลื่อนที่และแรง" EdTech Website
 * Manages Navigation, KaTeX rendering, and Interactive Quiz Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initKaTeX();
  initQuizEngine();
});

// ==========================================
// 1. NAVIGATION & UI CONTROLS
// ==========================================
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.content-section');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  // Mobile menu toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      mobileToggle.classList.toggle('open');
    });
  }

  // Smooth scroll & active tab update
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId.startsWith('#')) {
        e.preventDefault();
        const targetSec = document.querySelector(targetId);
        if (targetSec) {
          if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            if (mobileToggle) mobileToggle.classList.remove('open');
          }

          const headerOffset = 80;
          const elementPosition = targetSec.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // ScrollSpy to update active state
  window.addEventListener('scroll', () => {
    let currentId = '';
    const scrollPos = window.scrollY + 120;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = `#${sec.id}`;
      }
    });

    if (currentId) {
      navLinks.forEach(link => {
        if (link.getAttribute('href') === currentId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  });
}

// ==========================================
// 2. KATEX RENDERING
// ==========================================
function initKaTeX() {
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }
}

// ==========================================
// 3. QUIZ ENGINE
// ==========================================
function initQuizEngine() {
  let activeSetKey = 'set1';
  let currentIndex = 0;
  let userAnswers = []; // stores selected choice index for current set
  let answersRevealed = []; // stores whether question has been submitted
  let score = 0;

  const setSelectorBtns = document.querySelectorAll('.quiz-set-btn');
  const quizTitleEl = document.getElementById('quiz-active-title');
  const quizDescEl = document.getElementById('quiz-active-desc');
  const quizProgressText = document.getElementById('quiz-progress-text');
  const quizProgressBar = document.getElementById('quiz-progress-bar');
  const questionContainer = document.getElementById('quiz-question-container');
  const quizResultContainer = document.getElementById('quiz-result-container');

  function startQuiz(setKey) {
    activeSetKey = setKey;
    currentIndex = 0;
    const questions = QUIZ_DATA[activeSetKey].questions;
    userAnswers = new Array(questions.length).fill(null);
    answersRevealed = new Array(questions.length).fill(false);
    score = 0;

    // Update set buttons
    setSelectorBtns.forEach(btn => {
      if (btn.dataset.set === setKey) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update headers
    if (quizTitleEl) quizTitleEl.textContent = QUIZ_DATA[activeSetKey].title;
    if (quizDescEl) quizDescEl.textContent = QUIZ_DATA[activeSetKey].description;

    if (quizResultContainer) quizResultContainer.style.display = 'none';
    if (questionContainer) questionContainer.style.display = 'block';

    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    const questions = QUIZ_DATA[activeSetKey].questions;
    const q = questions[currentIndex];
    if (!q) return;

    // Progress updates
    const currentNum = currentIndex + 1;
    const totalNum = questions.length;
    const pct = (currentNum / totalNum) * 100;

    if (quizProgressText) quizProgressText.textContent = `คำถามข้อที่ ${currentNum} จาก ${totalNum}`;
    if (quizProgressBar) quizProgressBar.style.width = `${pct}%`;

    const isAnswered = answersRevealed[currentIndex];
    const userSelected = userAnswers[currentIndex];

    // Build question HTML
    let choicesHtml = '';
    const choiceLabels = ['ก.', 'ข.', 'ค.', 'ง.'];

    q.choices.forEach((choice, idx) => {
      let stateClass = '';
      let badge = '';

      if (isAnswered) {
        if (idx === q.correctIndex) {
          stateClass = 'choice-correct';
          badge = '<span class="choice-badge badge-correct">✓ ถูกต้อง</span>';
        } else if (idx === userSelected) {
          stateClass = 'choice-incorrect';
          badge = '<span class="choice-badge badge-wrong">✗ ไม่ถูกต้อง</span>';
        } else {
          stateClass = 'choice-disabled';
        }
      } else if (userSelected === idx) {
        stateClass = 'choice-selected';
      }

      choicesHtml += `
        <button class="quiz-choice-btn ${stateClass}" data-index="${idx}" ${isAnswered ? 'disabled' : ''}>
          <div class="choice-content">
            <span class="choice-prefix">${choiceLabels[idx]}</span>
            <span class="choice-text">${choice}</span>
          </div>
          ${badge}
        </button>
      `;
    });

    let explanationHtml = '';
    if (isAnswered) {
      const isCorrect = userSelected === q.correctIndex;
      explanationHtml = `
        <div class="quiz-explanation-box ${isCorrect ? 'exp-correct' : 'exp-wrong'}">
          <div class="exp-header">
            <strong>${isCorrect ? '🎉 ยอดเยี่ยม! คำตอบถูกต้อง' : '💡 คำอธิบายเฉลยอย่างละเอียด'}</strong>
          </div>
          <div class="exp-body">
            ${q.explanation}
          </div>
        </div>
      `;
    }

    let nextBtnLabel = currentIndex === totalNum - 1 ? 'ดูผลการทดสอบรวม 🏁' : 'ข้อถัดไป ➔';
    let navigationHtml = `
      <div class="quiz-nav-row">
        <button class="btn btn-secondary quiz-prev-btn" ${currentIndex === 0 ? 'disabled' : ''}>
          ⬅ ย้อนกลับ
        </button>
        ${isAnswered
        ? `<button class="btn btn-primary quiz-next-btn">${nextBtnLabel}</button>`
        : `<button class="btn btn-primary" disabled>กรุณาเลือกคำตอบ</button>`
      }
      </div>
    `;

    questionContainer.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-card-header">
          <span class="topic-tag">${q.topic}</span>
          <span class="q-number">ข้อ ${currentNum}/${totalNum}</span>
        </div>
        <h3 class="quiz-question-title">${q.question}</h3>
        <div class="quiz-choices-grid">
          ${choicesHtml}
        </div>
        ${explanationHtml}
        ${navigationHtml}
      </div>
    `;

    // Re-render KaTeX inside the question card
    if (window.renderMathInElement) {
      window.renderMathInElement(questionContainer, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }

    // Attach click events to choices
    if (!isAnswered) {
      const choiceButtons = questionContainer.querySelectorAll('.quiz-choice-btn');
      choiceButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const chosenIdx = parseInt(btn.dataset.index, 10);
          handleAnswerSelect(chosenIdx);
        });
      });
    }

    // Attach navigation buttons
    const nextBtn = questionContainer.querySelector('.quiz-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentIndex < totalNum - 1) {
          currentIndex++;
          renderCurrentQuestion();
        } else {
          showFinalScore();
        }
      });
    }

    const prevBtn = questionContainer.querySelector('.quiz-prev-btn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
          currentIndex--;
          renderCurrentQuestion();
        }
      });
    }
  }

  function handleAnswerSelect(chosenIdx) {
    const questions = QUIZ_DATA[activeSetKey].questions;
    const q = questions[currentIndex];

    userAnswers[currentIndex] = chosenIdx;
    answersRevealed[currentIndex] = true;

    if (chosenIdx === q.correctIndex) {
      score++;
    }

    renderCurrentQuestion();
  }

  function showFinalScore() {
    const questions = QUIZ_DATA[activeSetKey].questions;
    const total = questions.length;
    const pct = Math.round((score / total) * 100);

    let feedbackLevel = '';
    let badgeEmoji = '';
    if (pct >= 80) {
      feedbackLevel = 'ยอดเยี่ยมมาก! (ระดับดีเลิศ)';
      badgeEmoji = '🏆🌟';
    } else if (pct >= 60) {
      feedbackLevel = 'ผ่านเกณฑ์ดี! มีความเข้าใจหลักการสำคัญเป็นอย่างดี';
      badgeEmoji = '👍✨';
    } else {
      feedbackLevel = 'ควรทบทวนเพิ่มเติม แนะนำให้อ่านเนื้อหาบทเรียนและลองใหม่อีกครั้ง';
      badgeEmoji = '💪📖';
    }

    if (questionContainer) questionContainer.style.display = 'none';
    if (quizResultContainer) {
      quizResultContainer.style.display = 'block';
      quizResultContainer.innerHTML = `
        <div class="quiz-result-card">
          <div class="result-badge-emoji">${badgeEmoji}</div>
          <h2>ผลการทดสอบ: ${QUIZ_DATA[activeSetKey].title}</h2>
          <div class="score-display-circle">
            <span class="score-number">${score}</span>
            <span class="score-total">/ ${total} คะแนน</span>
            <span class="score-percent">(${pct}%)</span>
          </div>
          <p class="result-feedback-text">${feedbackLevel}</p>
          <div class="result-actions">
            <button class="btn btn-primary" id="btn-quiz-retake">🔄 ทำแบบทดสอบชุดนี้ใหม่อีกครั้ง</button>
            <button class="btn btn-secondary" id="btn-quiz-switch-set">
              ${activeSetKey === 'set1' ? '➡️ ไปทำแบบทดสอบชุดที่ 2' : '⬅️ กลับไปทำแบบทดสอบชุดที่ 1'}
            </button>
          </div>
        </div>
      `;

      document.getElementById('btn-quiz-retake').addEventListener('click', () => {
        startQuiz(activeSetKey);
      });

      document.getElementById('btn-quiz-switch-set').addEventListener('click', () => {
        const nextSet = activeSetKey === 'set1' ? 'set2' : 'set1';
        startQuiz(nextSet);
      });
    }
  }

  // Set selector button listeners
  setSelectorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSet = btn.dataset.set;
      startQuiz(targetSet);
    });
  });

  // Start with set1
  startQuiz('set1');
}

