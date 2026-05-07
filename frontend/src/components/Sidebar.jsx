import { useRef } from 'react'
import { Plus, Upload, LogOut, FileText, Users, ChevronDown } from 'lucide-react'

export default function Sidebar({ docs, activeDocId, currentUser, onSelect, onNew, onUpload, onLogout }) {
  const fileInputRef = useRef()

  function handleFileChange(e) {
    const file = e.target.files[0]
    if (file) { onUpload(file); e.target.value = '' }
  }

  const initials = currentUser.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
  const avatarColors = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626']
  const avatarColor = avatarColors[currentUser.name.charCodeAt(0) % avatarColors.length]

  return (
    <div style={{
      width: 'var(--sidebar-width)',
      flexShrink: 0,
      background: 'var(--bg)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 12px 12px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{
            width: 28,
            height: 28,
            background: 'var(--accent)',
            borderRadius: 7,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <FileText size={15} color="white" />
          </div>
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: '-0.2px' }}>DocCollab</span>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={onNew}
            title="New document"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              padding: '7px 10px',
              background: 'var(--accent)',
              color: 'white',
              borderRadius: 7,
              fontSize: 12,
              fontWeight: 500,
              fontFamily: 'var(--font)',
            }}
          >
            <Plus size={13} />
            New
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Upload .txt or .md file"
            style={{
              padding: '7px 10px',
              border: '1px solid var(--border)',
              borderRadius: 7,
              fontSize: 12,
              color: 'var(--text-muted)',
              fontFamily: 'var(--font)',
            }}
          >
            <Upload size={13} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>
      </div>

      {/* Document lists */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        <DocSection
          label="My documents"
          icon={<FileText size={12} />}
          items={docs.owned}
          activeDocId={activeDocId}
          onSelect={onSelect}
          isShared={false}
        />
        <DocSection
          label="Shared with me"
          icon={<Users size={12} />}
          items={docs.shared}
          activeDocId={activeDocId}
          onSelect={onSelect}
          isShared={true}
        />
      </div>

      {/* User footer */}
      <div style={{
        padding: '10px 12px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <div style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: avatarColor,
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
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontWeight: 500, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentUser.name}
          </div>
          <div style={{ color: 'var(--text-subtle)', fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentUser.email}
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Sign out"
          style={{ color: 'var(--text-subtle)', padding: 4, borderRadius: 5 }}
        >
          <LogOut size={14} />
        </button>
      </div>
    </div>
  )
}

function DocSection({ label, icon, items, activeDocId, onSelect, isShared }) {
  if (items.length === 0) return null

  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        padding: '6px 14px 4px',
        color: 'var(--text-subtle)',
        fontSize: 11,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
      }}>
        {icon}
        {label}
        <span style={{
          marginLeft: 'auto',
          background: 'var(--border)',
          borderRadius: 10,
          padding: '0 5px',
          fontSize: 10,
          color: 'var(--text-muted)',
        }}>
          {items.length}
        </span>
      </div>
      {items.map(doc => (
        <DocItem
          key={doc.id}
          doc={doc}
          isActive={doc.id === activeDocId}
          isShared={isShared}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

function DocItem({ doc, isActive, isShared, onSelect }) {
  const title = doc.title || 'Untitled Document'
  const updated = new Date(doc.updated_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })

  return (
    <button
      onClick={() => onSelect(doc.id)}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 8,
        padding: '7px 12px',
        background: isActive ? 'var(--accent-light)' : 'transparent',
        borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
        borderRadius: 0,
        textAlign: 'left',
        cursor: 'pointer',
        fontFamily: 'var(--font)',
      }}
    >
      <FileText size={13} style={{ marginTop: 1, flexShrink: 0, color: isActive ? 'var(--accent)' : 'var(--text-subtle)' }} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{
          fontSize: 13,
          fontWeight: isActive ? 500 : 400,
          color: isActive ? 'var(--accent)' : 'var(--text)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {title}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-subtle)', marginTop: 1, display: 'flex', gap: 6 }}>
          {updated}
          {isShared && (
            <span style={{
              background: '#f0fdf4',
              color: '#166534',
              border: '1px solid #bbf7d0',
              borderRadius: 4,
              padding: '0 4px',
              fontSize: 10,
            }}>
              shared
            </span>
          )}
        </div>
      </div>
    </button>
  )
}
