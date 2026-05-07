import { useState, useEffect } from 'react'
import { FileText } from 'lucide-react'
import { api } from '../lib/api'

export default function LoginPage({ onLogin }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.getUsers()
      .then(setUsers)
      .catch(() => setError('Could not reach the server. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      <div style={{ width: 380, padding: '0 16px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            background: 'var(--accent)',
            borderRadius: 14,
            marginBottom: 16,
          }}>
            <FileText size={28} color="white" />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.3px' }}>DocCollab</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 14 }}>
            Collaborative document editing
          </p>
        </div>

        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 28,
        }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
            This is a demo environment with seeded accounts. Pick a user to sign in as:
          </p>

          {loading && (
            <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-subtle)' }}>
              Loading users...
            </div>
          )}

          {error && (
            <div style={{
              background: 'var(--danger-light)',
              border: '1px solid #fecaca',
              borderRadius: 8,
              padding: '12px 14px',
              color: 'var(--danger)',
              fontSize: 13,
            }}>
              {error}
            </div>
          )}

          {!loading && !error && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {users.map(user => (
                <button
                  key={user.id}
                  onClick={() => onLogin(user)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    background: 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                    fontFamily: 'var(--font)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--accent)'
                    e.currentTarget.style.background = 'var(--accent-light)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <Avatar name={user.name} />
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{user.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 1 }}>{user.email}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--text-subtle)' }}>
          No passwords needed — this is a demo environment
        </p>
      </div>
    </div>
  )
}

function Avatar({ name }) {
  const initials = name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
  const colors = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626']
  const color = colors[name.charCodeAt(0) % colors.length]

  return (
    <div style={{
      width: 36,
      height: 36,
      borderRadius: '50%',
      background: color,
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 13,
      fontWeight: 600,
      flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}
