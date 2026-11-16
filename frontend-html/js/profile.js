const user = requireAuth();
renderNavbar('profile.html');

const page = document.getElementById('profile-page');

if (!user.profileId) {
  page.innerHTML = `
    <div style="text-align:center;padding:80px;color:var(--muted);">
      No profile found. Please register to create a profile.
    </div>
  `;
} else {
  loadProfile();
}

async function loadProfile() {
  try {
    const [profile, history] = await Promise.all([
      apiFetch(`/api/profile/${user.profileId}`),
      apiFetch(`/api/history/${user.profileId}`),
    ]);
    renderProfile(profile, history);
  } catch (err) {
    page.innerHTML = `<div style="text-align:center;color:var(--muted);padding:60px;">Failed to load profile: ${err.message}</div>`;
  }
}

function viewerCategory(mins) {
  if (mins > 300) return { label: 'Heavy Viewer 🔥', color: '#e50914' };
  if (mins > 100) return { label: 'Regular Viewer 📺', color: '#f5c518' };
  return { label: 'Casual Viewer 🌱', color: '#4ade80' };
}

function statCard(icon, label, value, color = 'var(--red)') {
  return `
    <div style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:20px;
         text-align:center;border-top:3px solid ${color};">
      <div style="font-size:28px;margin-bottom:8px;">${icon}</div>
      <div style="font-family:'Bebas Neue',sans-serif;font-size:28px;color:${color};letter-spacing:1px;">${value}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px;font-weight:600;">${label}</div>
    </div>
  `;
}

function renderProfile(profile, history) {
  const cat = viewerCategory(profile?.total_mins || 0);

  const historyHTML = history.length === 0
    ? `<div style="text-align:center;padding:60px;color:var(--muted);background:var(--card);border-radius:12px;border:1px solid var(--border);">
         <div style="font-size:40px;margin-bottom:12px;">📭</div>
         <p>No watch history yet. Start watching to track your progress!</p>
       </div>`
    : `<div style="display:flex;flex-direction:column;gap:10px;">
        ${history.map(item => `
          <div style="display:flex;align-items:center;gap:16px;background:var(--card);
               border:1px solid var(--border);border-radius:10px;padding:14px 18px;transition:border-color 0.2s;">
            <span style="font-size:24px;flex-shrink:0;">${getEmoji(item.genre_name)}</span>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:14px;margin-bottom:2px;">${item.title}</div>
              <div style="font-size:12px;color:var(--muted);">${item.genre_name} · ${item.content_type}</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div style="font-size:12px;font-weight:700;color:${item.completed ? '#4ade80' : 'var(--muted)'};">
                ${item.completed ? '✓ Completed' : item.watch_duration_mins + 'min'}
              </div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px;">
                ${new Date(item.watched_on).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
        `).join('')}
       </div>`;

  const subscriptionHTML = profile?.plan_name ? `
    <div style="margin-top:32px;padding:24px;
         background:linear-gradient(135deg,rgba(245,197,24,0.08),rgba(245,197,24,0.04));
         border:1px solid rgba(245,197,24,0.2);border-radius:12px;">
      <h3 style="font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:1px;color:var(--gold);margin-bottom:12px;">
        📋 SUBSCRIPTION DETAILS
      </h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;">
        ${[['Plan', profile.plan_name], ['Price', `₹${profile.price}`], ['Max Screens', `${profile.max_screens} screens`]]
          .map(([k, v]) => `
            <div>
              <div style="font-size:11px;color:var(--muted);font-weight:700;">${k.toUpperCase()}</div>
              <div style="font-size:16px;font-weight:800;margin-top:4px;color:var(--gold);">${v}</div>
            </div>
          `).join('')}
      </div>
    </div>
  ` : '';

  page.innerHTML = `
    <!-- Profile Header -->
    <div style="display:flex;align-items:center;gap:24px;padding:28px;border-radius:16px;
         border:1px solid var(--border);margin-bottom:32px;
         background:linear-gradient(135deg,var(--card) 0%,rgba(229,9,20,0.05) 100%);">
      <div style="width:72px;height:72px;border-radius:50%;background:var(--red);display:flex;
           align-items:center;justify-content:center;font-size:28px;font-weight:800;flex-shrink:0;color:#fff;">
        ${(user.username?.[0] || 'U').toUpperCase()}
      </div>
      <div style="flex:1;">
        <h1 style="font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:2px;">
          ${profile?.profile_name || user.username}
        </h1>
        <div style="display:flex;gap:12px;margin-top:6px;flex-wrap:wrap;">
          <span class="badge badge-gold">${profile?.plan_name || 'Basic'} Plan</span>
          <span class="badge badge-blue">${profile?.language_pref || 'English'}</span>
          <span class="badge" style="background:rgba(255,255,255,0.08);color:${cat.color};">${cat.label}</span>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;color:var(--muted);">PROFILE ID</div>
        <div style="font-family:'Bebas Neue',sans-serif;font-size:20px;color:var(--muted);">#${user.profileId}</div>
      </div>
    </div>

    <!-- Stats -->
    <div class="section-header" style="margin-bottom:16px;">
      <span class="section-title">YOUR STATS</span>
      <div class="section-line"></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;margin-bottom:40px;">
      ${statCard('📺', 'Total Watches', profile?.total_watched || 0)}
      ${statCard('⏱️', 'Minutes Watched', Number(profile?.total_mins || 0).toLocaleString(), '#3d82f6')}
      ${statCard('✅', 'Completed', profile?.completed_count || 0, '#4ade80')}
      ${statCard('💎', 'Plan', profile?.plan_name || 'Basic', 'var(--gold)')}
    </div>

    <!-- Watch History -->
    <div class="section-header" style="margin-bottom:16px;">
      <span class="section-title">WATCH HISTORY</span>
      <div class="section-line"></div>
      <span style="font-size:13px;color:var(--muted);">${history.length} records</span>
    </div>
    ${historyHTML}
    ${subscriptionHTML}
  `;
}
