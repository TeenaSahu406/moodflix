import { useEffect, useState } from 'react'
import api from '../api'            // ← shared axios instance
import Navbar from './Navbar'
import { useAuth, getEmoji } from '../App'

function StatCard({ label, value, icon, color = 'var(--red)' }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: '12px', padding: '20px', textAlign: 'center',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontFamily: 'Bebas Neue', fontSize: '28px', color, letterSpacing: '1px' }}>{value}</div>
      <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px', fontWeight: 600 }}>{label}</div>
    </div>
  )
}

export default function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // user?.profileId is null for newly registered users with no profile yet
    if (!user?.profileId) {
      setLoading(false)
      return
    }
    Promise.all([
      api.get(`/api/profile/${user.profileId}`),
      api.get(`/api/history/${user.profileId}`),
    ]).then(([p, h]) => {
      setProfile(p.data)
      setHistory(h.data)
    }).catch(err => {
      setError(err.message || 'Failed to load profile')
    }).finally(() => setLoading(false))
  }, [user?.profileId])   // re-run if profileId ever changes

  const viewerCategory = (mins) => {
    if (mins > 300) return { label: 'Heavy Viewer 🔥', color: '#e50914' }
    if (mins > 100) return { label: 'Regular Viewer 📺', color: '#f5c518' }
    return { label: 'Casual Viewer 🌱', color: '#4ade80' }
  }

  if (loading) return (
    <>
      <Navbar />
      <div className="loader"><div className="spin" />Loading profile...</div>
    </>
  )

  if (error) return (
    <>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '80px', color: 'var(--muted)' }}>
        <p>{error}</p>
      </div>
    </>
  )

  if (!user?.profileId) return (
    <>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '80px', color: 'var(--muted)' }}>
        No profile found. Please register to create a profile.
      </div>
    </>
  )

  const cat = viewerCategory(profile?.total_mins || 0)

  return (
    <>
      <Navbar />
      <div className="page">
        {/* Profile Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '24px',
          padding: '28px', borderRadius: '16px',
          border: '1px solid var(--border)', marginBottom: '32px',
          background: 'linear-gradient(135deg, var(--card) 0%, rgba(229,9,20,0.05) 100%)',
        }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'var(--red)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '28px', fontWeight: 800,
            flexShrink: 0, color: '#fff',
          }}>
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'Bebas Neue', fontSize: '28px', letterSpacing: '2px' }}>
              {profile?.profile_name || user?.username}
            </h1>
            <div style={{ display: 'flex', gap: '12px', marginTop: '6px', flexWrap: 'wrap' }}>
              <span className="badge badge-gold">{profile?.plan_name || 'Basic'} Plan</span>
              <span className="badge badge-blue">{profile?.language_pref || 'English'}</span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: cat.color }}>
                {cat.label}
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>PROFILE ID</div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: '20px', color: 'var(--muted)' }}>
              #{user?.profileId}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="section-header" style={{ marginBottom: '16px' }}>
          <span className="section-title">YOUR STATS</span>
          <div className="section-line" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '40px' }}>
          <StatCard icon="📺" label="Total Watches" value={profile?.total_watched || 0} />
          <StatCard icon="⏱️" label="Minutes Watched" value={Number(profile?.total_mins || 0).toLocaleString()} color="#3d82f6" />
          <StatCard icon="✅" label="Completed" value={profile?.completed_count || 0} color="#4ade80" />
          <StatCard icon="💎" label="Plan" value={profile?.plan_name || 'Basic'} color="var(--gold)" />
        </div>

        {/* Watch History */}
        <div className="section-header" style={{ marginBottom: '16px' }}>
          <span className="section-title">WATCH HISTORY</span>
          <div className="section-line" />
          <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{history.length} records</span>
        </div>

        {history.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px', color: 'var(--muted)',
            background: 'var(--card)', borderRadius: '12px', border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
            <p>No watch history yet. Start watching to track your progress!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.map(item => (
              <div key={item.history_id} style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: '10px', padding: '14px 18px',
                transition: 'border-color 0.2s',
              }}>
                <span style={{ fontSize: '24px', flexShrink: 0 }}>{getEmoji(item.genre_name)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '2px' }}>{item.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                    {item.genre_name} · {item.content_type}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: item.completed ? '#4ade80' : 'var(--muted)' }}>
                    {item.completed ? '✓ Completed' : `${item.watch_duration_mins}min`}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>
                    {new Date(item.watched_on).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Subscription Info */}
        {profile?.plan_name && (
          <div style={{
            marginTop: '32px', padding: '24px',
            background: 'linear-gradient(135deg, rgba(245,197,24,0.08), rgba(245,197,24,0.04))',
            border: '1px solid rgba(245,197,24,0.2)', borderRadius: '12px',
          }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '18px', letterSpacing: '1px', color: 'var(--gold)', marginBottom: '12px' }}>
              📋 SUBSCRIPTION DETAILS
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {[
                ['Plan', profile.plan_name],
                ['Price', `₹${profile.price}`],
                ['Max Screens', `${profile.max_screens} screens`],
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>{k.toUpperCase()}</div>
                  <div style={{ fontSize: '16px', fontWeight: 800, marginTop: '4px', color: 'var(--gold)' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
