/**
 * SLPCT — Teacher Messages Module
 */
const TeacherMessages = (() => {

  async function render(container) {
    container.innerHTML = App.loading();
    try {
      const [studentsList, sentMessages] = await Promise.all([
        App.api('/api/students'),
        App.api('/api/messages')
      ]);
      renderMessages(container, studentsList, sentMessages);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderMessages(container, studentsList, sentMessages) {
    container.innerHTML = `
      <div class="page-header">
        <h1>💬 Send Messages</h1>
        <p>Send alert messages and notifications to your students</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-purple">
          <span class="stat-icon">💬</span>
          <div class="stat-value">${sentMessages.length}</div>
          <div class="stat-label">Messages Sent</div>
        </div>
        <div class="stat-card accent-cyan">
          <span class="stat-icon">👨‍🎓</span>
          <div class="stat-value">${studentsList.length}</div>
          <div class="stat-label">Students</div>
        </div>
      </div>

      <!-- Compose Message -->
      <div class="card message-compose">
        <div class="card-header"><h3>📤 Compose Message</h3></div>
        <form id="message-form">
          <div class="form-group">
            <label>Select Student</label>
            <select id="msg-student" required>
              <option value="">— Choose a student —</option>
              ${studentsList.map(s => `<option value="${s.id}">${s.name} (${s.className}) ${s.riskLevel === 'High' ? '🔴' : s.riskLevel === 'Medium' ? '🟡' : '🟢'}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Message</label>
            <textarea id="msg-text" rows="4" placeholder="Type your alert message here..." required style="width:100%;padding:12px 16px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:var(--bg-input);color:var(--text-primary);font-family:inherit;font-size:0.9rem;resize:vertical;outline:none"></textarea>
          </div>
          <button type="submit" class="btn-primary" id="btn-send-msg">📨 Send Message</button>
        </form>
        <div class="message-toast" id="msg-toast" style="display:none"></div>
      </div>

      <!-- Sent Messages Log -->
      <div class="card" style="margin-top:24px">
        <div class="card-header"><h3>📋 Sent Messages (${sentMessages.length})</h3></div>
        ${sentMessages.length === 0
          ? '<p style="color:var(--text-muted);padding:16px">No messages sent yet.</p>'
          : `<div class="sent-messages-list">
              ${sentMessages.slice().reverse().map(m => `
                <div class="sent-msg-item">
                  <div class="sent-msg-avatar">${m.toName.split(' ').map(n=>n[0]).join('')}</div>
                  <div class="sent-msg-info">
                    <strong>To: ${m.toName}</strong>
                    <p>${m.text}</p>
                    <span class="sent-msg-time">${new Date(m.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              `).join('')}
            </div>`
        }
      </div>
    `;

    // Send message
    document.getElementById('message-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const studentId = document.getElementById('msg-student').value;
      const text = document.getElementById('msg-text').value.trim();
      if (!studentId || !text) return;

      const btn = document.getElementById('btn-send-msg');
      btn.disabled = true;
      btn.textContent = 'Sending...';

      try {
        await App.api('/api/teacher/message', {
          method: 'POST',
          body: JSON.stringify({ studentId, text })
        });
        // Show toast
        const toast = document.getElementById('msg-toast');
        toast.textContent = '✅ Message sent successfully!';
        toast.style.display = 'block';
        toast.style.background = 'rgba(34,197,94,0.15)';
        toast.style.color = '#4ade80';
        setTimeout(() => { toast.style.display = 'none'; }, 3000);
        // Refresh
        render(container);
      } catch (err) {
        btn.textContent = '❌ Failed';
        setTimeout(() => { btn.textContent = '📨 Send Message'; btn.disabled = false; }, 2000);
      }
    });
  }

  return { render };
})();
