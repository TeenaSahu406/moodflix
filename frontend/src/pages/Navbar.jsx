import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'

export default function Navbar() {
  const { user, logout, theme, toggleTheme } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const links = [
    { to: '/dashboard', label: 'Browse' },
    { to: '/mood', label: '🎭 Mood' },
    { to: '/groups', label: '👥 Groups' },
    { to: '/profile', label: 'Profile' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-logo">MOOD<span>FLIX</span></Link>

      <div className="navbar-links">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={location.pathname === l.to ? 'active' : ''}>
            {l.label}
          </Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

        <button
          onClick={toggleTheme}
          className="btn-outline"
          style={{
            padding: '6px 12px',
            fontSize: '12px'
          }}
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>

        <span style={{ fontSize: '13px', color: 'var(--muted)' }}>
          {user?.username}
        </span>

        <div className="navbar-avatar" title="Profile">
          {user?.username?.[0]?.toUpperCase() || 'U'}
        </div>

        <button
          onClick={handleLogout}
          className="btn-outline"
          style={{
            padding: '6px 14px',
            fontSize: '12px'
          }}
        >
          Logout
        </button>

      </div>
    </nav>
  )
}
