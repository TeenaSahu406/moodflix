import { createContext, useContext, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Mood from './pages/Mood'
import Groups from './pages/Groups'
import Profile from './pages/Profile'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const genreEmoji = {
  Action: '💥', Comedy: '😂', Drama: '🎭', Thriller: '😱',
  Romance: '💕', Horror: '👻', Documentary: '🎥', 'Sci-Fi': '🚀',
  Animation: '🎨', Crime: '🕵️', default: '🎬',
}
export const getEmoji = (genre) => genreEmoji[genre] || genreEmoji.default

const gradients = {
  Action: 'linear-gradient(135deg, #1a0a0a, #3d0000)',
  Comedy: 'linear-gradient(135deg, #1a1a00, #3d3d00)',
  Drama: 'linear-gradient(135deg, #0a0a1a, #000033)',
  Thriller: 'linear-gradient(135deg, #0a001a, #200033)',
  Romance: 'linear-gradient(135deg, #1a000d, #33001a)',
  Horror: 'linear-gradient(135deg, #0a0a0a, #1a0000)',
  'Sci-Fi': 'linear-gradient(135deg, #001a1a, #003333)',
  default: 'linear-gradient(135deg, #0d0d14, #1a1a26)',
}
export const getGradient = (genre) => gradients[genre] || gradients.default

// ─── Safe localStorage reader ────────────────────────────────────────────────
// Returns null (not throws) if the stored value is corrupted / missing fields.
function loadUser() {
  try {
    const raw = localStorage.getItem('moodflix_user')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    // Require at minimum a userId so we never boot a half-formed session
    if (!parsed || typeof parsed !== 'object' || !parsed.userId) {
      localStorage.removeItem('moodflix_user')
      return null
    }
    return parsed
  } catch {
    localStorage.removeItem('moodflix_user')
    return null
  }
}

// ─── Auth guard ───────────────────────────────────────────────────────────────
// While auth is still being determined (authReady=false) render nothing –
// this prevents the momentary "/" → "/dashboard" → "/" flicker.
function PrivateRoute({ children }) {
  const { user, authReady } = useAuth()
  if (!authReady) return null          // loading – don't redirect yet
  return user ? children : <Navigate to="/" replace />
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)   // true once we've checked localStorage
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') || 'dark'
  )

  // Validate & load persisted session once on mount
  useEffect(() => {
    const saved = loadUser()
    setUser(saved)
    setAuthReady(true)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () =>
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')

  const login = (data) => {
    // Normalise: ensure profileId is always the first profile's id
    const profileId = data.profileId ?? data.profiles?.[0]?.profile_id ?? null
    const normalised = { ...data, profileId }
    localStorage.setItem('moodflix_user', JSON.stringify(normalised))
    setUser(normalised)
  }

  const logout = () => {
    localStorage.removeItem('moodflix_user')
    setUser(null)
  }

  // Don't render routes at all until we know if user is logged in.
  // This prevents React Router from rendering both Login AND a redirect simultaneously.
  if (!authReady) return null

  return (
    <AuthContext.Provider value={{ user, login, logout, theme, toggleTheme, authReady }}>
      <BrowserRouter>
        <Routes>
          {/* Root: if logged in go to dashboard, otherwise show login */}
          <Route
            path="/"
            element={user ? <Navigate to="/dashboard" replace /> : <Login />}
          />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/mood"      element={<PrivateRoute><Mood /></PrivateRoute>} />
          <Route path="/groups"    element={<PrivateRoute><Groups /></PrivateRoute>} />
          <Route path="/profile"   element={<PrivateRoute><Profile /></PrivateRoute>} />
          {/* Catch-all – redirect unknown paths to root */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
