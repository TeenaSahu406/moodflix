const user = requireAuth();
renderNavbar('groups.html');

const GROUP_COLORS = ['#e50914', '#3d82f6', '#8b5cf6', '#10b981', '#f97316', '#ec4899'];
let joiningId = null;

async function loadGroups() {
  try {
    const groups = await apiFetch('/api/groups');
    renderGroups(groups);
  } catch (err) {
    document.getElementById('groups-area').innerHTML =
      `<div style="text-align:center;color:var(--muted);padding:60px;">Failed to load groups: ${err.message}</div>`;
  }
}

function renderGroups(groups) {
  if (groups.length === 0) {
    document.getElementById('groups-area').innerHTML = `
      <div style="text-align:center;padding:80px 0;">
        <div style="font-size:48px;margin-bottom:16px;">👥</div>
        <p style="color:var(--muted);font-size:16px;">No groups yet. Create one and invite friends!</p>
      </div>
    `;
    return;
  }

  document.getElementById('groups-area').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;">
      ${groups.map((g, i) => {
        const color = GROUP_COLORS[i % GROUP_COLORS.length];
        const avatars = Array.from({ length: Math.min(g.member_count, 4) }).map((_, j) => `
          <div style="width:28px;height:28px;border-radius:50%;
               background:${GROUP_COLORS[(i + j) % GROUP_COLORS.length]};
               border:2px solid var(--card);${j > 0 ? 'margin-left:-8px;' : ''}
               display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff;">
            ${String.fromCharCode(65 + j)}
          </div>
        `).join('');
        const extra = g.member_count > 4 ? `
          <div style="width:28px;height:28px;border-radius:50%;background:var(--border);
               border:2px solid var(--card);margin-left:-8px;display:flex;align-items:center;
               justify-content:center;font-size:10px;color:var(--muted);">+${g.member_count - 4}</div>
        ` : '';

        const date = new Date(g.created_on).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

        return `
          <div class="card" style="padding:0;">
            <div style="height:8px;background:${color};border-radius:12px 12px 0 0;"></div>
            <div style="padding:20px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <h3 style="font-size:16px;font-weight:800;margin-bottom:6px;">${g.group_name}</h3>
                <span class="badge badge-blue">${g.member_count} members</span>
              </div>
              <div style="font-size:12px;color:var(--muted);margin-bottom:16px;">
                Created by <strong style="color:var(--text);">@${g.creator_name}</strong> · ${date}
              </div>
              <div style="display:flex;gap:-8px;margin-bottom:16px;">
                ${avatars}${extra}
              </div>
              <button id="join-btn-${g.group_id}" class="btn-outline"
                onclick="joinGroup(${g.group_id})"
                style="width:100%;border-color:${color};color:${color};">
                🍿 Join Group
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

async function joinGroup(groupId) {
  if (joiningId === groupId) return;
  joiningId = groupId;
  const btn = document.getElementById(`join-btn-${groupId}`);
  if (btn) { btn.disabled = true; btn.textContent = 'Joining...'; }

  try {
    await apiFetch('/api/groups/join', {
      method: 'POST',
      body: { groupId, userId: user.userId },
    });
    showToast('Joined group! 🍿');
    await loadGroups();
  } catch {
    showToast('Already a member or error joining', '#f97316');
  } finally {
    joiningId = null;
  }
}

function openModal() {
  document.getElementById('modal-overlay').style.display = 'flex';
  document.getElementById('group-name-input').value = '';
  document.getElementById('modal-error').style.display = 'none';
  setTimeout(() => document.getElementById('group-name-input').focus(), 50);
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
}

async function createGroup(e) {
  e.preventDefault();
  const name = document.getElementById('group-name-input').value.trim();
  if (!name) return;

  const btn = document.getElementById('create-btn');
  const errEl = document.getElementById('modal-error');
  btn.disabled = true;
  btn.textContent = 'Creating...';
  errEl.style.display = 'none';

  try {
    await apiFetch('/api/groups/create', {
      method: 'POST',
      body: { userId: user.userId, groupName: name },
    });
    closeModal();
    showToast('Group created successfully! 🎉');
    await loadGroups();
  } catch (err) {
    errEl.textContent = err.message || 'Failed to create group';
    errEl.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.textContent = '✦ Create Group';
  }
}

loadGroups();
