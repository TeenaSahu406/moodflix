import { useState } from 'react'
import api from '../api'           // ← centralised axios instance (Vite proxy)
import { useAuth } from '../App'

export default function Login() {
  const { login } = useAuth()
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'login') {
        const { data } = await api.post('/api/login', {
          email: form.email, password: form.password,
        })
        const profile = data.profiles?.[0]
        login({
          userId: data.userId,
          username: data.username,
          profileId: profile?.profile_id ?? null,
          profiles: data.profiles ?? [],
        })
      } else {
        const { data } = await api.post('/api/register', {
          username: form.username, email: form.email, password: form.password,
        })
        login({
          userId: data.userId,
          username: data.username,
          profileId: data.profileId ?? null,
          profiles: [],
        })
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'radial-gradient(ellipse at 30% 50%, rgba(229,9,20,0.08) 0%, transparent 60%), var(--bg)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '60px',
        background: 'linear-gradient(135deg, rgba(229,9,20,0.05) 0%, transparent 60%)',
        borderRight: '1px solid var(--border)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '300px', height: '300px', borderRadius: '50%', border: '1px solid rgba(229,9,20,0.15)' }} />
        <div style={{ position: 'absolute', bottom: '-60px', right: '-60px', width: '200px', height: '200px', borderRadius: '50%', border: '1px solid rgba(229,9,20,0.1)' }} />

        <div style={{ fontFamily: 'Bebas Neue', fontSize: '52px', color: 'var(--red)', letterSpacing: '4px', marginBottom: '12px' }}>
          MOOD<span style={{ color: 'var(--text)' }}>FLIX</span>
        </div>
        <p style={{ fontSize: '18px', color: 'var(--muted)', lineHeight: 1.6, maxWidth: '360px' }}>
          Stream content that matches your <strong style={{ color: 'var(--text)' }}>mood</strong>. Take a quick questionnaire and let us recommend what's perfect for you right now.
        </p>

        <div style={{ marginTop: '48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {['🎭 Mood-Based Recommendations', '👥 Group Watch Sessions', '📺 Personalised Content Feed'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--muted)', fontSize: '14px' }}>
              <span style={{ fontSize: '18px' }}>{f.split(' ')[0]}</span>
              <span>{f.split(' ').slice(1).join(' ')}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '40px', padding: '16px', background: 'rgba(245,197,24,0.08)', borderRadius: '10px', border: '1px solid rgba(245,197,24,0.2)' }}>
          <p style={{ fontSize: '12px', color: 'var(--gold)', fontWeight: 700 }}>Screen Maestros</p>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{ width: '460px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '100%' }}>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '28px', letterSpacing: '2px', marginBottom: '8px' }}>
            {tab === 'login' ? 'WELCOME BACK' : 'JOIN MOODFLIX'}
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '13px', marginBottom: '28px' }}>
            {tab === 'login' ? 'Sign in to continue streaming' : 'Create your account to get started'}
          </p>

          {/* Tabs */}
          <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: '8px', padding: '4px', marginBottom: '24px', border: '1px solid var(--border)' }}>
            {['login', 'register'].map(t => (
              <button key={t} onClick={() => { setTab(t); setError('') }} style={{
                flex: 1, padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer',
                background: tab === t ? 'var(--red)' : 'transparent',
                color: tab === t ? '#fff' : 'var(--muted)',
                fontFamily: 'Nunito', fontWeight: 700, fontSize: '13px', transition: 'all 0.2s',
              }}>
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {tab === 'register' && (
              <div>
                <label>Username</label>
                <input name="username" placeholder="your name" value={form.username} onChange={handle} required />
              </div>
            )}
            <div>
              <label>Email</label>
              <input name="email" type="email" placeholder="name@example.com" value={form.email} onChange={handle} required />
            </div>
            <div>
              <label>Password</label>
              <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} required />
            </div>
            <button className="btn-primary" type="submit" disabled={loading}
              style={{ marginTop: '8px', padding: '12px', fontSize: '15px', letterSpacing: '0.5px' }}>
              {loading ? 'Please wait...' : tab === 'login' ? '▶  Sign In' : '✦  Create Account'}
            </button>
          </form>

          <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--muted)' }}>
            Demo users: <strong style={{ color: 'var(--text)' }}>abc@gmail.com</strong> / any password
          </p>
        </div>
      </div>
    </div>
  )
}
