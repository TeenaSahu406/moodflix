import { useEffect, useState } from 'react'
// import axios from 'axios'
import axios from '../api'
import { useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import { useAuth, getEmoji, getGradient } from '../App'

const MOOD_COLORS = {
  Excited: { bg: 'rgba(229,9,20,0.15)', border: '#e50914', text: '#ff4444' },
  Happy: { bg: 'rgba(245,197,24,0.15)', border: '#f5c518', text: '#f5c518' },
  Calm: { bg: 'rgba(60,130,246,0.15)', border: '#3d82f6', text: '#60a5fa' },
  Sad: { bg: 'rgba(139,92,246,0.15)', border: '#8b5cf6', text: '#a78bfa' },
  Nostalgic: { bg: 'rgba(249,115,22,0.15)', border: '#f97316', text: '#fb923c' },
  default: { bg: 'rgba(255,255,255,0.08)', border: 'var(--border)', text: 'var(--text)' },
}
const getMoodColor = (mood) => MOOD_COLORS[mood] || MOOD_COLORS.default

const MOOD_EMOJI = {
  Excited: '⚡', Happy: '😊', Calm: '🌊', Sad: '🌧️', Nostalgic: '🌅', default: '🎭'
}
const getMoodEmoji = (mood) => MOOD_EMOJI[mood] || MOOD_EMOJI.default

export default function Mood() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [questions, setQuestions] = useState([])
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [detectedMood, setDetectedMood] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [recommending, setRecommending] = useState(false)

  useEffect(() => {
    axios.get('/api/mood/questions').then(({ data }) => {
      setQuestions(data)
    }).finally(() => setLoading(false))
  }, [])

  const chooseMood = (ans) => {
    const newAnswers = [...answers, ans]
    setAnswers(newAnswers)

    if (step < questions.length - 1) {
      setStep(step + 1)
    } else {
      // Detect dominant mood
      const counts = {}
      newAnswers.forEach(a => { counts[a] = (counts[a] || 0) + 1 })
      const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
      fetchRecommendations(dominant)
    }
  }

  const fetchRecommendations = async (moodName) => {
    setDetectedMood(moodName)
    setRecommending(true)
    try {
      const { data } = await axios.post('/api/mood/recommend', {
        profileId: user.profileId, moodName,
      })
      setRecommendations(data.content || [])
    } catch {
      setRecommendations([])
    } finally {
      setRecommending(false)
    }
  }

  const reset = () => {
    setStep(0); setAnswers([]); setDetectedMood(null); setRecommendations([])
  }

  if (loading) return (
    <>
      <Navbar />
      <div className="loader"><div className="spin" /> Loading questions...</div>
    </>
  )

  const progress = questions.length > 0 ? ((step / questions.length) * 100) : 0

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 24px' }}>

        {!detectedMood ? (
          <>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <h1 style={{ fontFamily: 'Bebas Neue', fontSize: '36px', letterSpacing: '3px' }}>
                WHAT'S YOUR <span style={{ color: 'var(--red)' }}>MOOD?</span>
              </h1>
              <p style={{ color: 'var(--muted)', marginTop: '8px' }}>
                Answer {questions.length} quick questions. We'll find your perfect watch.
              </p>
            </div>

            {/* Progress bar */}
            <div style={{ background: 'var(--border)', borderRadius: '4px', height: '4px', marginBottom: '32px' }}>
              <div style={{
                background: 'var(--red)', height: '100%', borderRadius: '4px',
                width: `${progress}%`, transition: 'width 0.4s ease',
              }} />
            </div>

            {/* Question card */}
            {questions[step] && (
              <div style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: '16px', padding: '36px', marginBottom: '24px',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px', fontWeight: 700 }}>
                  QUESTION {step + 1} of {questions.length}
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '28px', lineHeight: 1.4 }}>
                  {questions[step].question_text}
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {questions[step].options?.map((opt) => (
                    <button key={opt.letter} onClick={() => chooseMood(opt.mood)} style={{
                      background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: '12px', padding: '16px', textAlign: 'left',
                      cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'Nunito',
                      color: 'var(--text)',
                    }}
                      onMouseOver={e => {
                        e.currentTarget.style.borderColor = 'var(--red)'
                        e.currentTarget.style.background = 'rgba(229,9,20,0.08)'
                      }}
                      onMouseOut={e => {
                        e.currentTarget.style.borderColor = 'var(--border)'
                        e.currentTarget.style.background = 'var(--surface)'
                      }}>
                      <span style={{ fontSize: '18px', display: 'block', marginBottom: '8px' }}>
                        {opt.letter === 'A' ? '🅐' : opt.letter === 'B' ? '🅑' : opt.letter === 'C' ? '🅒' : '🅓'}
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 600 }}>{opt.text}</span>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>
                        → {opt.mood}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Results */}
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              {recommending ? (
                <>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎬</div>
                  <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '28px', letterSpacing: '2px' }}>
                    FINDING YOUR PERFECT WATCH...
                  </h2>
                  <div className="loader" style={{ height: '60px' }}>
                    <div className="spin" />
                  </div>
                </>
              ) : (
                <>
                  {/* Mood badge */}
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '10px',
                    padding: '12px 24px', borderRadius: '40px', marginBottom: '16px',
                    background: getMoodColor(detectedMood).bg,
                    border: `1px solid ${getMoodColor(detectedMood).border}`,
                  }}>
                    <span style={{ fontSize: '28px' }}>{getMoodEmoji(detectedMood)}</span>
                    <span style={{ fontFamily: 'Bebas Neue', fontSize: '22px', letterSpacing: '2px', color: getMoodColor(detectedMood).text }}>
                      YOU'RE FEELING {detectedMood.toUpperCase()}
                    </span>
                  </div>

                  <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '28px', letterSpacing: '2px', marginBottom: '8px' }}>
                    HERE'S WHAT WE RECOMMEND
                  </h2>
                  <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: '32px' }}>
                    {recommendations.length > 0
                      ? `Found ${recommendations.length} titles that match your vibe`
                      : 'No content found for this mood. Try browsing all content!'}
                  </p>

                  {recommendations.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', textAlign: 'left', marginBottom: '32px' }}>
                      {recommendations.map(item => (
                        <div key={item.content_id} className="content-card">
                          <div
                            className="content-card-thumb"
                            style={{
                              height: '220px',
                              overflow: 'hidden',
                              position: 'relative'
                            }}
                          >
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
                          </div>
                          <div className="content-card-body">
                            <div className="content-card-title">{item.title}</div>
                            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                              {item.genre_name} · {item.release_year}
                            </div>
                            {item.avg_rating > 0 && (
                              <div style={{ color: 'var(--gold)', fontSize: '11px', marginTop: '4px' }}>
                                ★ {Number(item.avg_rating).toFixed(1)}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button onClick={reset} className="btn-outline">↩ Try Again</button>
                    <button onClick={() => navigate('/dashboard')} className="btn-primary">
                      Browse All Content →
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
