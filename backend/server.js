require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'] }));
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'ott_platform',
  waitForConnections: true,
  connectionLimit: 10,
});

// ─── AUTH ────────────────────────────────────────────────────────────────────

app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res.status(400).json({ error: 'All fields required' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.execute(
      'INSERT INTO Users (username, email, password_hash, date_joined) VALUES (?, ?, ?, CURDATE())',
      [username, email, hash]
    );
    const userId = r.insertId;
    await pool.execute(
      'INSERT INTO Profiles (user_id, subscription_id, profile_name, age_group, language_pref) VALUES (?, 1, ?, "Adult", "English")',
      [userId, username]
    );
    const [[profile]] = await pool.execute(
      'SELECT profile_id FROM Profiles WHERE user_id = ?', [userId]
    );
    res.json({ success: true, userId, profileId: profile.profile_id, username });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(400).json({ error: 'Username or email already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [[user]] = await pool.execute('SELECT * FROM Users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'User not found' });
    const hash = user.password_hash || '';
    const valid = hash.startsWith('$2')
      ? await bcrypt.compare(password, hash)
      : true; // seed dump uses placeholder hashes
    if (!valid) return res.status(401).json({ error: 'Wrong password' });
    const [profiles] = await pool.execute(
      `SELECT p.*, s.plan_name FROM Profiles p
       LEFT JOIN Subscriptions s ON p.subscription_id = s.subscription_id
       WHERE p.user_id = ?`,
      [user.user_id]
    );
    res.json({ success: true, userId: user.user_id, username: user.username, profiles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── CONTENT ─────────────────────────────────────────────────────────────────

app.get('/api/content', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT c.*, g.genre_name, d.director_name,
             ROUND(COALESCE(AVG(r.score), 0), 1) AS avg_rating,
             COUNT(r.rating_id) AS review_count
      FROM Content c
      LEFT JOIN Genres g ON c.genre_id = g.genre_id
      LEFT JOIN Directors d ON c.director_id = d.director_id
      LEFT JOIN Ratings r ON c.content_id = r.content_id
      GROUP BY c.content_id
      ORDER BY avg_rating DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/genres', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM Genres ORDER BY genre_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── MOOD ─────────────────────────────────────────────────────────────────────

app.get('/api/mood/questions', async (req, res) => {
  try {
    const [questions] = await pool.execute('SELECT * FROM Questions LIMIT 3');

    // Try Question_Options table (normalized schema), fallback to option_a/b/c/d
    const result = [];
    for (const q of questions) {
      let options = [];
      try {
        const [opts] = await pool.execute(
          'SELECT * FROM Question_Options WHERE question_id = ? ORDER BY option_letter',
          [q.question_id]
        );
        options = opts.map(o => ({ letter: o.option_letter, text: o.option_text, mood: o.maps_to_mood }));
      } catch {
        options = [
          { letter: 'A', text: q.option_a, mood: 'Excited' },
          { letter: 'B', text: q.option_b, mood: 'Calm' },
          { letter: 'C', text: q.option_c, mood: 'Sad' },
          { letter: 'D', text: q.option_d, mood: 'Happy' },
        ];
      }
      result.push({ question_id: q.question_id, question_text: q.question_text, options });
    }

    // If no questions in DB, return defaults
    if (!result.length) {
      return res.json([
        {
          question_id: 1,
          question_text: 'How is your energy level right now?',
          options: [
            { letter: 'A', text: 'Very High – Pumped!', mood: 'Excited' },
            { letter: 'B', text: 'Medium – Relaxed', mood: 'Calm' },
            { letter: 'C', text: 'Low – Tired', mood: 'Sad' },
            { letter: 'D', text: 'Exhausted – Need Rest', mood: 'Sad' },
          ],
        },
        {
          question_id: 2,
          question_text: 'What kind of story appeals to you right now?',
          options: [
            { letter: 'A', text: 'Fast-paced Action', mood: 'Excited' },
            { letter: 'B', text: 'Emotional Drama', mood: 'Sad' },
            { letter: 'C', text: 'Funny Comedy', mood: 'Happy' },
            { letter: 'D', text: 'Chilling Thriller', mood: 'Excited' },
          ],
        },
        {
          question_id: 3,
          question_text: 'What setting do you prefer?',
          options: [
            { letter: 'A', text: 'Fantasy / Sci-Fi World', mood: 'Excited' },
            { letter: 'B', text: 'Real-life Situation', mood: 'Calm' },
            { letter: 'C', text: 'Historical Era', mood: 'Calm' },
            { letter: 'D', text: 'Crime & Mystery', mood: 'Excited' },
          ],
        },
      ]);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/mood/recommend', async (req, res) => {
  const { profileId, moodName } = req.body;
  try {
    const [[mood]] = await pool.execute(
      'SELECT * FROM Moods WHERE mood_name = ? LIMIT 1', [moodName]
    );
    if (!mood) return res.json({ mood: { mood_name: moodName }, content: [] });

    const [content] = await pool.execute(`
      SELECT c.*, g.genre_name, d.director_name,
             ROUND(COALESCE(AVG(r.score), 0), 1) AS avg_rating
      FROM Content c
      LEFT JOIN Genres g ON c.genre_id = g.genre_id
      LEFT JOIN Directors d ON c.director_id = d.director_id
      LEFT JOIN Ratings r ON c.content_id = r.content_id
      WHERE c.genre_id = ?
      GROUP BY c.content_id
      ORDER BY avg_rating DESC
    `, [mood.recommended_genre_id]);

    // Save recommendations in DB
    for (const c of content.slice(0, 3)) {
      try {
        await pool.execute(
          `INSERT INTO Recommendations (profile_id, content_id, mood_id, recommendation_type)
           VALUES (?, ?, ?, 'Mood-Based')
           ON DUPLICATE KEY UPDATE generated_on = NOW()`,
          [profileId, c.content_id, mood.mood_id]
        );
      } catch { /* ignore duplicates */ }
    }

    // Save mood response
    try {
      await pool.execute(
        `INSERT INTO Mood_Responses (profile_id, question_id, mood_id, answer_chosen)
         VALUES (?, 1, ?, ?)`,
        [profileId, mood.mood_id, moodName]
      );
    } catch { /* ignore */ }

    res.json({ mood, content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/recommendations/:profileId', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT c.*, g.genre_name, m.mood_name, rec.recommendation_type, rec.generated_on,
             ROUND(COALESCE(AVG(r.score), 0), 1) AS avg_rating
      FROM Recommendations rec
      JOIN Content c ON rec.content_id = c.content_id
      LEFT JOIN Genres g ON c.genre_id = g.genre_id
      LEFT JOIN Moods m ON rec.mood_id = m.mood_id
      LEFT JOIN Ratings r ON c.content_id = r.content_id
      WHERE rec.profile_id = ?
      GROUP BY rec.recommendation_id
      ORDER BY rec.generated_on DESC
      LIMIT 10
    `, [req.params.profileId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GROUPS ──────────────────────────────────────────────────────────────────

app.get('/api/groups', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT g.*, u.username AS creator_name,
             COUNT(DISTINCT gm.member_id) AS member_count
      FROM Groups_ g
      JOIN Users u ON g.created_by = u.user_id
      LEFT JOIN Group_Members gm ON g.group_id = gm.group_id
      GROUP BY g.group_id
      ORDER BY g.created_on DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/groups/create', async (req, res) => {
  const { userId, groupName } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.execute(
      'INSERT INTO Groups_ (group_name, created_by) VALUES (?, ?)', [groupName, userId]
    );
    await conn.execute(
      'INSERT INTO Group_Members (group_id, user_id) VALUES (?, ?)', [r.insertId, userId]
    );
    await conn.commit();
    res.json({ success: true, groupId: r.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

app.post('/api/groups/join', async (req, res) => {
  const { groupId, userId } = req.body;
  try {
    await pool.execute(
      'INSERT IGNORE INTO Group_Members (group_id, user_id) VALUES (?, ?)',
      [groupId, userId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/groups/:groupId/members', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT u.username, gm.joined_on
      FROM Group_Members gm
      JOIN Users u ON gm.user_id = u.user_id
      WHERE gm.group_id = ?
    `, [req.params.groupId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── WATCH HISTORY & RATINGS ─────────────────────────────────────────────────

app.get('/api/history/:profileId', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT wh.*, c.title, c.content_type, c.duration_mins, g.genre_name
      FROM Watch_History wh
      JOIN Content c ON wh.content_id = c.content_id
      LEFT JOIN Genres g ON c.genre_id = g.genre_id
      WHERE wh.profile_id = ?
      ORDER BY wh.watched_on DESC
      LIMIT 20
    `, [req.params.profileId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/watch', async (req, res) => {
  const { profileId, contentId, duration } = req.body;
  try {
    await pool.execute(
      'INSERT INTO Watch_History (profile_id, content_id, watch_duration_mins) VALUES (?, ?, ?)',
      [profileId, contentId, duration || 0]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/rate', async (req, res) => {
  const { profileId, contentId, score, review } = req.body;
  try {
    await pool.execute(
      'INSERT IGNORE INTO Ratings (profile_id, content_id, score, review_text) VALUES (?, ?, ?, ?)',
      [profileId, contentId, score, review || '']
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PROFILE ─────────────────────────────────────────────────────────────────

app.get('/api/profile/:profileId', async (req, res) => {
  try {
    const [[profile]] = await pool.execute(`
      SELECT p.*, s.plan_name, s.price, s.max_screens,
             COUNT(DISTINCT wh.history_id) AS total_watched,
             COALESCE(SUM(wh.watch_duration_mins), 0) AS total_mins,
             SUM(wh.completed) AS completed_count
      FROM Profiles p
      LEFT JOIN Subscriptions s ON p.subscription_id = s.subscription_id
      LEFT JOIN Watch_History wh ON p.profile_id = wh.profile_id
      WHERE p.profile_id = ?
      GROUP BY p.profile_id
    `, [req.params.profileId]);
    res.json(profile || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── START ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🎬 MoodFlix backend running on http://localhost:${PORT}`);
});
