import { useEffect, useState } from 'react'
// import axios from 'axios'
import axios from '../api'
import { useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
// import { useAuth, getEmoji, getGradient } from '../App'
import { useAuth } from '../App'

function ContentCard({ item, onWatch }) {
  const [rated, setRated] = useState(false)
  const { user } = useAuth()

  const handleWatch = async () => {
    try {
      await axios.post('/api/watch', {
        profileId: user.profileId,
        contentId: item.content_id,
        duration: Math.floor(item.duration_mins * 0.6) || 30,
      })
      onWatch && onWatch()
    } catch { }
  }

  const handleRate = async (score) => {
    try {
      await axios.post('/api/rate', {
        profileId: user.profileId, contentId: item.content_id, score, review: ''
      })
      setRated(true)
    } catch { }
  }

  return (
    <div className="content-card">
      <div className="content-card-thumb">

        <img
          src={item.poster_path || "/posters/default.jpeg"}
          alt={item.title}
          onError={(e) => {
            e.target.src = "/posters/default.jpeg"
          }}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover"
          }}
        />

        <div style={{
          position: 'absolute',
          top: 8,
          right: 8,
          background: 'rgba(0,0,0,0.7)',
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '10px',
          fontWeight: 700,
          color: item.content_type === 'Movie' ? '#60a5fa' : '#4ade80',
        }}>
          {item.content_type}
        </div>

        {item.avg_rating > 0 && (
          <div style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            background: 'rgba(0,0,0,0.7)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            color: 'var(--gold)',
            fontWeight: 700,
          }}>
            ★ {Number(item.avg_rating).toFixed(1)}
          </div>
        )}

      </div>
      <div className="content-card-body">
        <div className="content-card-title">{item.title}</div>
        <div className="content-card-meta">
          <span>{item.genre_name}</span>
          <span style={{ color: 'var(--muted)' }}>{item.release_year}</span>
        </div>
        <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>
          {item.director_name} · {item.duration_mins}min
        </div>
        <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
          <button onClick={handleWatch} className="btn-primary" style={{ flex: 1, padding: '6px', fontSize: '12px' }}>
            ▶ Watch
          </button>
          {!rated ? (
            <div style={{ display: 'flex', gap: '2px' }}>
              {[7, 8, 9].map(s => (
                <button key={s} onClick={() => handleRate(s)} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  color: 'var(--gold)', borderRadius: '4px', padding: '4px 6px',
                  fontSize: '11px', cursor: 'pointer',
                }}>
                  {s}★
                </button>
              ))}
            </div>
          ) : (
            <span style={{ fontSize: '11px', color: '#4ade80', display: 'flex', alignItems: 'center', padding: '0 6px' }}>✓ Rated</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [content, setContent] = useState([])
  const [recs, setRecs] = useState([])
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([
      axios.get('/api/content'),
      axios.get('/api/genres'),
      user.profileId ? axios.get(`/api/recommendations/${user.profileId}`) : Promise.resolve({ data: [] }),
    ]).then(([c, g, r]) => {
      setContent(c.data)
      setGenres(g.data)
      setRecs(r.data)
    }).finally(() => setLoading(false))
  }, [])

  const filtered = content.filter(c => {
    const matchGenre = selectedGenre === 'All' || c.genre_name === selectedGenre
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.director_name?.toLowerCase().includes(search.toLowerCase())
    return matchGenre && matchSearch
  })

  return (
    <>
      <Navbar />
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(229,9,20,0.12) 0%, rgba(10,10,13,0) 60%), var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '40px 60px',
      }}>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: '42px', letterSpacing: '3px' }}>
          GOOD TO SEE YOU, <span style={{ color: 'var(--red)' }}>{user?.username?.toUpperCase()}</span>
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: '6px' }}>
          What are you in the mood for today?{' '}
          <button onClick={() => navigate('/mood')} style={{
            background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer',
            fontFamily: 'Nunito', fontWeight: 700, fontSize: '14px', textDecoration: 'underline',
          }}>
            Take the mood quiz →
          </button>
        </p>
      </div>

      <div className="page">
        {/* Mood Recommendations */}
        {recs.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <div className="section-header">
              <span className="section-title">🎭 YOUR MOOD PICKS</span>
              <div className="section-line" />
              <span className="badge badge-red">AI Recommended</span>
            </div>
            <div className="content-grid">
              {recs.slice(0, 4).map(item => (
                <ContentCard key={item.recommendation_id || item.content_id} item={item} />
              ))}
            </div>
          </div>
        )}

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            placeholder="🔍 Search title or director..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '260px' }}
          />
          {['All', ...genres.map(g => g.genre_name)].map(g => (
            <button key={g} onClick={() => setSelectedGenre(g)} style={{
              padding: '6px 14px', borderRadius: '20px', border: '1px solid',
              borderColor: selectedGenre === g ? 'var(--red)' : 'var(--border)',
              background: selectedGenre === g ? 'rgba(229,9,20,0.15)' : 'transparent',
              color: selectedGenre === g ? 'var(--red)' : 'var(--muted)',
              cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'Nunito',
              transition: 'all 0.2s',
            }}>
              {g}
            </button>
          ))}
        </div>

        {/* All Content */}
        <div className="section-header">
          <span className="section-title">BROWSE ALL</span>
          <div className="section-line" />
          <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{filtered.length} titles</span>
        </div>

        {loading ? (
          <div className="loader"><div className="spin" />Loading content...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '60px' }}>
            No content found. Try a different filter.
          </div>
        ) : (
          <div className="content-grid">
            {filtered.map(item => (
              <ContentCard key={item.content_id} item={item} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
