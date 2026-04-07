/**
 * SLPCT — Admin Staff Management Module
 */
const AdminStaff = (() => {

  async function render(container) {
    container.innerHTML = App.loading();
    try {
      const teachers = await App.api('/api/admin/teachers');
      renderStaffHours(container, teachers);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderStaffHours(container, teachers) {
    const totalHours = teachers.reduce((s, t) => s + t.totalHours, 0);
    const totalPresent = teachers.reduce((s, t) => s + t.presentDays, 0);
    const totalWorkDays = teachers.reduce((s, t) => s + t.totalWorkDays, 0);

    container.innerHTML = `
      <div class="page-header">
        <h1>⏰ Staff Hours & Attendance</h1>
        <p>Monitor teacher working hours and attendance records</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-purple">
          <span class="stat-icon">👩‍🏫</span>
          <div class="stat-value">${teachers.length}</div>
          <div class="stat-label">Total Teachers</div>
        </div>
        <div class="stat-card accent-cyan">
          <span class="stat-icon">⏰</span>
          <div class="stat-value">${totalHours.toFixed(0)}</div>
          <div class="stat-label">Total Hours (30d)</div>
        </div>
        <div class="stat-card accent-green">
          <span class="stat-icon">✅</span>
          <div class="stat-value">${totalPresent}</div>
          <div class="stat-label">Total Present Days</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">📊</span>
          <div class="stat-value">${totalWorkDays > 0 ? Math.round((totalPresent/totalWorkDays)*100) : 0}%</div>
          <div class="stat-label">Avg Attendance</div>
        </div>
      </div>

      <!-- Teacher Cards -->
      ${teachers.map(t => `
        <div class="card staff-card" style="margin-bottom:20px">
          <div class="staff-card-header">
            <div style="display:flex;align-items:center;gap:12px">
              <div class="sidebar-avatar" style="width:44px;height:44px;font-size:0.85rem">${t.name.split(' ').map(n=>n[0]).join('')}</div>
              <div>
                <h3 style="font-size:1rem;margin-bottom:2px">${t.name}</h3>
                <span style="font-size:0.78rem;color:var(--text-muted)">${t.subject} · ${t.classId}</span>
              </div>
            </div>
            <div class="staff-stats-mini">
              <span><strong>${t.totalHours.toFixed(0)}</strong> hrs</span>
              <span><strong>${t.presentDays}</strong>/${t.totalWorkDays} days</span>
              <span><strong>${Math.round((t.presentDays/t.totalWorkDays)*100)}%</strong> attendance</span>
            </div>
          </div>

          <!-- Attendance Heatmap -->
          <div class="attendance-heatmap">
            ${t.attendance.map(a => `
              <div class="heatmap-cell ${a.present ? 'heatmap-present' : (a.day % 7 >= 6 ? 'heatmap-weekend' : 'heatmap-absent')}"
                   title="Day ${a.day}: ${a.present ? a.loginTime + ' - ' + a.logoutTime + ' (' + a.hours + 'h)' : (a.day % 7 >= 6 ? 'Weekend' : 'Absent')}">
                ${a.day}
              </div>
            `).join('')}
          </div>

          <!-- Content Stats -->
          <div style="display:flex;gap:20px;margin-top:16px;font-size:0.82rem;color:var(--text-secondary)">
            <span>📤 Content Uploaded: <strong>${t.contentUploaded}</strong></span>
            <span>✅ Verified: <strong>${t.contentVerified}</strong></span>
            <span>⏳ Pending Verification: <strong>${t.contentUploaded - t.contentVerified}</strong></span>
          </div>
        </div>
      `).join('')}

      <!-- Hours Chart -->
      <div class="charts-grid" style="margin-top:8px">
        <div class="chart-card">
          <h3>📊 Weekly Hours Comparison</h3>
          <canvas id="chart-staff-hours"></canvas>
        </div>
        <div class="chart-card">
          <h3>📈 Attendance Rate</h3>
          <canvas id="chart-staff-attn"></canvas>
        </div>
      </div>
    `;

    // Charts
    App.createChart('chart-staff-hours', {
      type: 'bar',
      data: {
        labels: teachers.map(t => t.name.split(' ').slice(-1)[0]),
        datasets: [{
          label: 'Total Hours (30 days)',
          data: teachers.map(t => t.totalHours),
          backgroundColor: ['rgba(167,139,250,0.6)', 'rgba(6,182,212,0.6)', 'rgba(249,115,22,0.6)'],
          borderColor: ['#a78bfa', '#06b6d4', '#f97316'],
          borderWidth: 1.5, borderRadius: 6
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
    });

    App.createChart('chart-staff-attn', {
      type: 'doughnut',
      data: {
        labels: teachers.map(t => t.name.split(' ').slice(-1)[0]),
        datasets: [{
          data: teachers.map(t => Math.round((t.presentDays / t.totalWorkDays) * 100)),
          backgroundColor: ['rgba(167,139,250,0.7)', 'rgba(6,182,212,0.7)', 'rgba(249,115,22,0.7)'],
          borderColor: ['#a78bfa', '#06b6d4', '#f97316'],
          borderWidth: 2, hoverOffset: 8
        }]
      },
      options: { responsive: true, cutout: '55%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true } } } }
    });
  }

  // ─── Content Management Page ─────────────────────────────────────────
  async function renderContent(container) {
    container.innerHTML = App.loading();
    try {
      const data = await App.api('/api/admin/content');
      container.innerHTML = `
        <div class="page-header">
          <h1>📦 Content Management</h1>
          <p>Monitor and verify content uploaded by teachers</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card accent-purple">
            <span class="stat-icon">📦</span>
            <div class="stat-value">${data.reduce((s,t) => s + t.totalUploaded, 0)}</div>
            <div class="stat-label">Total Content</div>
          </div>
          <div class="stat-card accent-green">
            <span class="stat-icon">✅</span>
            <div class="stat-value">${data.reduce((s,t) => s + t.totalVerified, 0)}</div>
            <div class="stat-label">Verified</div>
          </div>
          <div class="stat-card accent-orange">
            <span class="stat-icon">⏳</span>
            <div class="stat-value">${data.reduce((s,t) => s + (t.totalUploaded - t.totalVerified), 0)}</div>
            <div class="stat-label">Pending Review</div>
          </div>
        </div>

        ${data.map(t => `
          <div class="data-table-wrap" style="margin-bottom:20px">
            <div class="data-table-header">
              <h3>👩‍🏫 ${t.teacherName} — ${t.subject}</h3>
              <span style="font-size:0.78rem;color:var(--text-muted)">${t.totalVerified}/${t.totalUploaded} verified</span>
            </div>
            <table class="data-table">
              <thead>
                <tr><th>Title</th><th>Type</th><th>Duration</th><th>Views</th><th>Uploaded</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${t.materials.map(m => `
                  <tr>
                    <td><strong>${m.title}</strong></td>
                    <td>${m.type}</td>
                    <td>${m.duration}</td>
                    <td>${m.views}</td>
                    <td>${m.uploadedAt}</td>
                    <td>${m.verified ? '<span class="badge badge-low">✅ Verified</span>' : '<span class="badge badge-medium">⏳ Pending</span>'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `).join('')}
      `;
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  // ─── Subjects Page ───────────────────────────────────────────────────
  async function renderSubjects(container) {
    container.innerHTML = App.loading();
    try {
      const [subjects, passData] = await Promise.all([
        App.api('/api/admin/subjects'),
        App.api('/api/admin/pass-percentage')
      ]);

      container.innerHTML = `
        <div class="page-header">
          <h1>📚 Subject Management</h1>
          <p>Teacher-subject assignments and pass percentage analytics</p>
        </div>

        <!-- Subject Table -->
        <div class="data-table-wrap" style="margin-bottom:28px">
          <div class="data-table-header"><h3>📋 Subject Assignments</h3></div>
          <table class="data-table">
            <thead>
              <tr><th>Teacher</th><th>Subject</th><th>Class</th><th>Students</th></tr>
            </thead>
            <tbody>
              ${subjects.map(s => `
                <tr>
                  <td><strong>${s.teacherName}</strong></td>
                  <td>${s.subject}</td>
                  <td>${s.classId}</td>
                  <td>${s.studentCount}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Pass Percentage -->
        <div class="page-header"><h1 style="font-size:1.2rem">📊 Pass Percentage by Teacher</h1></div>
        <div class="stats-grid">
          ${passData.map(p => `
            <div class="stat-card ${p.passPercentage >= 70 ? 'accent-green' : p.passPercentage >= 50 ? 'accent-orange' : 'accent-red'}">
              <span class="stat-icon">📊</span>
              <div class="stat-value">${p.passPercentage}%</div>
              <div class="stat-label">${p.teacherName.split(' ').slice(-1)[0]} — ${p.subject}</div>
              <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px">${p.passedStudents}/${p.totalStudents} passed</div>
            </div>
          `).join('')}
        </div>

        <div class="charts-grid" style="margin-top:20px">
          <div class="chart-card">
            <h3>📊 Pass Percentage Comparison</h3>
            <canvas id="chart-pass-pct"></canvas>
          </div>
        </div>
      `;

      App.createChart('chart-pass-pct', {
        type: 'bar',
        data: {
          labels: passData.map(p => p.teacherName.split(' ').slice(-1)[0]),
          datasets: [{
            label: 'Pass %',
            data: passData.map(p => p.passPercentage),
            backgroundColor: passData.map(p =>
              p.passPercentage >= 70 ? 'rgba(34,197,94,0.6)' :
              p.passPercentage >= 50 ? 'rgba(245,158,11,0.6)' : 'rgba(239,68,68,0.6)'
            ),
            borderColor: passData.map(p =>
              p.passPercentage >= 70 ? '#22c55e' :
              p.passPercentage >= 50 ? '#f59e0b' : '#ef4444'
            ),
            borderWidth: 1.5, borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          scales: { y: { beginAtZero: true, max: 100 } },
          plugins: { legend: { display: false } }
        }
      });
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  return { render, renderContent, renderSubjects };
})();
