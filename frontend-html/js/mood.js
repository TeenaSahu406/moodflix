const user = requireAuth();
renderNavbar('mood.html');

const MOOD_COLORS = {
  Excited:   { bg: 'rgba(229,9,20,0.15)',    border: '#e50914', text: '#ff4444' },
  Happy:     { bg: 'rgba(245,197,24,0.15)',   border: '#f5c518', text: '#f5c518' },
  Calm:      { bg: 'rgba(60,130,246,0.15)',   border: '#3d82f6', text: '#60a5fa' },
  Sad:       { bg: 'rgba(139,92,246,0.15)',   border: '#8b5cf6', text: '#a78bfa' },
  Nostalgic: { bg: 'rgba(249,115,22,0.15)',   border: '#f97316', text: '#fb923c' },
  default:   { bg: 'rgba(255,255,255,0.08)',  border: 'var(--border)', text: 'var(--text)' },
};
const MOOD_EMOJI = { Excited: '⚡', Happy: '😊', Calm: '🌊', Sad: '🌧️', Nostalgic: '🌅', default: '🎭' };

function getMoodColor(mood) { return MOOD_COLORS[mood] || MOOD_COLORS.default; }
function getMoodEmoji(mood) { return MOOD_EMOJI[mood] || MOOD_EMOJI.default; }

let questions = [];
let step = 0;
let answers = [];

async function init() {
  try {
    questions = await apiFetch('/api/mood/questions');
    document.getElementById('quiz-subtitle').textContent =
      `Answer ${questions.length} quick questions. We'll find your perfect watch.`;
    renderQuestion();
  } catch (err) {
    document.getElementById('question-card').innerHTML =
      `<div style="text-align:center;color:var(--muted);padding:40px;">Failed to load questions: ${err.message}</div>`;
  }
}

function renderQuestion() {
  const progress = questions.length > 0 ? (step / questions.length) * 100 : 0;
  document.getElementById('progress-bar').style.width = progress + '%';

  const q = questions[step];
  if (!q) return;

  const letterEmoji = { A: '🅐', B: '🅑', C: '🅒', D: '🅓' };

  document.getElementById('question-card').innerHTML = `
    <div style="background:var(--card);border:1px solid var(--border);border-radius:16px;padding:36px;margin-bottom:24px;">
      <div style="font-size:12px;color:var(--muted);margin-bottom:12px;font-weight:700;">
        QUESTION ${step + 1} of ${questions.length}
      </div>
      <h2 style="font-size:20px;font-weight:800;margin-bottom:28px;line-height:1.4;">${q.question_text}</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        ${(q.options || []).map(opt => `
          <button class="mood-option" onclick="chooseMood('${opt.mood}')">
            <span style="font-size:18px;display:block;margin-bottom:8px;">${letterEmoji[opt.letter] || opt.letter}</span>
            <span style="font-size:14px;font-weight:600;">${opt.text}</span>
            <span style="display:block;font-size:11px;color:var(--muted);margin-top:4px;">→ ${opt.mood}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function chooseMood(moodName) {
  const newAnswers = [...answers, moodName];
  answers = newAnswers;

  if (step < questions.length - 1) {
    step++;
    renderQuestion();
  } else {
    // Detect dominant mood
    const counts = {};
    newAnswers.forEach(a => { counts[a] = (counts[a] || 0) + 1; });
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    fetchRecommendations(dominant);
  }
}

async function fetchRecommendations(moodName) {
  document.getElementById('quiz-section').style.display = 'none';
  const resultsEl = document.getElementById('results-section');
  resultsEl.style.display = 'block';

  resultsEl.innerHTML = `
    <div style="font-size:48px;margin-bottom:16px;">🎬</div>
    <h2 style="font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:2px;">FINDING YOUR PERFECT WATCH...</h2>
    <div class="loader" style="height:60px;"><div class="spin"></div></div>
  `;

  try {
    const data = await apiFetch('/api/mood/recommend', {
      method: 'POST',
      body: { profileId: user.profileId, moodName },
    });

    const recs = data.content || [];
    const mc = getMoodColor(moodName);

    let recsHTML = '';
    if (recs.length > 0) {
      recsHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px;text-align:left;margin-bottom:32px;">
          ${recs.map(item => contentCardHTML(item, false, '220px')).join('')}
        </div>
      `;
    }

    resultsEl.innerHTML = `
      <div style="display:inline-flex;align-items:center;gap:10px;padding:12px 24px;border-radius:40px;margin-bottom:16px;
           background:${mc.bg};border:1px solid ${mc.border};">
        <span style="font-size:28px;">${getMoodEmoji(moodName)}</span>
        <span style="font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:${mc.text};">
          YOU'RE FEELING ${moodName.toUpperCase()}
        </span>
      </div>
      <h2 style="font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:2px;margin-bottom:8px;">
        HERE'S WHAT WE RECOMMEND
      </h2>
      <p style="color:var(--muted);font-size:14px;margin-bottom:32px;">
        ${recs.length > 0
          ? `Found ${recs.length} titles that match your vibe`
          : 'No content found for this mood. Try browsing all content!'}
      </p>
      ${recsHTML}
      <div style="display:flex;gap:12px;justify-content:center;">
        <button class="btn-outline" onclick="resetQuiz()">↩ Try Again</button>
        <a href="dashboard.html" class="btn-primary" style="text-decoration:none;display:inline-flex;align-items:center;">
          Browse All Content →
        </a>
      </div>
    `;
  } catch (err) {
    resultsEl.innerHTML = `
      <div style="color:var(--muted);padding:40px;">
        <p>Failed to get recommendations: ${err.message}</p>
        <button class="btn-outline" onclick="resetQuiz()" style="margin-top:16px;">↩ Try Again</button>
      </div>
    `;
  }
}

function resetQuiz() {
  step = 0;
  answers = [];
  document.getElementById('quiz-section').style.display = 'block';
  document.getElementById('results-section').style.display = 'none';
  renderQuestion();
}

init();
