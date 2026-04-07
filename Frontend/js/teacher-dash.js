/**
 * SLPCT — Teacher Dashboard
 */
const TeacherDash = (() => {

  async function render(container) {
    container.innerHTML = App.loading();

    try {
      const data = await App.api('/api/dashboard/overview');
      renderDashboard(container, data);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderDashboard(container, data) {
    const { classSummary, students, classInfo } = data;

    const atRisk = students.filter(s => s.riskLevel === 'High' || s.riskLevel === 'Medium');

    container.innerHTML = `
      <div class="page-header">
        <h1>Class Dashboard</h1>
        <p>${classInfo.name} (${classInfo.id}) — ${classInfo.teacher}</p>
      </div>

      <!-- Stats Row -->
      <div class="stats-grid">
        <div class="stat-card accent-purple">
          <span class="stat-icon">👨‍🎓</span>
          <div class="stat-value">${classSummary.totalStudents}</div>
          <div class="stat-label">Total Students</div>
        </div>
        <div class="stat-card accent-red">
          <span class="stat-icon">🚨</span>
          <div class="stat-value">${classSummary.highRisk}</div>
          <div class="stat-label">High Risk</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">⚠️</span>
          <div class="stat-value">${classSummary.mediumRisk}</div>
          <div class="stat-label">Medium Risk</div>
        </div>
        <div class="stat-card accent-green">
          <span class="stat-icon">✅</span>
          <div class="stat-value">${classSummary.lowRisk}</div>
          <div class="stat-label">Low Risk</div>
        </div>
      </div>

      <!-- Metrics Cards -->
      <div class="stats-grid">
        <div class="stat-card accent-cyan">
          <span class="stat-icon">📊</span>
          <div class="stat-value">${classSummary.avgConsistency}</div>
          <div class="stat-label">Avg Consistency</div>
        </div>
        <div class="stat-card accent-pink">
          <span class="stat-icon">⚡</span>
          <div class="stat-value">${classSummary.avgEngagement}</div>
          <div class="stat-label">Avg Engagement</div>
        </div>
        <div class="stat-card accent-purple">
          <span class="stat-icon">📝</span>
          <div class="stat-value">${classSummary.avgQuizScore}</div>
          <div class="stat-label">Avg Quiz Score</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>🎯 Risk Distribution</h3>
          <canvas id="chart-risk-dist"></canvas>
        </div>
        <div class="chart-card">
          <h3>📊 Student Performance Overview</h3>
          <canvas id="chart-student-scatter"></canvas>
        </div>
      </div>

      <!-- Students Table -->
      <div class="data-table-wrap">
        <div class="data-table-header">
          <h3>👨‍🎓 All Students</h3>
          <span style="font-size:0.78rem;color:var(--text-muted)">Click a row for details</span>
        </div>
        <table class="data-table" id="students-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Risk</th>
              <th>Consistency</th>
              <th>Engagement</th>
              <th>Avg Score</th>
              <th>Trend</th>
            </tr>
          </thead>
          <tbody>
            ${students.map(s => `
              <tr data-id="${s.id}">
                <td><strong>${s.name}</strong></td>
                <td>${App.riskBadge(s.riskLevel)}</td>
                <td>${s.consistencyScore}</td>
                <td>${s.engagementScore}</td>
                <td>${s.avgQuizScore}</td>
                <td>${App.trendBadge(s.trend)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${atRisk.length > 0 ? `
        <!-- At-Risk Alerts -->
        <div class="alerts-panel">
          <h3>🔔 At-Risk Students — Action Required</h3>
          ${atRisk.map(s => `
            <div class="alert-item">
              <div class="alert-dot" style="background:${s.riskColor}"></div>
              <div class="alert-info">
                <strong>${s.name}</strong>
                <span>Consistency: ${s.consistencyScore} · Engagement: ${s.engagementScore} · Trend: ${s.trend}</span>
              </div>
              ${App.riskBadge(s.riskLevel)}
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    // Row click → detail
    document.querySelectorAll('#students-table tbody tr').forEach(row => {
      row.addEventListener('click', () => {
        App.navigate('student-detail', row.dataset.id);
      });
    });

    // ─── Charts ─────────────────────────────────────────────────────
    App.createChart('chart-risk-dist', {
      type: 'doughnut',
      data: {
        labels: ['High Risk', 'Medium Risk', 'Low Risk'],
        datasets: [{
          data: [classSummary.highRisk, classSummary.mediumRisk, classSummary.lowRisk],
          backgroundColor: ['rgba(239,68,68,0.7)', 'rgba(245,158,11,0.7)', 'rgba(34,197,94,0.7)'],
          borderColor: ['#ef4444', '#f59e0b', '#22c55e'],
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } }
        }
      }
    });

    App.createChart('chart-student-scatter', {
      type: 'bubble',
      data: {
        datasets: [{
          label: 'Students',
          data: students.map(s => ({
            x: s.consistencyScore,
            y: s.engagementScore,
            r: Math.max(4, s.avgQuizScore / 12),
            name: s.name
          })),
          backgroundColor: students.map(s =>
            s.riskLevel === 'High' ? 'rgba(239,68,68,0.5)' :
            s.riskLevel === 'Medium' ? 'rgba(245,158,11,0.5)' :
            'rgba(34,197,94,0.5)'
          ),
          borderColor: students.map(s =>
            s.riskLevel === 'High' ? '#ef4444' :
            s.riskLevel === 'Medium' ? '#f59e0b' :
            '#22c55e'
          ),
          borderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        scales: {
          x: { title: { display: true, text: 'Consistency Score' }, min: 0, max: 100 },
          y: { title: { display: true, text: 'Engagement Score' }, min: 0, max: 100 }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => `${ctx.raw.name}: Consistency ${ctx.raw.x}, Engagement ${ctx.raw.y}`
            }
          }
        }
      }
    });
  }

  // ─── Alerts Page ─────────────────────────────────────────────────────
  async function renderAlerts(container) {
    container.innerHTML = App.loading();

    try {
      const alerts = await App.api('/api/alerts');
      container.innerHTML = `
        <div class="page-header">
          <h1>🔔 Student Alerts</h1>
          <p>Students flagged by the ML analysis engine</p>
        </div>

        ${alerts.length === 0 ? `
          <div class="empty-state">
            <span class="empty-icon">✅</span>
            <p>No active alerts. All students look good!</p>
          </div>
        ` : `
          <div class="alerts-panel">
            <h3>Active Alerts (${alerts.length})</h3>
            ${alerts.map(a => `
              <div class="alert-item" id="alert-${a.id}">
                <div class="alert-dot" style="background:${a.riskColor}"></div>
                <div class="alert-info">
                  <strong>${a.studentName}</strong>
                  <span>${a.className} · ${a.topAnomaly}</span>
                </div>
                ${App.riskBadge(a.riskLevel)}
                <button class="btn-dismiss" onclick="TeacherDash.dismissAlert('${a.id}')">Dismiss</button>
              </div>
            `).join('')}
          </div>
        `}
      `;
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  async function dismissAlert(id) {
    try {
      await App.api(`/api/alerts/${id}/dismiss`, { method: 'POST' });
      const el = document.getElementById(`alert-${id}`);
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateX(20px)';
        setTimeout(() => el.remove(), 300);
      }
    } catch (err) {
      console.error('Failed to dismiss alert:', err);
    }
  }

  async function renderSubmissions(container) {
    container.innerHTML = App.loading();
    try {
      const subs = await App.api('/api/teacher/assignments/submissions');
      container.innerHTML = `
        <div class="page-header">
          <h1>📋 Student Submissions</h1>
          <p>Review and download uploaded assignments</p>
        </div>
        ${subs.length === 0 ? `<div class="empty-state"><span class="empty-icon">📁</span><p>No file submissions yet.</p></div>` : `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Assignment</th>
                <th>Submitted On</th>
                <th>Grade</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${subs.map(s => `
                <tr>
                  <td><strong>${s.studentName}</strong></td>
                  <td>${s.assignmentTitle}</td>
                  <td>${s.submittedAt}</td>
                  <td>${s.grade}</td>
                  <td><a href="http://localhost:4000/uploads/${s.fileName}" target="_blank" class="badge badge-low" style="text-decoration:none">⬇️ Download</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        `}
      `;
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  return { render, renderAlerts, dismissAlert, renderSubmissions };
})();
