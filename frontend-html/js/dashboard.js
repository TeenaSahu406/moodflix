const user = requireAuth();
let allContent = [];
let allGenres = [];
let selectedGenre = 'All';

// Set username in hero
document.getElementById('hero-username').textContent = (user?.username || '').toUpperCase();

renderNavbar('dashboard.html');

async function init() {
  try {
    const [content, genres, recs] = await Promise.all([
      apiFetch('/api/content'),
      apiFetch('/api/genres'),
      user.profileId ? apiFetch(`/api/recommendations/${user.profileId}`) : Promise.resolve([]),
    ]);

    allContent = content;
    allGenres = genres;

    // Render genre chips
    renderGenreChips(['All', ...genres.map(g => g.genre_name)]);

    // Render recs
    if (recs.length > 0) {
      document.getElementById('recs-section').style.display = 'block';
      document.getElementById('recs-grid').innerHTML = recs.slice(0, 4).map(item => contentCardHTML(item)).join('');
    }

    renderContent();
  } catch (err) {
    document.getElementById('content-area').innerHTML =
      `<div style="text-align:center;color:var(--muted);padding:60px;">Failed to load content: ${err.message}</div>`;
  }
}

function renderGenreChips(genres) {
  const container = document.getElementById('genre-chips');
  container.innerHTML = genres.map(g => `
    <button class="genre-chip ${g === selectedGenre ? 'active' : ''}"
      onclick="selectGenre('${g}')">${g}</button>
  `).join('');
}

function selectGenre(genre) {
  selectedGenre = genre;
  renderGenreChips(['All', ...allGenres.map(g => g.genre_name)]);
  renderContent();
}

function filterContent() {
  renderContent();
}

function renderContent() {
  const search = document.getElementById('search-input').value.toLowerCase();
  const filtered = allContent.filter(c => {
    const matchGenre = selectedGenre === 'All' || c.genre_name === selectedGenre;
    const matchSearch = c.title.toLowerCase().includes(search) ||
      (c.director_name || '').toLowerCase().includes(search);
    return matchGenre && matchSearch;
  });

  document.getElementById('count-label').textContent = `${filtered.length} titles`;

  if (filtered.length === 0) {
    document.getElementById('content-area').innerHTML =
      `<div style="text-align:center;color:var(--muted);padding:60px;">No content found. Try a different filter.</div>`;
    return;
  }

  document.getElementById('content-area').innerHTML =
    `<div class="content-grid">${filtered.map(item => contentCardHTML(item)).join('')}</div>`;
}

async function handleWatch(contentId, durationMins) {
  if (!user.profileId) return;
  try {
    await apiFetch('/api/watch', {
      method: 'POST',
      body: { profileId: user.profileId, contentId, duration: Math.floor(durationMins * 0.6) || 30 },
    });
    showToast('Added to watch history! 🎬');
  } catch { }
}

async function handleRate(contentId, score) {
  if (!user.profileId) return;
  try {
    await apiFetch('/api/rate', {
      method: 'POST',
      body: { profileId: user.profileId, contentId, score, review: '' },
    });
    const rateEl = document.getElementById(`rate-${contentId}`);
    if (rateEl) rateEl.innerHTML = `<span style="font-size:11px;color:#4ade80;display:flex;align-items:center;padding:0 6px;">✓ Rated</span>`;
    showToast('Rating saved! ⭐');
  } catch { }
}

init();
