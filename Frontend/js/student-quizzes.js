/**
 * SLPCT — Student Quizzes Module
 */
const StudentQuizzes = (() => {

  async function render(container) {
    container.innerHTML = App.loading();
    try {
      const quizzes = await App.api('/api/quizzes');
      renderQuizList(container, quizzes);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderQuizList(container, quizzes) {
    const completed = quizzes.filter(q => q.completed).length;
    container.innerHTML = `
      <div class="page-header">
        <h1>📝 My Quizzes</h1>
        <p>Complete quizzes to test your understanding</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-purple">
          <span class="stat-icon">📝</span>
          <div class="stat-value">${quizzes.length}</div>
          <div class="stat-label">Total Quizzes</div>
        </div>
        <div class="stat-card accent-green">
          <span class="stat-icon">✅</span>
          <div class="stat-value">${completed}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">⏳</span>
          <div class="stat-value">${quizzes.length - completed}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-card accent-cyan">
          <span class="stat-icon">📊</span>
          <div class="stat-value">${completed > 0 ? Math.round(quizzes.filter(q=>q.completed).reduce((s,q)=>s+q.score,0)/completed) : 0}%</div>
          <div class="stat-label">Avg Score</div>
        </div>
      </div>

      <div class="quiz-grid" id="quiz-grid">
        ${quizzes.map(q => `
          <div class="quiz-card ${q.completed ? 'quiz-completed' : 'quiz-pending'}">
            <div class="quiz-card-header">
              <span class="quiz-topic-badge">${q.topic}</span>
              ${q.completed
                ? `<span class="badge badge-low">✅ Completed</span>`
                : `<span class="badge badge-medium">⏳ Pending</span>`}
            </div>
            <h3 class="quiz-title">${q.title}</h3>
            <div class="quiz-meta">
              <span>🕐 ${q.duration} min</span>
              <span>❓ ${q.questionCount} questions</span>
            </div>
            ${q.completed
              ? `<div class="quiz-score-display">
                   <div class="quiz-score-bar" style="--score:${q.score}%">
                     <div class="quiz-score-fill" style="width:${q.score}%"></div>
                   </div>
                   <span class="quiz-score-text">${q.score}%</span>
                 </div>
                 <button class="btn-quiz btn-retake" data-id="${q.id}">↻ Retake</button>`
              : `<button class="btn-quiz btn-start" data-id="${q.id}">▶ Start Quiz</button>`
            }
          </div>
        `).join('')}
      </div>
    `;

    // Bind quiz buttons
    container.querySelectorAll('.btn-start, .btn-retake').forEach(btn => {
      btn.addEventListener('click', () => startQuiz(container, btn.dataset.id));
    });
  }

  async function startQuiz(container, quizId) {
    container.innerHTML = App.loading();
    try {
      const quiz = await App.api(`/api/quizzes/${quizId}`);
      renderQuizInterface(container, quiz);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderQuizInterface(container, quiz) {
    let currentQ = 0;
    const answers = {};
    const total = quiz.questions.length;

    function renderQuestion() {
      const q = quiz.questions[currentQ];
      const progress = ((currentQ + 1) / total) * 100;

      container.innerHTML = `
        <div class="quiz-interface">
          <div class="quiz-top-bar">
            <button class="btn-back" id="btn-back-quiz">← Back to Quizzes</button>
            <h2>${quiz.title}</h2>
            <span class="quiz-counter">Question ${currentQ + 1} of ${total}</span>
          </div>
          <div class="quiz-progress-bar">
            <div class="quiz-progress-fill" style="width:${progress}%"></div>
          </div>
          <div class="quiz-question-card">
            <h3 class="quiz-question-text">${q.question}</h3>
            <div class="quiz-options">
              ${q.options.map((opt, i) => `
                <label class="quiz-option ${answers[q.id] === i ? 'selected' : ''}">
                  <input type="radio" name="answer" value="${i}" ${answers[q.id] === i ? 'checked' : ''}>
                  <span class="option-letter">${String.fromCharCode(65 + i)}</span>
                  <span class="option-text">${opt}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <div class="quiz-nav-buttons">
            ${currentQ > 0 ? '<button class="btn-quiz btn-prev" id="btn-prev">← Previous</button>' : '<div></div>'}
            ${currentQ < total - 1
              ? '<button class="btn-quiz btn-next" id="btn-next">Next →</button>'
              : '<button class="btn-quiz btn-submit-quiz" id="btn-submit-quiz">Submit Quiz ✓</button>'}
          </div>
        </div>
      `;

      // Back button
      document.getElementById('btn-back-quiz').addEventListener('click', () => render(container));

      // Option selection
      container.querySelectorAll('.quiz-option input').forEach(input => {
        input.addEventListener('change', () => { answers[q.id] = parseInt(input.value); renderQuestion(); });
      });

      if (document.getElementById('btn-prev')) {
        document.getElementById('btn-prev').addEventListener('click', () => { currentQ--; renderQuestion(); });
      }
      if (document.getElementById('btn-next')) {
        document.getElementById('btn-next').addEventListener('click', () => { currentQ++; renderQuestion(); });
      }
      if (document.getElementById('btn-submit-quiz')) {
        document.getElementById('btn-submit-quiz').addEventListener('click', () => submitQuiz(container, quiz, answers));
      }
    }

    renderQuestion();
  }

  async function submitQuiz(container, quiz, answers) {
    container.innerHTML = App.loading();
    try {
      const result = await App.api(`/api/quizzes/${quiz.id}/submit`, {
        method: 'POST', body: JSON.stringify({ answers })
      });
      renderResult(container, quiz, result);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderResult(container, quiz, result) {
    const pct = result.score;
    const color = pct >= 70 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';
    container.innerHTML = `
      <div class="quiz-result">
        <div class="result-icon">${pct >= 70 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
        <h1>Quiz Complete!</h1>
        <h2>${quiz.title}</h2>
        <div class="result-score" style="color:${color}">${result.score}%</div>
        <p>${result.correct} out of ${result.total} correct</p>
        <div class="result-bar">
          <div class="result-bar-fill" style="width:${pct}%;background:${color}"></div>
        </div>
        <p style="color:var(--text-muted);margin-top:16px">${pct >= 70 ? 'Excellent work! Keep it up!' : pct >= 50 ? 'Good effort! Review weak areas.' : 'Consider revisiting the study materials.'}</p>
        <button class="btn-quiz btn-start" id="btn-back-list" style="margin-top:24px">← Back to Quizzes</button>
      </div>
    `;
    document.getElementById('btn-back-list').addEventListener('click', () => render(container));
  }

  return { render };
})();
