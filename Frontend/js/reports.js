/**
 * SLPCT — Reports Page (Student List + Detailed Student Report)
 */
const ReportsPage = (() => {

  // ─── Student List View ─────────────────────────────────────────────────
  async function renderStudentList(container) {
    container.innerHTML = App.loading();

    try {
      const students = await App.api('/api/students');
      container.innerHTML = `
        <div class="page-header">
          <h1>📄 Student Reports</h1>
          <p>Click any student to view their detailed analytics report</p>
        </div>

        <!-- Search -->
        <div class="card mb-16" style="padding:16px 20px">
          <input type="text" id="search-students" placeholder="🔍 Search students by name..."
                 style="width:100%;padding:10px 14px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:var(--bg-input);color:var(--text-primary);font-family:inherit;font-size:0.9rem;outline:none">
        </div>

        <div class="data-table-wrap">
          <div class="data-table-header" style="display:flex; justify-content:space-between; align-items:center;">
            <h3>All Students (${students.length})</h3>
            <button class="btn-quiz btn-start" onclick="ReportsPage.exportStudentsPDF()">📥 Export PDF</button>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Class</th>
                <th>Risk</th>
                <th>Consistency</th>
                <th>Engagement</th>
                <th>Avg Score</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody id="students-tbody">
              ${students.map(s => `
                <tr data-id="${s.id}" data-name="${s.name.toLowerCase()}">
                  <td style="color:var(--text-muted);font-family:monospace;font-size:0.8rem">${s.id}</td>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.className}</td>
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
      `;

      // Row click
      document.querySelectorAll('#students-tbody tr').forEach(row => {
        row.addEventListener('click', () => {
          App.navigate('student-detail', row.dataset.id);
        });
      });

      // Search filter
      document.getElementById('search-students').addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('#students-tbody tr').forEach(row => {
          row.style.display = row.dataset.name.includes(q) ? '' : 'none';
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  // ─── Detailed Student Report ───────────────────────────────────────────
  async function renderStudentReport(container, studentId) {
    container.innerHTML = App.loading();

    try {
      const data = await App.api(`/api/students/${studentId}/analysis`);
      renderReport(container, data);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderReport(container, data) {
    const { studentId, studentName, className, classId, risk, consistency, engagement, trend, anomalies, recommendations, weeklyData } = data;

    container.innerHTML = `
      <div class="page-header" style="display:flex;align-items:center;justify-content:space-between">
        <div>
          <h1>📄 ${studentName}</h1>
          <p>${className} (${classId}) · Detailed Learning Report</p>
        </div>
        <div style="display:flex;gap:10px;align-items:center">
          ${App.riskBadge(risk.riskLevel)}
          <button class="btn-quiz btn-start" onclick="ReportsPage.downloadDetailReport('${studentId}')">📄 Download Report (PDF)</button>
          <button class="btn-dismiss" id="btn-back" style="padding:8px 16px">← Back</button>
        </div>
      </div>

      <!-- Summary Stats -->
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
          <div class="stat-value">${engagement.avgTimeMinutes}<span style="font-size:0.9rem;color:var(--text-muted)">m</span></div>
          <div class="stat-label">Avg Time / Week</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">📚</span>
          <div class="stat-value">${engagement.avgResources}</div>
          <div class="stat-label">Avg Resources / Week</div>
        </div>
        <div class="stat-card accent-pink">
          <span class="stat-icon">📄</span>
          <div class="stat-value">${engagement.submissionRate}%</div>
          <div class="stat-label">Submission Rate</div>
        </div>
      </div>

      <!-- Charts -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>📈 Quiz Score Trend</h3>
          <canvas id="rpt-chart-scores"></canvas>
        </div>
        <div class="chart-card">
          <h3>🔑 Login Frequency</h3>
          <canvas id="rpt-chart-logins"></canvas>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card">
          <h3>⏱️ Weekly Time on Platform</h3>
          <canvas id="rpt-chart-time"></canvas>
        </div>
        <div class="chart-card">
          <h3>📚 Resources Accessed</h3>
          <canvas id="rpt-chart-resources"></canvas>
        </div>
      </div>

      <!-- Consistency + Recommendations -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>Consistency Analysis</h3>
            ${App.trendBadge(trend.direction)}
          </div>
          ${App.gaugeHTML('rpt-gauge', consistency.consistencyScore, 'Consistency')}
          <div style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;text-align:center">
            <div>
              <div style="font-size:1.2rem;font-weight:700">${consistency.scoreVariation}%</div>
              <div style="font-size:0.7rem;color:var(--text-muted)">Score Variation</div>
            </div>
            <div>
              <div style="font-size:1.2rem;font-weight:700">${consistency.loginVariation}%</div>
              <div style="font-size:0.7rem;color:var(--text-muted)">Login Variation</div>
            </div>
            <div>
              <div style="font-size:1.2rem;font-weight:700">${consistency.timeVariation}%</div>
              <div style="font-size:0.7rem;color:var(--text-muted)">Time Variation</div>
            </div>
          </div>
          <div style="margin-top:16px;text-align:center">
            <span style="font-size:0.82rem;color:var(--text-muted)">
              Trend slope: <strong style="color:var(--text-primary)">${trend.slope}</strong> ·
              1st half avg: <strong style="color:var(--text-primary)">${trend.firstHalfAvg}</strong> ·
              2nd half avg: <strong style="color:var(--text-primary)">${trend.secondHalfAvg}</strong>
            </span>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>💡 Recommendations</h3></div>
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

      ${anomalies.length > 0 ? `
        <!-- Anomalies -->
        <div class="alerts-panel" style="margin-top:28px">
          <h3>⚡ Detected Anomalies (${anomalies.length})</h3>
          ${anomalies.map(a => `
            <div class="alert-item">
              <div class="alert-dot" style="background:${a.severity === 'high' ? '#ef4444' : '#f59e0b'}"></div>
              <div class="alert-info">
                <strong>Week ${a.week} — ${a.type.replace('_', ' ')}</strong>
                <span>${a.detail}</span>
              </div>
              <span class="badge ${a.severity === 'high' ? 'badge-high' : 'badge-medium'}">${a.severity}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Weekly Data Table -->
      <div class="data-table-wrap" style="margin-top:28px">
        <div class="data-table-header">
          <h3>📊 Weekly Breakdown</h3>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Week</th>
              <th>Quiz Score</th>
              <th>Logins</th>
              <th>Time (min)</th>
              <th>Resources</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            ${weeklyData.map(w => `
              <tr>
                <td>Week ${w.week}</td>
                <td>${w.quizScore.toFixed(1)}</td>
                <td>${w.logins}</td>
                <td>${w.timeOnPlatformMinutes}</td>
                <td>${w.resourcesAccessed}</td>
                <td>${w.assignmentSubmitted ? '✅' : '❌'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    // Back button
    document.getElementById('btn-back').addEventListener('click', () => {
      const user = App.user;
      if (user.role === 'student') App.navigate('dashboard');
      else App.navigate('students');
    });

    // ─── Charts ─────────────────────────────────────────────────────
    const weeks = weeklyData.map(w => `W${w.week}`);

    App.createChart('rpt-chart-scores', {
      type: 'line',
      data: {
        labels: weeks,
        datasets: [
          {
            label: 'Score',
            data: weeklyData.map(w => w.quizScore),
            borderColor: '#a78bfa',
            backgroundColor: 'rgba(167,139,250,0.1)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: '#a78bfa'
          },
          {
            label: 'Moving Avg',
            data: trend.movingAverageScores,
            borderColor: '#67e8f9',
            borderWidth: 2,
            borderDash: [6, 3],
            fill: false,
            tension: 0.4,
            pointRadius: 0
          }
        ]
      },
      options: { responsive: true, scales: { y: { min: 0, max: 100 } }, plugins: { legend: { labels: { usePointStyle: true } } } }
    });

    App.createChart('rpt-chart-logins', {
      type: 'bar',
      data: {
        labels: weeks,
        datasets: [{
          label: 'Logins',
          data: weeklyData.map(w => w.logins),
          backgroundColor: weeklyData.map(w => w.logins >= 4 ? 'rgba(34,197,94,0.6)' : w.logins >= 2 ? 'rgba(245,158,11,0.6)' : 'rgba(239,68,68,0.6)'),
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
    });

    App.createChart('rpt-chart-time', {
      type: 'line',
      data: {
        labels: weeks,
        datasets: [{
          label: 'Time (min)',
          data: weeklyData.map(w => w.timeOnPlatformMinutes),
          borderColor: '#f97316',
          backgroundColor: 'rgba(249,115,22,0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#f97316'
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { labels: { usePointStyle: true } } } }
    });

    App.createChart('rpt-chart-resources', {
      type: 'bar',
      data: {
        labels: weeks,
        datasets: [{
          label: 'Resources',
          data: weeklyData.map(w => w.resourcesAccessed),
          backgroundColor: 'rgba(6,182,212,0.5)',
          borderColor: '#06b6d4',
          borderWidth: 1.5,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
    });
  }

  async function exportStudentsPDF() {
    try {
      const students = await App.api('/api/students');
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      
      doc.setFontSize(18);
      doc.text("SLPCT - Students List", 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

      const tableData = students.map(s => [
        s.id,
        s.name,
        s.className,
        s.riskLevel,
        s.consistencyScore,
        s.engagementScore,
        s.avgQuizScore,
        s.trend
      ]);

      doc.autoTable({
        startY: 36,
        head: [['ID', 'Name', 'Class', 'Risk', 'Consistency', 'Engagement', 'Avg Score', 'Trend']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [44, 62, 80] }
      });

      doc.save('SLPCT_Students_List.pdf');
    } catch (err) {
      console.error('Failed to export students PDF:', err);
    }
  }

  async function downloadDetailReport(studentId) {
    try {
      const data = await App.api(`/api/students/${studentId}/analysis`);
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      let y = 20;

      doc.setFontSize(22);
      doc.text(`Student Report: ${data.studentName}`, 14, y);
      y += 10;
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text(`${data.className} (${data.classId}) | Risk: ${data.risk.riskLevel}`, 14, y);
      y += 15;

      doc.setTextColor(0);
      doc.setFontSize(16);
      doc.text("Performance Overview", 14, y);
      y += 10;
      doc.setFontSize(12);
      
      const statsData = [
        ['Avg Quiz Score', data.engagement.avgQuizScore],
        ['Consistency Score', data.consistency.consistencyScore],
        ['Submission Rate', data.engagement.submissionRate + '%'],
        ['Trend', data.trend.direction]
      ];
      
      doc.autoTable({
        startY: y,
        body: statsData,
        theme: 'grid',
        headStyles: { fillColor: [44, 62, 80] },
      });
      y = doc.lastAutoTable.finalY + 15;

      doc.setFontSize(16);
      doc.text("Recommendations", 14, y);
      y += 10;
      doc.setFontSize(11);
      data.recommendations.forEach(r => {
        doc.text(`- ${r.text}`, 14, y, { maxWidth: 180 });
        y += 8;
      });

      if (data.anomalies.length > 0) {
        y += 5;
        doc.setFontSize(16);
        doc.text("Anomalies Detected", 14, y);
        y += 10;
        doc.setFontSize(11);
        data.anomalies.forEach(a => {
          doc.text(`* Week ${a.week}: ${a.detail} (${a.severity})`, 14, y, { maxWidth: 180 });
          y += 8;
        });
      }

      doc.save(`Report_${data.studentName.replace(/\\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('Failed to download detail report:', err);
    }
  }

  return { renderStudentList, renderStudentReport, exportStudentsPDF, downloadDetailReport };
})();
