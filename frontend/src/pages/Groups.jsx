import { useEffect, useState } from 'react'
// import axios from 'axios'
import axios from '../api'
import Navbar from './Navbar'
import { useAuth } from '../App'

export default function Groups() {
  const { user } = useAuth()
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [creating, setCreating] = useState(false)
  const [joining, setJoining] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const fetchGroups = async () => {
    try {
      const { data } = await axios.get('/api/groups')
      setGroups(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchGroups() }, [])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const createGroup = async (e) => {
    e.preventDefault()
    if (!groupName.trim()) return
    setCreating(true)
    setError('')
    try {
      await axios.post('/api/groups/create', { userId: user.userId, groupName: groupName.trim() })
      setGroupName('')
      setShowModal(false)
      await fetchGroups()
      showToast('Group created successfully! 🎉')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create group')
    } finally {
      setCreating(false)
    }
  }

  const joinGroup = async (groupId) => {
    setJoining(groupId)
    try {
      await axios.post('/api/groups/join', { groupId, userId: user.userId })
      await fetchGroups()
      showToast('Joined group! 🍿')
    } catch {
      showToast('Already a member or error joining')
    } finally {
      setJoining(null)
    }
  }

  const groupColors = ['#e50914', '#3d82f6', '#8b5cf6', '#10b981', '#f97316', '#ec4899']

  return (
    <>
      <Navbar />

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', z: 300,
          background: 'var(--card)', border: '1px solid #4ade80',
          color: '#4ade80', padding: '12px 20px', borderRadius: '10px',
          fontSize: '14px', fontWeight: 700, animation: 'fadeIn 0.3s',
          zIndex: 300,
        }}>
          {toast}
        </div>
      )}

      <div className="page">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontFamily: 'Bebas Neue', fontSize: '36px', letterSpacing: '3px' }}>
              GROUP <span style={{ color: 'var(--red)' }}>SESSIONS</span>
            </h1>
            <p style={{ color: 'var(--muted)', marginTop: '6px' }}>Watch together, recommend together</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ fontSize: '14px', padding: '12px 24px' }}>
            + Create Group
          </button>
        </div>

        {loading ? (
          <div className="loader"><div className="spin" /> Loading groups...</div>
        ) : groups.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
            <p style={{ color: 'var(--muted)', fontSize: '16px' }}>No groups yet. Create one and invite friends!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {groups.map((g, i) => {
              const color = groupColors[i % groupColors.length]
              return (
                <div key={g.group_id} className="card" style={{ padding: '0' }}>
                  {/* Color header */}
                  <div style={{
                    height: '8px',
                    background: color,
                    borderRadius: '12px 12px 0 0',
                  }} />
                  <div style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>{g.group_name}</h3>
                      <span className="badge badge-blue">{g.member_count} members</span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '16px' }}>
                      Created by <strong style={{ color: 'var(--text)' }}>@{g.creator_name}</strong>
                      {' · '}
                      {new Date(g.created_on).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>

                    {/* Member avatars (mock) */}
                    <div style={{ display: 'flex', gap: '-8px', marginBottom: '16px' }}>
                      {Array.from({ length: Math.min(g.member_count, 4) }).map((_, j) => (
                        <div key={j} style={{
                          width: '28px', height: '28px', borderRadius: '50%',
                          background: groupColors[(i + j) % groupColors.length],
                          border: '2px solid var(--card)', marginLeft: j > 0 ? '-8px' : 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '10px', fontWeight: 700,
                        }}>
                          {String.fromCharCode(65 + j)}
                        </div>
                      ))}
                      {g.member_count > 4 && (
                        <div style={{
                          width: '28px', height: '28px', borderRadius: '50%',
                          background: 'var(--border)', border: '2px solid var(--card)',
                          marginLeft: '-8px', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: '10px', color: 'var(--muted)',
                        }}>
                          +{g.member_count - 4}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => joinGroup(g.group_id)}
                      disabled={joining === g.group_id}
                      className="btn-outline"
                      style={{ width: '100%', borderColor: color, color: color }}
                    >
                      {joining === g.group_id ? 'Joining...' : '🍿 Join Group'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>CREATE NEW GROUP</h2>
            <p style={{ color: 'var(--muted)', fontSize: '13px', marginBottom: '24px' }}>
              Start a group watch session. Members can sync and get group recommendations.
            </p>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={createGroup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label>Group Name</label>
                <input
                  placeholder="e.g. Sci-Fi Enthusiasts, Horror Night Crew"
                  value={groupName}
                  onChange={e => setGroupName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={creating}>
                  {creating ? 'Creating...' : '✦ Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
