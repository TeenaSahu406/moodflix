# 🎬 MoodFlix – Mood-Based Hybrid OTT Platform

**DBMS Project | Team Screen Maestros | SRM IST | 21CSC205P**

---

## ⚡ Quick Setup (15 minutes)

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- MySQL running with `ott_platform` database already set up

---

## 🗄️ Step 1: Database

Make sure your MySQL has the `ott_platform` database with all tables from your project report.

Also run this to support ON DUPLICATE KEY in Recommendations (if not already):
```sql
ALTER TABLE Recommendations 
ADD UNIQUE KEY uniq_rec (profile_id, content_id, mood_id);
```

---

## 🖥️ Step 2: Backend

```bash
cd moodflix/backend
npm install
```

Edit `.env` file:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password_here
DB_NAME=ott_platform
PORT=5000
```

Start backend:
```bash
npm run dev
# OR: node server.js
```

✅ You should see: `🎬 MoodFlix backend running on http://localhost:5000`

---

## 🌐 Step 3: Frontend

Open a new terminal:
```bash
cd moodflix/frontend
npm install
npm run dev
```

✅ Open browser: **http://localhost:3000**

---

## 🔑 Login

Use any email from your Users table with the password they were registered with.

For new users, click **Register** to create an account.

**Demo tip:** Register a new account first — it creates a profile automatically!

---

## 📱 Features

| Page | What it shows |
|------|--------------|
| **Browse** | All content with genre filter, search, ratings |
| **Mood 🎭** | 3-question quiz → mood detection → recommendations |
| **Groups 👥** | View all groups, create new, join existing |
| **Profile** | Watch stats, history, subscription info |

---

## 🗂️ Project Structure

```
moodflix/
├── backend/
│   ├── server.js      ← All API routes (Express + MySQL)
│   ├── package.json
│   └── .env           ← Your DB credentials (edit this!)
└── frontend/
    ├── src/
    │   ├── App.jsx            ← Router + Auth context
    │   ├── index.css          ← Global dark theme
    │   └── pages/
    │       ├── Login.jsx      ← Sign in / Register
    │       ├── Dashboard.jsx  ← Browse + Recommendations
    │       ├── Mood.jsx       ← Mood questionnaire
    │       ├── Groups.jsx     ← Group sessions
    │       └── Profile.jsx    ← Stats + History
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🔧 Troubleshooting

| Problem | Fix |
|---------|-----|
| `ER_ACCESS_DENIED` | Check DB_PASS in `.env` |
| `ECONNREFUSED` | Make sure MySQL is running |
| `Cannot find module` | Run `npm install` in both folders |
| Login fails | Register a new account first |
| No content shows | Check that Content table has data |

---

*Made with ❤️ by Teena Sahu & Novagna Sahithi*
