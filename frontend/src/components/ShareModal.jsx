import { useState } from 'react'
import { X, UserPlus, Trash2, Crown, Users } from 'lucide-react'
import { api } from '../lib/api'

export default function ShareModal({ doc, currentUser, onClose, onRefresh }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  async function handleShare(e) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await api.shareDocument(doc.id, currentUser.id, email.trim())
      setSuccess(`Shared with ${res.shared_with.name}`)
      setEmail('')
      onRefresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRevoke(targetUserId, targetName) {
    if (!window.confirm(`Remove ${targetName}'s access?`)) return
    try {
      await api.revokeShare(doc.id, currentUser.id, targetUserId)
      onRefresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 16,
      }}
    >
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        width: '100%',
        maxWidth: 460,
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 20px 14px',
          borderBottom: '1px solid var(--border)',
        }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Share document</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              "{doc.title}"
            </p>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-subtle)', padding: 4, borderRadius: 6 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 20 }}>
          {/* Share input */}
          <form onSubmit={handleShare} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(null); setSuccess(null) }}
              placeholder="Enter email address"
              style={{
                flex: 1,
                padding: '9px 12px',
                border: '1px solid var(--border)',
                borderRadius: 8,
                fontSize: 13,
                fontFamily: 'var(--font)',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text)',
              }}
            />
            <button
              type="submit"
              disabled={loading || !email.trim()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '9px 14px',
                background: 'var(--accent)',
                color: 'white',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 500,
                fontFamily: 'var(--font)',
                opacity: loading || !email.trim() ? 0.6 : 1,
                cursor: loading || !email.trim() ? 'not-allowed' : 'pointer',
              }}
            >
              <UserPlus size={13} />
              {loading ? 'Sharing...' : 'Share'}
            </button>
          </form>

          {error && (
            <div style={{
              background: 'var(--danger-light)',
              border: '1px solid #fecaca',
              borderRadius: 8,
              padding: '9px 12px',
              color: 'var(--danger)',
              fontSize: 13,
              marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: 8,
              padding: '9px 12px',
              color: '#166534',
              fontSize: 13,
              marginBottom: 16,
            }}>
              {success}
            </div>
          )}

          {/* People with access */}
          <div>
            <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              People with access
            </p>

            {/* Owner */}
            <PersonRow
              name={doc.owner.name}
              email={doc.owner.email}
              badge={<span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#92400e' }}><Crown size={11} />Owner</span>}
            />

            {/* Shared users */}
            {doc.shares?.length > 0 ? doc.shares.map(share => (
              <PersonRow
                key={share.shared_with.id}
                name={share.shared_with.name}
                email={share.shared_with.email}
                badge={<span style={{ fontSize: 11, color: 'var(--text-subtle)' }}>Can edit</span>}
                action={
                  <button
                    onClick={() => handleRevoke(share.shared_with.id, share.shared_with.name)}
                    title="Remove access"
                    style={{ color: 'var(--text-subtle)', padding: '4px', borderRadius: 5 }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-subtle)'}
                  >
                    <Trash2 size={13} />
                  </button>
                }
              />
            )) : (
              <div style={{ fontSize: 13, color: 'var(--text-subtle)', padding: '8px 0' }}>
                Not shared with anyone yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function PersonRow({ name, email, badge, action }) {
  const initials = name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
  const colors = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626']
  const color = colors[name.charCodeAt(0) % colors.length]

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 600,
        flexShrink: 0,
      }}>
        {initials}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{name}</div>
        <div style={{ fontSize: 11, color: 'var(--text-subtle)' }}>{email}</div>
      </div>
      {badge}
      {action && <div style={{ marginLeft: 8 }}>{action}</div>}
    </div>
  )
}
