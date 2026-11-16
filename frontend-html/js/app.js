// ─── Anti-FOUC: apply theme IMMEDIATELY before anything renders ──────────────
(function() {
  const t = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', t);
})();

// ─── Constants ────────────────────────────────────────────────────────────────
const API = 'http://localhost:5000';

// ─── Auth helpers ─────────────────────────────────────────────────────────────
function getUser() {
  const saved = localStorage.getItem('moodflix_user');
  return saved ? JSON.parse(saved) : null;
}

function saveUser(data) {
  localStorage.setItem('moodflix_user', JSON.stringify(data));
}

function logout() {
  localStorage.removeItem('moodflix_user');
  window.location.href = 'index.html';
}

function requireAuth() {
  const user = getUser();
  if (!user) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

// ─── Theme ────────────────────────────────────────────────────────────────────
function getTheme() {
  return localStorage.getItem('theme') || 'dark';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}

function toggleTheme() {
  const current = getTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = next === 'dark' ? '☀️ Light' : '🌙 Dark';
  // Re-render navbar to update button label
  const activePage = document.querySelector('.navbar-links a.active')?.getAttribute('href') || '';
  renderNavbar(activePage);
}

// ─── API fetch wrapper ────────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ─── Navbar ──────────────────────────────────────────────────────────────────
function renderNavbar(activePage) {
  const user = getUser();
  const links = [
    { href: 'dashboard.html', label: 'Browse' },
    { href: 'mood.html', label: '🎭 Mood' },
    { href: 'groups.html', label: '👥 Groups' },
    { href: 'profile.html', label: 'Profile' },
  ];

  const nav = document.getElementById('navbar');
  if (!nav) return;

  nav.innerHTML = `
    <a href="dashboard.html" class="navbar-logo">MOOD<span>FLIX</span></a>
    <div class="navbar-links">
      ${links.map(l => `
        <a href="${l.href}" class="${l.href === activePage ? 'active' : ''}">${l.label}</a>
      `).join('')}
    </div>
    <div style="display:flex;align-items:center;gap:12px;">
      <button id="theme-toggle" class="btn-outline" onclick="toggleTheme()" style="padding:6px 12px;font-size:12px;">
        ${getTheme() === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>
      <span style="font-size:13px;color:var(--muted);">${user?.username || ''}</span>
      <div class="navbar-avatar">${(user?.username?.[0] || 'U').toUpperCase()}</div>
      <button class="btn-outline" onclick="logout()" style="padding:6px 14px;font-size:12px;">Logout</button>
    </div>
  `;
}

// ─── Genre / Mood helpers ─────────────────────────────────────────────────────
const GENRE_EMOJI = {
  Action: '💥', Comedy: '😂', Drama: '🎭', Thriller: '😱',
  Romance: '💕', Horror: '👻', Documentary: '🎥', 'Sci-Fi': '🚀',
  Animation: '🎨', Crime: '🕵️',
};
function getEmoji(genre) { return GENRE_EMOJI[genre] || '🎬'; }

const GENRE_GRADIENT = {
  Action: 'linear-gradient(135deg,#1a0a0a,#3d0000)',
  Comedy: 'linear-gradient(135deg,#1a1a00,#3d3d00)',
  Drama: 'linear-gradient(135deg,#0a0a1a,#000033)',
  Thriller: 'linear-gradient(135deg,#0a001a,#200033)',
  Romance: 'linear-gradient(135deg,#1a000d,#33001a)',
  Horror: 'linear-gradient(135deg,#0a0a0a,#1a0000)',
  'Sci-Fi': 'linear-gradient(135deg,#001a1a,#003333)',
};
function getGradient(genre) { return GENRE_GRADIENT[genre] || 'linear-gradient(135deg,#0d0d14,#1a1a26)'; }

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(msg, color = '#4ade80') {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.id = 'toast';
  t.className = 'toast';
  t.style.borderColor = color;
  t.style.color = color;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// ─── Content card HTML ────────────────────────────────────────────────────────
function contentCardHTML(item, showActions = true, thumbHeight = '300px') {
  const typeColor = item.content_type === 'Movie' ? '#60a5fa' : '#4ade80';
  const rating = item.avg_rating > 0
    ? `<div class="thumb-badge thumb-badge-rating">★ ${Number(item.avg_rating).toFixed(1)}</div>` : '';

  const actions = showActions ? `
    <div style="display:flex;gap:6px;margin-top:10px;">
      <button class="btn-primary" style="flex:1;padding:6px;font-size:12px;"
        onclick="handleWatch(${item.content_id},${item.duration_mins || 0})">▶ Watch</button>
      <div id="rate-${item.content_id}" style="display:flex;gap:2px;">
        ${[7,8,9].map(s => `
          <button onclick="handleRate(${item.content_id},${s})"
            style="background:var(--surface);border:1px solid var(--border);color:var(--gold);
                   border-radius:4px;padding:4px 6px;font-size:11px;cursor:pointer;">${s}★</button>
        `).join('')}
      </div>
    </div>
  ` : '';

  return `
    <div class="content-card">
      <div class="content-card-thumb" style="height:${thumbHeight}">
        <img src="${item.poster_path || '/posters/default.jpeg'}"
          alt="${item.title}" loading="lazy"
          onerror="this.src='/posters/default.jpeg'">
        <div class="thumb-badge thumb-badge-type" style="color:${typeColor};">${item.content_type}</div>
        ${rating}
      </div>
      <div class="content-card-body">
        <div class="content-card-title">${item.title}</div>
        <div class="content-card-meta">
          <span>${item.genre_name || ''}</span>
          <span style="color:var(--muted);">${item.release_year || ''}</span>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px;">
          ${item.director_name || ''} · ${item.duration_mins || '?'}min
        </div>
        ${actions}
      </div>
    </div>
  `;
}

// Apply theme again (redundant safety net) and enable smooth transitions after first paint
applyTheme(getTheme());
document.addEventListener('DOMContentLoaded', () => {
  // Small delay so the initial render is not caught by the transition
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.add('theme-ready');
    });
  });
});
