/**
 * SLPCT — Login / Sign Up Page
 * Redesigned with role selector, login/signup tabs, and full registration form
 */
const LoginPage = (() => {

  let currentTab = 'login';
  let selectedRole = 'student';

  const SCHOOLS = [
    'Sunshine Academy',
    'Green Valley School',
    'St. Mary\'s International',
    'Delhi Public School',
    'Kendriya Vidyalaya',
    'Modern High School'
  ];

  const CLASSES = [
    'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
    'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
    'Class 11', 'Class 12'
  ];

  function render(container) {
    currentTab = 'login';
    selectedRole = 'student';

    container.innerHTML = `
      <div class="login-wrapper">
        <div class="login-card">

          <!-- Brand Header -->
          <div class="login-brand-bar">
            <div class="login-brand-left">
              <span class="login-brand-icon">🎓</span>
              <span class="login-brand-name">SLPCT</span>
            </div>
            <div class="login-brand-links">
              <a href="#" class="brand-link">🏠 Home</a>
              <a href="#" class="brand-link">ℹ️ About</a>
            </div>
          </div>

          <!-- Logo -->
          <div class="login-logo">
            <span class="logo-icon">🎓</span>
            <h1>SLPCT</h1>
            <p>Empowering Student Learning</p>
          </div>

          <!-- Tabs -->
          <div class="login-tabs" id="login-tabs">
            <button class="login-tab active" data-tab="login">Login</button>
            <button class="login-tab" data-tab="signup">Sign Up</button>
          </div>

          <p class="login-subtitle" id="login-subtitle">Sign in to access your dashboard and analytics</p>

          <!-- Role Selector -->
          <div class="role-selector" id="role-selector">
            <div class="role-option active" data-role="student">
              <span class="role-icon">🎒</span>
              <span class="role-label">Student</span>
            </div>
            <div class="role-option" data-role="teacher">
              <span class="role-icon">📋</span>
              <span class="role-label">Teacher</span>
            </div>
            <div class="role-option" data-role="admin">
              <span class="role-icon">⚙️</span>
              <span class="role-label">Admin</span>
            </div>
          </div>

          <div class="login-error" id="login-error"></div>

          <!-- Login Form -->
          <form id="login-form">
            <div id="form-fields"></div>
            <button type="submit" class="btn-primary" id="btn-submit">Sign In</button>
          </form>

          <!-- Footer -->
          <div class="login-footer">
            <p>
              <strong>Demo Accounts</strong><br>
              Admin: <code>admin / admin123</code><br>
              Teacher: <code>teacher1 / teach123</code><br>
              Student: <code>student1 / stu123</code>
            </p>
          </div>
        </div>
      </div>
    `;

    renderFormFields();
    bindEvents();
  }

  function renderFormFields() {
    const fieldsContainer = document.getElementById('form-fields');
    const subtitleEl = document.getElementById('login-subtitle');
    const btnEl = document.getElementById('btn-submit');

    if (currentTab === 'login') {
      subtitleEl.textContent = 'Sign in to access your dashboard and analytics';
      btnEl.textContent = 'Sign In';
      fieldsContainer.innerHTML = `
        <div class="form-group">
          <div class="input-with-icon">
            <span class="input-icon">👤</span>
            <input type="text" id="username" placeholder="Your username" autocomplete="username" required>
          </div>
        </div>
        <div class="form-group">
          <div class="input-with-icon">
            <span class="input-icon">🔒</span>
            <input type="password" id="password" placeholder="Enter your password" autocomplete="current-password" required>
          </div>
        </div>
      `;
    } else {
      subtitleEl.textContent = 'Sign up to get started and manage your projects, tasks, and productivity';
      btnEl.textContent = 'Create Account';
      fieldsContainer.innerHTML = `
        <div class="form-group">
          <div class="input-with-icon">
            <span class="input-icon">👤</span>
            <input type="text" id="fullname" placeholder="Your name" required>
          </div>
        </div>
        <div class="form-group">
          <div class="input-with-icon">
            <span class="input-icon">✉️</span>
            <input type="email" id="email" placeholder="Enter your email" required>
          </div>
        </div>
        <div class="form-group">
          <div class="input-with-icon">
            <span class="input-icon">🔒</span>
            <input type="password" id="password" placeholder="Enter your password" required>
          </div>
        </div>
        <div class="form-group">
          <div class="input-with-icon">
            <span class="input-icon">🔐</span>
            <input type="password" id="confirm-password" placeholder="Confirm password" required>
          </div>
        </div>
        ${selectedRole !== 'admin' ? `
          <div class="form-group">
            <div class="input-with-icon">
              <span class="input-icon">🏫</span>
              <select id="school" required>
                ${SCHOOLS.map(s => `<option value="${s}">${s}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <div class="input-with-icon">
              <span class="input-icon">📚</span>
              <select id="class-select" required>
                ${CLASSES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
          </div>
        ` : ''}
      `;
    }
  }

  function bindEvents() {
    // Tab switching
    document.querySelectorAll('.login-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentTab = tab.dataset.tab;
        document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('login-error').style.display = 'none';
        renderFormFields();
      });
    });

    // Role selection
    document.querySelectorAll('.role-option').forEach(opt => {
      opt.addEventListener('click', () => {
        selectedRole = opt.dataset.role;
        document.querySelectorAll('.role-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        if (currentTab === 'signup') renderFormFields();
      });
    });

    // Form submit
    document.getElementById('login-form').addEventListener('submit', handleSubmit);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errorEl = document.getElementById('login-error');
    const btn = document.getElementById('btn-submit');

    errorEl.style.display = 'none';

    if (currentTab === 'signup') {
      const fullname = document.getElementById('fullname').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirm-password').value;
      
      let school = '', classSelect = 'Class 1';
      if(selectedRole !== 'admin') {
         school = document.getElementById('school').value;
         classSelect = document.getElementById('class-select').value;
      }
      
      if (password !== confirmPassword) {
        errorEl.textContent = 'Passwords do not match';
        errorEl.style.display = 'block';
        return;
      }

      btn.textContent = 'Creating account...';
      btn.disabled = true;
      try {
        await App.register({ fullname, email, password, role: selectedRole, school, classSelect });
      } catch (err) {
        errorEl.textContent = err.message || 'Registration failed';
        errorEl.style.display = 'block';
        btn.textContent = 'Create Account';
        btn.disabled = false;
      }
      return;
    }

    // Login flow
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    btn.textContent = 'Signing in...';
    btn.disabled = true;

    try {
      await App.login(username, password);
    } catch (err) {
      errorEl.textContent = err.message || 'Invalid credentials';
      errorEl.style.display = 'block';
      btn.textContent = 'Sign In';
      btn.disabled = false;
    }
  }

  return { render };
})();
