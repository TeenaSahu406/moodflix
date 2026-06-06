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

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('moodflix_user')
    return saved ? JSON.parse(saved) : null
  })
  const [theme, setTheme] = useState(
    localStorage.getItem('theme') || 'dark'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const login = (data) => {
    localStorage.setItem('moodflix_user', JSON.stringify(data))
    setUser(data)
  }
  const logout = () => {
    localStorage.removeItem('moodflix_user')
    setUser(null)
  }

  return (
    // <AuthContext.Provider value={{ user, login, logout }}>
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        theme,
        toggleTheme
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/mood" element={<PrivateRoute><Mood /></PrivateRoute>} />
          <Route path="/groups" element={<PrivateRoute><Groups /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
