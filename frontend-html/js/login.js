// Redirect if already logged in
(function() {
  const user = getUser();
  if (user) window.location.href = 'dashboard.html';
})();

let currentTab = 'login';

function switchTab(tab) {
  currentTab = tab;
  const isLogin = tab === 'login';

  document.getElementById('tab-login').style.background = isLogin ? 'var(--red)' : 'transparent';
  document.getElementById('tab-login').style.color = isLogin ? '#fff' : 'var(--muted)';
  document.getElementById('tab-register').style.background = isLogin ? 'transparent' : 'var(--red)';
  document.getElementById('tab-register').style.color = isLogin ? 'var(--muted)' : '#fff';

  document.getElementById('username-field').style.display = isLogin ? 'none' : 'block';
  document.getElementById('form-title').textContent = isLogin ? 'WELCOME BACK' : 'JOIN MOODFLIX';
  document.getElementById('form-subtitle').textContent = isLogin
    ? 'Sign in to continue streaming' : 'Create your account to get started';
  document.getElementById('submit-btn').textContent = isLogin ? '▶  Sign In' : '✦  Create Account';

  // Clear error
  const errEl = document.getElementById('error-msg');
  errEl.style.display = 'none';
  errEl.textContent = '';
}

async function submitForm(e) {
  e.preventDefault();
  const errEl = document.getElementById('error-msg');
  const btn = document.getElementById('submit-btn');
  errEl.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Please wait...';

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const username = document.getElementById('username').value;

  try {
    if (currentTab === 'login') {
      const data = await apiFetch('/api/login', {
        method: 'POST',
        body: { email, password },
      });
      const profile = data.profiles?.[0];
      saveUser({
        userId: data.userId,
        username: data.username,
        profileId: profile?.profile_id,
        profiles: data.profiles,
      });
    } else {
      const data = await apiFetch('/api/register', {
        method: 'POST',
        body: { username, email, password },
      });
      saveUser({
        userId: data.userId,
        username: data.username,
        profileId: data.profileId,
        profiles: [],
      });
    }
    window.location.href = 'dashboard.html';
  } catch (err) {
    errEl.textContent = err.message || 'Something went wrong';
    errEl.style.display = 'block';
    btn.disabled = false;
    btn.textContent = currentTab === 'login' ? '▶  Sign In' : '✦  Create Account';
  }
}
