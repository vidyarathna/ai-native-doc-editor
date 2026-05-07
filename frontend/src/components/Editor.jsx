import { useEffect, useRef, useState, useCallback } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold, Italic, UnderlineIcon, Heading1, Heading2, Heading3,
  List, ListOrdered, Share2, Trash2, Users, Crown,
  Cloud, CloudOff, Loader,
} from 'lucide-react'

export default function Editor({ doc, isOwner, savingStatus, onSave, onTitleChange, onDelete, onShare }) {
  const [title, setTitle] = useState(doc.title)
  const saveTimer = useRef(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder: 'Start writing...' }),
    ],
    content: doc.content || '',
    onUpdate: ({ editor }) => {
      // Debounce save — wait 800ms after last keystroke
      clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        onSave(editor.getHTML())
      }, 800)
    },
  })

  // Cleanup debounce timer
  useEffect(() => {
    return () => clearTimeout(saveTimer.current)
  }, [])

  function handleTitleBlur() {
    const trimmed = title.trim() || 'Untitled Document'
    if (trimmed !== doc.title) {
      setTitle(trimmed)
      onTitleChange(trimmed)
    }
  }

  function handleTitleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      editor?.commands.focus()
    }
  }

  const ToolbarButton = ({ onClick, active, title: tip, children, disabled }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      title={tip}
      style={{
        width: 30,
        height: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5,
        color: active ? 'var(--accent)' : 'var(--text-muted)',
        background: active ? 'var(--accent-light)' : 'transparent',
        opacity: disabled ? 0.4 : 1,
        transition: 'all 0.1s',
        fontFamily: 'var(--font)',
      }}
      onMouseEnter={e => { if (!active && !disabled) e.currentTarget.style.background = 'var(--bg)' }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      {children}
    </button>
  )

  const Divider = () => (
    <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        height: 48,
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        {/* Save status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-subtle)', fontSize: 12 }}>
          {savingStatus === 'saving' && <><Loader size={12} style={{ animation: 'spin 1s linear infinite' }} />Saving...</>}
          {savingStatus === 'saved' && <><Cloud size={12} />Saved</>}
          {savingStatus === 'error' && <><CloudOff size={12} style={{ color: 'var(--danger)' }} /><span style={{ color: 'var(--danger)' }}>Save failed</span></>}
        </div>

        {/* Owner badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
          {isOwner ? (
            <><Crown size={12} style={{ color: '#d97706' }} /><span>Owner</span></>
          ) : (
            <><Users size={12} /><span>Shared by {doc.owner.name}</span></>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 6 }}>
          {isOwner && (
            <>
              <button
                onClick={onShare}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 12px',
                  background: 'var(--accent)',
                  color: 'white',
                  borderRadius: 7,
                  fontSize: 12,
                  fontWeight: 500,
                  fontFamily: 'var(--font)',
                }}
              >
                <Share2 size={12} />
                Share
              </button>
              <button
                onClick={onDelete}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '5px 8px',
                  border: '1px solid var(--border)',
                  borderRadius: 7,
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font)',
                }}
                title="Delete document"
              >
                <Trash2 size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Formatting toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        padding: '0 16px',
        height: 42,
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        overflowX: 'auto',
      }}>
        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleBold().run()}
          active={editor?.isActive('bold')}
          title="Bold (Ctrl+B)"
        ><Bold size={14} /></ToolbarButton>

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          active={editor?.isActive('italic')}
          title="Italic (Ctrl+I)"
        ><Italic size={14} /></ToolbarButton>

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          active={editor?.isActive('underline')}
          title="Underline (Ctrl+U)"
        ><UnderlineIcon size={14} /></ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
          active={editor?.isActive('heading', { level: 1 })}
          title="Heading 1"
        ><Heading1 size={14} /></ToolbarButton>

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor?.isActive('heading', { level: 2 })}
          title="Heading 2"
        ><Heading2 size={14} /></ToolbarButton>

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor?.isActive('heading', { level: 3 })}
          title="Heading 3"
        ><Heading3 size={14} /></ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          active={editor?.isActive('bulletList')}
          title="Bullet list"
        ><List size={14} /></ToolbarButton>

        <ToolbarButton
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          active={editor?.isActive('orderedList')}
          title="Numbered list"
        ><ListOrdered size={14} /></ToolbarButton>
      </div>

      {/* Document content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '40px 0' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 48px' }}>
          {/* Editable title */}
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            readOnly={!isOwner}
            placeholder="Untitled Document"
            style={{
              width: '100%',
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: '-0.5px',
              color: 'var(--text)',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              marginBottom: 8,
              fontFamily: 'var(--font)',
              cursor: isOwner ? 'text' : 'default',
            }}
          />

          {/* Meta */}
          <div style={{ color: 'var(--text-subtle)', fontSize: 12, marginBottom: 28 }}>
            {doc.shares?.length > 0 && (
              <span>
                Shared with {doc.shares.map(s => s.shared_with.name).join(', ')}
                {' · '}
              </span>
            )}
            Last edited {new Date(doc.updated_at).toLocaleString('en-IN', {
              day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
            })}
          </div>

          {/* Editor */}
          <EditorContent editor={editor} style={{ minHeight: 400 }} />
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
