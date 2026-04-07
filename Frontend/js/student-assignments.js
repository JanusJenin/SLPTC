/**
 * SLPCT — Student Assignments Module
 */
const StudentAssignments = (() => {

  async function render(container) {
    container.innerHTML = App.loading();
    try {
      const assignments = await App.api('/api/assignments');
      renderAssignments(container, assignments);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div>`;
    }
  }

  function renderAssignments(container, assignments) {
    const submitted = assignments.filter(a => a.status === 'submitted');
    const pending = assignments.filter(a => a.status === 'pending');
    const late = assignments.filter(a => a.status === 'late');
    const totalMarks = submitted.reduce((s, a) => s + (a.grade || 0), 0);
    const maxMarks = submitted.reduce((s, a) => s + a.maxMarks, 0);

    container.innerHTML = `
      <div class="page-header">
        <h1>📋 My Assignments</h1>
        <p>Track and submit your course assignments</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-green">
          <span class="stat-icon">✅</span>
          <div class="stat-value">${submitted.length}</div>
          <div class="stat-label">Submitted</div>
        </div>
        <div class="stat-card accent-orange">
          <span class="stat-icon">⏳</span>
          <div class="stat-value">${pending.length}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-card accent-red">
          <span class="stat-icon">⚠️</span>
          <div class="stat-value">${late.length}</div>
          <div class="stat-label">Late / Missing</div>
        </div>
        <div class="stat-card accent-purple">
          <span class="stat-icon">📊</span>
          <div class="stat-value">${maxMarks > 0 ? Math.round((totalMarks/maxMarks)*100) : 0}%</div>
          <div class="stat-label">Avg Grade</div>
        </div>
      </div>

      <div class="assignments-list">
        ${assignments.map(a => `
          <div class="assignment-card asg-${a.status}">
            <div class="asg-left">
              <div class="asg-icon">${a.status === 'submitted' ? '✅' : a.status === 'pending' ? '⏳' : '⚠️'}</div>
              <div class="asg-info">
                <h3>${a.title}</h3>
                <p>${a.description}</p>
                <div class="asg-meta">
                  <span>📅 Due: ${a.dueDate}</span>
                  <span>📝 Max: ${a.maxMarks} marks</span>
                  ${a.grade !== null ? `<span>⭐ Grade: ${a.grade}/${a.maxMarks}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="asg-right" style="display:flex; flex-direction:column; align-items:flex-end;">
              ${a.status === 'submitted'
                ? `<div style="text-align: right; margin-bottom: 8px;">
                     <span class="badge badge-low">✅ Submitted</span>
                     ${a.submittedAt ? `<div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px;">${a.submittedAt}</div>` : ''}
                   </div>
                   <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
                     <input type="file" id="file-${a.id}" class="file-input" style="max-width: 200px; font-size: 0.8rem;" />
                     <div style="display:flex; gap:8px;">
                       <button class="btn-quiz btn-start btn-submit-asg" data-id="${a.id}" style="padding: 6px 12px; font-size: 0.8rem;">🔄 Resubmit</button>
                       <button class="btn-quiz btn-delete-asg" data-id="${a.id}" style="padding: 6px 12px; font-size: 0.8rem; background:rgba(239, 68, 68, 0.2); color:#f87171; border-color: rgba(239, 68, 68, 0.5);">🗑️ Delete</button>
                     </div>
                   </div>`
                : `<div style="text-align: right; margin-bottom: 8px;">
                     <span class="badge ${a.status === 'pending' ? 'badge-medium' : 'badge-high'}">${a.status === 'pending' ? '⏳ Pending' : '⚠️ Late'}</span>
                   </div>
                   <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
                     <input type="file" id="file-${a.id}" class="file-input" style="max-width: 200px; font-size: 0.8rem;" />
                     <button class="btn-quiz btn-start btn-submit-asg" data-id="${a.id}">📤 Upload</button>
                   </div>`
              }
            </div>
          </div>
        `).join('')}
      </div>
    `;

    // Submit button handlers
    container.querySelectorAll('.btn-submit-asg').forEach(btn => {
      btn.addEventListener('click', () => submitAssignment(container, btn.dataset.id, btn));
    });

    container.querySelectorAll('.btn-delete-asg').forEach(btn => {
      btn.addEventListener('click', () => deleteSubmission(container, btn.dataset.id, btn));
    });
  }

  async function submitAssignment(container, asgId, btn) {
    const fileInput = document.getElementById(`file-${asgId}`);
    if (!fileInput.files || fileInput.files.length === 0) {
      alert("Please select a file to upload first.");
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Uploading...';
    try {
      const formData = new FormData();
      formData.append('file', fileInput.files[0]);

      await App.api(`/api/assignments/${asgId}/upload`, { 
        method: 'POST', 
        headers: {}, // Remove Content-Type so browser sets it with boundary
        body: formData 
      });
      // Refresh list
      render(container);
    } catch (err) {
      btn.textContent = '❌ Failed';
      setTimeout(() => { btn.textContent = '📤 Upload'; btn.disabled = false; }, 2000);
    }
  }

  async function deleteSubmission(container, asgId, btn) {
    if (!confirm('Are you sure you want to delete this submission?')) return;
    btn.disabled = true;
    btn.textContent = 'Deleting...';
    try {
      await App.api(`/api/assignments/${asgId}/submission`, { method: 'DELETE' });
      render(container);
    } catch (err) {
      btn.textContent = '❌ Failed';
      setTimeout(() => { btn.textContent = '🗑️ Delete'; btn.disabled = false; }, 2000);
    }
  }

  return { render };
})();
