/**
 * SLPCT — Student Dashboard (with App Usage & Messages)
 */
const StudentDash = (() => {

  async function render(container) {
    container.innerHTML = App.loading();
    try {
      const [data, usage, messages] = await Promise.all([
        App.api('/api/dashboard/overview'),
        App.api('/api/usage'),
        App.api('/api/messages')
      ]);
      renderDashboard(container, data, usage, messages);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderDashboard(container, data, usage, messages) {
    const { risk, consistency, engagement, trend, recommendations, weeklyData, className } = data;

    container.innerHTML = `
      <div class="page-header">
        <h1>My Learning Dashboard</h1>
        <p>Personal insights for ${App.user.name} — ${className}</p>
      </div>

      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div class="welcome-text">
          <h2>👋 Welcome back, ${App.user.name.split(' ')[0]}!</h2>
          <p>Here's your learning analytics for this semester. ${
            trend.direction === 'improving' ? 'Great job — you\'re improving!' :
            trend.direction === 'declining' ? 'Some areas need attention.' :
            'You\'re on a steady track.'
          }</p>
        </div>
        ${App.riskBadge(risk.riskLevel)}
      </div>

      <!-- Stats Row -->
      <div class="stats-grid">
        <div class="stat-card accent-purple">
          <span class="stat-icon">📝</span>
          <div class="stat-value">${engagement.avgQuizScore}</div>
          <div class="stat-label">Avg Quiz Score</div>
        </div>
        <div class="stat-card accent-cyan">
          <span class="stat-icon">🔑</span>
          <div class="stat-value">${engagement.avgLogins}</div>
          <div class="stat-label">Avg Logins / Week</div>
        </div>
        <div class="stat-card accent-green">
          <span class="stat-icon">⏱️</span>
          <div class="stat-value">${usage.avgMinutes}<span style="font-size:0.9rem;color:var(--text-muted)">m</span></div>
          <div class="stat-label">Daily App Usage</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">📚</span>
          <div class="stat-value">${engagement.submissionRate}%</div>
          <div class="stat-label">Submission Rate</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>📈 Weekly Quiz Scores</h3>
          <canvas id="chart-scores"></canvas>
        </div>
        <div class="chart-card">
          <h3>🔑 Login Frequency</h3>
          <canvas id="chart-logins"></canvas>
        </div>
      </div>

      <!-- Gauge + Recommendations -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>Consistency Score</h3>
            ${App.trendBadge(trend.direction)}
          </div>
          ${App.gaugeHTML('gauge-consistency', consistency.consistencyScore, 'Consistency')}
          <div style="text-align:center;margin-top:8px;">
            <span style="font-size:0.78rem;color:var(--text-muted)">
              Score Var: ${consistency.scoreVariation}% · Login Var: ${consistency.loginVariation}% · Time Var: ${consistency.timeVariation}%
            </span>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>Recommendations</h3></div>
          <div class="recommendations-list">
            ${recommendations.map(r => `
              <div class="rec-item">
                <span class="rec-icon">${r.icon}</span>
                <span class="rec-text">${r.text}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- App Usage Chart -->
      <div class="charts-grid" style="grid-template-columns:1fr">
        <div class="chart-card">
          <h3>📱 Daily App Usage Time (minutes — last 30 days)</h3>
          <canvas id="chart-usage"></canvas>
        </div>
      </div>

      <!-- Time on Platform Chart -->
      <div class="charts-grid" style="grid-template-columns:1fr">
        <div class="chart-card">
          <h3>⏱️ Weekly Time on Platform (minutes)</h3>
          <canvas id="chart-time"></canvas>
        </div>
      </div>

      <!-- Messages from Teacher -->
      ${messages.length > 0 ? `
        <div class="card" style="margin-top:24px">
          <div class="card-header"><h3>💬 Messages from Teacher (${messages.length})</h3></div>
          <div class="student-messages-list">
            ${messages.map(m => `
              <div class="student-msg-item">
                <div class="student-msg-avatar">${m.fromName.split(' ').map(n=>n[0]).join('')}</div>
                <div class="student-msg-info">
                  <strong>${m.fromName}</strong>
                  <p>${m.text}</p>
                  <span class="sent-msg-time">${new Date(m.timestamp).toLocaleString()}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    // ─── Render Charts ─────────────────────────────────────────────
    const weeks = weeklyData.map(w => `Week ${w.week}`);

    App.createChart('chart-scores', {
      type: 'line',
      data: {
        labels: weeks,
        datasets: [
          { label: 'Quiz Score', data: weeklyData.map(w => w.quizScore), borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,0.1)', borderWidth: 2.5, fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#a78bfa' },
          { label: 'Trend (Moving Avg)', data: trend.movingAverageScores, borderColor: '#67e8f9', borderWidth: 2, borderDash: [6, 3], fill: false, tension: 0.4, pointRadius: 0 }
        ]
      },
      options: { responsive: true, scales: { y: { beginAtZero: false, min: 0, max: 100 } }, plugins: { legend: { labels: { usePointStyle: true } } } }
    });

    App.createChart('chart-logins', {
      type: 'bar',
      data: {
        labels: weeks,
        datasets: [{
          label: 'Logins', data: weeklyData.map(w => w.logins),
          backgroundColor: weeklyData.map(w => w.logins >= 4 ? 'rgba(34,197,94,0.6)' : w.logins >= 2 ? 'rgba(245,158,11,0.6)' : 'rgba(239,68,68,0.6)'),
          borderRadius: 6, borderSkipped: false
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
    });

    // App Usage chart
    App.createChart('chart-usage', {
      type: 'bar',
      data: {
        labels: usage.days.map(d => `Day ${d.day}`),
        datasets: [{
          label: 'Minutes', data: usage.days.map(d => d.minutes),
          backgroundColor: usage.days.map(d => d.minutes >= 40 ? 'rgba(34,197,94,0.5)' : d.minutes >= 15 ? 'rgba(245,158,11,0.5)' : 'rgba(239,68,68,0.5)'),
          borderRadius: 3, borderSkipped: false
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
    });

    App.createChart('chart-time', {
      type: 'line',
      data: {
        labels: weeks,
        datasets: [
          { label: 'Time (min)', data: weeklyData.map(w => w.timeOnPlatformMinutes), borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,0.08)', borderWidth: 2.5, fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#f97316' },
          { label: 'Trend', data: trend.movingAverageTime, borderColor: '#ec4899', borderWidth: 2, borderDash: [6, 3], fill: false, tension: 0.4, pointRadius: 0 }
        ]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { labels: { usePointStyle: true } } } }
    });
  }

  return { render };
})();
