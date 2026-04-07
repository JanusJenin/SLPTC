/**
 * SLPCT — Main App (Router & Shared Utilities)
 */
const App = (() => {
  let currentUser = null;
  let chartInstances = {};

  // ─── API Helper ────────────────────────────────────────────────────────
  async function api(url, options = {}) {
    const fullUrl = url.startsWith('http') ? url : `http://localhost:4000${url}`;
    const res = await fetch(fullUrl, {
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return res.json();
  }

  // ─── Chart Helpers ─────────────────────────────────────────────────────
  function destroyChart(id) {
    if (chartInstances[id]) { chartInstances[id].destroy(); delete chartInstances[id]; }
  }
  function destroyAllCharts() { Object.keys(chartInstances).forEach(destroyChart); }

  function createChart(canvasId, config) {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
    Chart.defaults.font.family = 'Inter';
    const chart = new Chart(ctx, config);
    chartInstances[canvasId] = chart;
    return chart;
  }

  // ─── Sidebar ───────────────────────────────────────────────────────────
  function renderSidebar() {
    const sidebar = document.getElementById('sidebar');
    const main = document.getElementById('main-content');

    if (!currentUser) {
      sidebar.classList.add('hidden');
      main.classList.remove('with-sidebar');
      return;
    }

    sidebar.classList.remove('hidden');
    main.classList.add('with-sidebar');

    const initials = currentUser.name.split(' ').map(n => n[0]).join('');
    let navLinks = '';

    if (currentUser.role === 'admin') {
      navLinks = `
        <a data-page="dashboard" class="active"><span class="nav-icon">📊</span> Dashboard</a>
        <a data-page="teachers"><span class="nav-icon">👩‍🏫</span> Teachers</a>
        <a data-page="students"><span class="nav-icon">👨‍🎓</span> Students</a>
        <a data-page="staff-hours"><span class="nav-icon">⏰</span> Staff Hours</a>
        <a data-page="content"><span class="nav-icon">📦</span> Content</a>
        <a data-page="subjects"><span class="nav-icon">📚</span> Subjects</a>
        <a data-page="alerts"><span class="nav-icon">🔔</span> Alerts</a>
        <a data-page="reports"><span class="nav-icon">📄</span> Reports</a>
      `;
    } else if (currentUser.role === 'teacher') {
      navLinks = `
        <a data-page="dashboard" class="active"><span class="nav-icon">📊</span> Dashboard</a>
        <a data-page="students"><span class="nav-icon">👨‍🎓</span> My Students</a>
        <a data-page="send-message"><span class="nav-icon">💬</span> Messages</a>
        <a data-page="submissions"><span class="nav-icon">📋</span> Submissions</a>
        <a data-page="alerts"><span class="nav-icon">🔔</span> Alerts</a>
        <a data-page="reports"><span class="nav-icon">📄</span> Reports</a>
      `;
    } else {
      navLinks = `
        <a data-page="dashboard" class="active"><span class="nav-icon">📊</span> My Dashboard</a>
        <a data-page="quizzes"><span class="nav-icon">📝</span> Quizzes</a>
        <a data-page="materials"><span class="nav-icon">📚</span> Materials</a>
        <a data-page="assignments"><span class="nav-icon">📋</span> Assignments</a>
        <a data-page="reports"><span class="nav-icon">📄</span> My Report</a>
      `;
    }

    sidebar.innerHTML = `
      <div class="sidebar-brand">
        <h1>🎓 SLPCT</h1>
        <p>Learning Pattern Analytics</p>
      </div>
      <div class="sidebar-user">
        <div class="sidebar-avatar">${initials}</div>
        <div class="sidebar-user-info">
          <h3>${currentUser.name}</h3>
          <span>${currentUser.role}</span>
        </div>
      </div>
      <nav class="sidebar-nav">${navLinks}</nav>
      <div class="sidebar-footer">
        <button class="btn-logout" id="btn-logout">🚪 Sign Out</button>
      </div>
    `;

    // Nav click handlers
    sidebar.querySelectorAll('.sidebar-nav a').forEach(link => {
      link.addEventListener('click', () => {
        sidebar.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        navigate(link.dataset.page);
      });
    });

    document.getElementById('btn-logout').addEventListener('click', logout);
  }

  // ─── Navigation ────────────────────────────────────────────────────────
  function navigate(page, data = null) {
    destroyAllCharts();
    const container = document.getElementById('page-container');

    switch (page) {
      case 'login':
        LoginPage.render(container); break;

      case 'dashboard':
        if (currentUser.role === 'admin') AdminDash.render(container);
        else if (currentUser.role === 'teacher') TeacherDash.render(container);
        else StudentDash.render(container);
        break;

      // Student pages
      case 'quizzes':
        if (typeof StudentQuizzes !== 'undefined') StudentQuizzes.render(container); break;
      case 'materials':
        if (typeof StudentMaterials !== 'undefined') StudentMaterials.render(container); break;
      case 'assignments':
        if (typeof StudentAssignments !== 'undefined') StudentAssignments.render(container); break;

      // Teacher pages
      case 'send-message':
        if (typeof TeacherMessages !== 'undefined') TeacherMessages.render(container); break;
      case 'submissions':
        if (typeof TeacherDash !== 'undefined') TeacherDash.renderSubmissions(container); break;

      // Admin pages
      case 'teachers':
        if (typeof AdminDash !== 'undefined') AdminDash.renderTeachers(container); break;
      case 'staff-hours':
        if (typeof AdminStaff !== 'undefined') AdminStaff.render(container); break;
      case 'content':
        if (typeof AdminStaff !== 'undefined') AdminStaff.renderContent(container); break;
      case 'subjects':
        if (typeof AdminStaff !== 'undefined') AdminStaff.renderSubjects(container); break;

      // Shared pages
      case 'students':
        if (typeof ReportsPage !== 'undefined') ReportsPage.renderStudentList(container); break;
      case 'alerts':
        if (currentUser.role === 'teacher') TeacherDash.renderAlerts(container);
        else if (currentUser.role === 'admin') AdminDash.renderAlerts(container);
        break;
      case 'reports':
        if (currentUser.role === 'student') ReportsPage.renderStudentReport(container, currentUser.id);
        else ReportsPage.renderStudentList(container);
        break;
      case 'student-detail':
        if (data) ReportsPage.renderStudentReport(container, data); break;

      default:
        navigate('dashboard');
    }
  }

  // ─── Auth ──────────────────────────────────────────────────────────────
  async function login(username, password) {
    const data = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    currentUser = data.user;
    renderSidebar();
    navigate('dashboard');
  }

  async function register(userData) {
    const data = await api('/api/register', { method: 'POST', body: JSON.stringify(userData) });
    currentUser = data.user;
    renderSidebar();
    navigate('dashboard');
  }

  async function logout() {
    await api('/api/logout', { method: 'POST' });
    currentUser = null;
    renderSidebar();
    navigate('login');
  }

  async function checkSession() {
    try {
      currentUser = await api('/api/me');
      renderSidebar();
      navigate('dashboard');
    } catch {
      navigate('login');
    }
  }

  // ─── Shared UI Helpers ─────────────────────────────────────────────────
  function riskBadge(level) {
    const cls = level === 'High' ? 'badge-high' : level === 'Medium' ? 'badge-medium' : 'badge-low';
    return `<span class="badge ${cls}">${level} Risk</span>`;
  }

  function trendBadge(direction) {
    const cls = direction === 'improving' ? 'badge-improving' : direction === 'declining' ? 'badge-declining' : 'badge-stable';
    const icon = direction === 'improving' ? '↑' : direction === 'declining' ? '↓' : '→';
    return `<span class="badge ${cls}">${icon} ${direction}</span>`;
  }

  function loading() {
    return `<div class="loading"><div class="spinner"></div><p>Analyzing learning patterns...</p></div>`;
  }

  function gaugeHTML(canvasId, value, label) {
    const color = value >= 70 ? '#22c55e' : value >= 45 ? '#f59e0b' : '#ef4444';
    const r = 60;
    const circumference = Math.PI * r;
    const offset = circumference - (value / 100) * circumference;
    return `
      <div class="gauge-container">
        <svg class="gauge-svg" viewBox="0 0 140 90">
          <path class="gauge-bg" d="M 10 80 A 60 60 0 0 1 130 80" />
          <path class="gauge-fill" d="M 10 80 A 60 60 0 0 1 130 80"
                stroke="${color}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" />
          <text class="gauge-label" x="70" y="70">${Math.round(value)}</text>
          <text class="gauge-sublabel" x="70" y="86">${label}</text>
        </svg>
      </div>
    `;
  }

  // ─── Initialize ────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => checkSession());

  return {
    api, login, register, logout, navigate, createChart, destroyAllCharts,
    riskBadge, trendBadge, loading, gaugeHTML,
    get user() { return currentUser; }
  };
})();
