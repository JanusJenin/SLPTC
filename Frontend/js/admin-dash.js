/**
 * SLPCT — Admin Dashboard
 */
const AdminDash = (() => {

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
    const { overall, classes, totalClasses } = data;

    container.innerHTML = `
      <div class="page-header">
        <h1>System Overview</h1>
        <p>Administrator dashboard — all classes & students</p>
      </div>

      <!-- Global KPIs -->
      <div class="stats-grid">
        <div class="stat-card accent-purple">
          <span class="stat-icon">👨‍🎓</span>
          <div class="stat-value">${overall.totalStudents}</div>
          <div class="stat-label">Total Students</div>
        </div>
        <div class="stat-card accent-cyan">
          <span class="stat-icon">📚</span>
          <div class="stat-value">${totalClasses}</div>
          <div class="stat-label">Active Classes</div>
        </div>
        <div class="stat-card accent-red">
          <span class="stat-icon">🚨</span>
          <div class="stat-value">${overall.highRisk}</div>
          <div class="stat-label">High Risk Students</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">⚠️</span>
          <div class="stat-value">${overall.mediumRisk}</div>
          <div class="stat-label">Medium Risk</div>
        </div>
        <div class="stat-card accent-green">
          <span class="stat-icon">✅</span>
          <div class="stat-value">${overall.lowRisk}</div>
          <div class="stat-label">Low Risk</div>
        </div>
        <div class="stat-card accent-pink">
          <span class="stat-icon">📊</span>
          <div class="stat-value">${overall.avgQuizScore}</div>
          <div class="stat-label">Avg Quiz Score</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>🎯 Overall Risk Distribution</h3>
          <canvas id="chart-admin-risk"></canvas>
        </div>
        <div class="chart-card">
          <h3>📚 Class Comparison</h3>
          <canvas id="chart-class-compare"></canvas>
        </div>
      </div>

      <!-- Per-Class Cards -->
      <div class="page-header" style="margin-top:8px">
        <h1 style="font-size:1.2rem">Class Breakdown</h1>
      </div>
      <div class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))">
        ${classes.map(c => `
          <div class="card">
            <div class="card-header">
              <h3>${c.name} <span style="color:var(--text-muted);font-weight:400">(${c.id})</span></h3>
            </div>
            <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:12px">Teacher: ${c.teacher}</p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div>
                <div style="font-size:1.5rem;font-weight:800">${c.summary.totalStudents}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase">Students</div>
              </div>
              <div>
                <div style="font-size:1.5rem;font-weight:800;color:var(--risk-high)">${c.summary.highRisk}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase">High Risk</div>
              </div>
              <div>
                <div style="font-size:1.5rem;font-weight:800">${c.summary.avgConsistency}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase">Avg Consistency</div>
              </div>
              <div>
                <div style="font-size:1.5rem;font-weight:800">${c.summary.avgEngagement}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase">Avg Engagement</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Platform Usage Chart -->
      <div class="charts-grid" style="grid-template-columns:1fr;margin-top:28px">
        <div class="chart-card">
          <h3>📈 Engagement & Consistency by Class</h3>
          <canvas id="chart-class-radar"></canvas>
        </div>
      </div>
    `;

    // ─── Charts ─────────────────────────────────────────────────────
    App.createChart('chart-admin-risk', {
      type: 'doughnut',
      data: {
        labels: ['High Risk', 'Medium Risk', 'Low Risk'],
        datasets: [{
          data: [overall.highRisk, overall.mediumRisk, overall.lowRisk],
          backgroundColor: ['rgba(239,68,68,0.7)', 'rgba(245,158,11,0.7)', 'rgba(34,197,94,0.7)'],
          borderColor: ['#ef4444', '#f59e0b', '#22c55e'],
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } } }
      }
    });

    App.createChart('chart-class-compare', {
      type: 'bar',
      data: {
        labels: classes.map(c => c.name),
        datasets: [
          {
            label: 'Avg Quiz Score',
            data: classes.map(c => c.summary.avgQuizScore),
            backgroundColor: 'rgba(167,139,250,0.6)',
            borderColor: '#a78bfa',
            borderWidth: 1.5,
            borderRadius: 6
          },
          {
            label: 'Avg Engagement',
            data: classes.map(c => c.summary.avgEngagement),
            backgroundColor: 'rgba(6,182,212,0.6)',
            borderColor: '#06b6d4',
            borderWidth: 1.5,
            borderRadius: 6
          },
          {
            label: 'Avg Consistency',
            data: classes.map(c => c.summary.avgConsistency),
            backgroundColor: 'rgba(34,197,94,0.6)',
            borderColor: '#22c55e',
            borderWidth: 1.5,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true, max: 100 } },
        plugins: { legend: { labels: { usePointStyle: true } } }
      }
    });

    App.createChart('chart-class-radar', {
      type: 'radar',
      data: {
        labels: ['Quiz Score', 'Engagement', 'Consistency', 'Low Risk %', 'Submission'],
        datasets: classes.map((c, i) => ({
          label: c.name,
          data: [
            c.summary.avgQuizScore,
            c.summary.avgEngagement,
            c.summary.avgConsistency,
            (c.summary.lowRisk / c.summary.totalStudents) * 100,
            c.summary.avgQuizScore * 0.9 // approximate
          ],
          borderColor: ['#a78bfa', '#06b6d4', '#f97316'][i],
          backgroundColor: ['rgba(167,139,250,0.1)', 'rgba(6,182,212,0.1)', 'rgba(249,115,22,0.1)'][i],
          borderWidth: 2,
          pointBackgroundColor: ['#a78bfa', '#06b6d4', '#f97316'][i]
        }))
      },
      options: {
        responsive: true,
        scales: { r: { beginAtZero: true, max: 100, ticks: { stepSize: 20 } } },
        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true } } }
      }
    });
  }

  // ─── Alerts Page (for admin) ─────────────────────────────────────
  async function renderAlerts(container) {
    container.innerHTML = App.loading();

    try {
      const alerts = await App.api('/api/alerts');
      container.innerHTML = `
        <div class="page-header">
          <h1>🔔 System Alerts</h1>
          <p>All at-risk students across all classes</p>
        </div>

        ${alerts.length === 0 ? `
          <div class="empty-state">
            <span class="empty-icon">✅</span>
            <p>No active alerts.</p>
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
                <button class="btn-dismiss" onclick="AdminDash.dismissAlert('${a.id}')">Dismiss</button>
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

  // ─── Teachers Page ────────────────────────────────────────────────
  async function renderTeachers(container) {
    container.innerHTML = App.loading();

    try {
      const [overview, classes] = await Promise.all([
        App.api('/api/dashboard/overview'),
        App.api('/api/classes')
      ]);

      const teachers = classes.map(cls => {
        const classData = overview.classes.find(c => c.id === cls.id);
        return { ...cls, summary: classData ? classData.summary : null };
      });

      container.innerHTML = `
        <div class="page-header">
          <h1>👩‍🏫 Teachers</h1>
          <p>All teachers and their class performance</p>
        </div>

        <!-- Teacher Stats -->
        <div class="stats-grid">
          <div class="stat-card accent-purple">
            <span class="stat-icon">👩‍🏫</span>
            <div class="stat-value">${teachers.length}</div>
            <div class="stat-label">Total Teachers</div>
          </div>
          <div class="stat-card accent-cyan">
            <span class="stat-icon">📚</span>
            <div class="stat-value">${teachers.length}</div>
            <div class="stat-label">Active Classes</div>
          </div>
          <div class="stat-card accent-green">
            <span class="stat-icon">👨‍🎓</span>
            <div class="stat-value">${overview.overall.totalStudents}</div>
            <div class="stat-label">Total Students</div>
          </div>
        </div>

        <!-- Teachers Table -->
        <div class="data-table-wrap">
          <div class="data-table-header" style="display:flex; justify-content:space-between; align-items:center;">
            <h3>👩‍🏫 Faculty Members (${teachers.length})</h3>
            <button class="btn-quiz btn-start" onclick="AdminDash.exportTeachersPDF()">📥 Export PDF</button>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Class</th>
                <th>Students</th>
                <th>High Risk</th>
                <th>Medium Risk</th>
                <th>Low Risk</th>
                <th>Avg Engagement</th>
                <th>Avg Score</th>
              </tr>
            </thead>
            <tbody>
              ${teachers.map(t => `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="sidebar-avatar" style="width:32px;height:32px;font-size:0.7rem">${t.teacher.split(' ').map(n => n[0]).join('')}</div>
                      <strong>${t.teacher}</strong>
                    </div>
                  </td>
                  <td>${t.name} <span style="color:var(--text-muted)">(${t.id})</span></td>
                  <td>${t.summary ? t.summary.totalStudents : '—'}</td>
                  <td><span class="badge badge-high">${t.summary ? t.summary.highRisk : 0}</span></td>
                  <td><span class="badge badge-medium">${t.summary ? t.summary.mediumRisk : 0}</span></td>
                  <td><span class="badge badge-low">${t.summary ? t.summary.lowRisk : 0}</span></td>
                  <td>${t.summary ? t.summary.avgEngagement : '—'}</td>
                  <td>${t.summary ? t.summary.avgQuizScore : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Teacher Performance Chart -->
        <div class="charts-grid" style="margin-top:28px">
          <div class="chart-card">
            <h3>📊 Class Performance by Teacher</h3>
            <canvas id="chart-teacher-perf"></canvas>
          </div>
          <div class="chart-card">
            <h3>🎯 Risk Distribution by Class</h3>
            <canvas id="chart-teacher-risk"></canvas>
          </div>
        </div>
      `;

      // Charts
      App.createChart('chart-teacher-perf', {
        type: 'bar',
        data: {
          labels: teachers.map(t => t.teacher.split(' ').slice(-1)[0]),
          datasets: [
            {
              label: 'Avg Quiz Score',
              data: teachers.map(t => t.summary ? t.summary.avgQuizScore : 0),
              backgroundColor: 'rgba(167,139,250,0.6)',
              borderColor: '#a78bfa',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Avg Engagement',
              data: teachers.map(t => t.summary ? t.summary.avgEngagement : 0),
              backgroundColor: 'rgba(6,182,212,0.6)',
              borderColor: '#06b6d4',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Avg Consistency',
              data: teachers.map(t => t.summary ? t.summary.avgConsistency : 0),
              backgroundColor: 'rgba(34,197,94,0.6)',
              borderColor: '#22c55e',
              borderWidth: 1.5,
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          scales: { y: { beginAtZero: true, max: 100 } },
          plugins: { legend: { labels: { usePointStyle: true } } }
        }
      });

      App.createChart('chart-teacher-risk', {
        type: 'bar',
        data: {
          labels: teachers.map(t => t.name),
          datasets: [
            {
              label: 'High Risk',
              data: teachers.map(t => t.summary ? t.summary.highRisk : 0),
              backgroundColor: 'rgba(239,68,68,0.6)',
              borderColor: '#ef4444',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Medium Risk',
              data: teachers.map(t => t.summary ? t.summary.mediumRisk : 0),
              backgroundColor: 'rgba(245,158,11,0.6)',
              borderColor: '#f59e0b',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Low Risk',
              data: teachers.map(t => t.summary ? t.summary.lowRisk : 0),
              backgroundColor: 'rgba(34,197,94,0.6)',
              borderColor: '#22c55e',
              borderWidth: 1.5,
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
          plugins: { legend: { labels: { usePointStyle: true } } }
        }
      });

    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  async function exportTeachersPDF() {
    try {
      const [overview, classes] = await Promise.all([
        App.api('/api/dashboard/overview'),
        App.api('/api/classes')
      ]);
      const teachers = classes.map(cls => {
        const classData = overview.classes.find(c => c.id === cls.id);
        return { ...cls, summary: classData ? classData.summary : null };
      });

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      
      doc.setFontSize(18);
      doc.text("SLPCT - Faculty Members List", 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

      const tableData = teachers.map(t => [
        t.teacher,
        t.name,
        t.summary ? t.summary.totalStudents : '0',
        t.summary ? t.summary.highRisk : '0',
        t.summary ? t.summary.avgEngagement : '0',
        t.summary ? t.summary.avgQuizScore : '0'
      ]);

      doc.autoTable({
        startY: 36,
        head: [['Teacher', 'Class', 'Students', 'High Risk', 'Avg Engagement', 'Avg Score']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [44, 62, 80] }
      });

      doc.save('SLPCT_Teachers_List.pdf');
    } catch (err) {
      console.error('Failed to export PDF:', err);
    }
  }

  return { render, renderAlerts, renderTeachers, dismissAlert, exportTeachersPDF };
})();
