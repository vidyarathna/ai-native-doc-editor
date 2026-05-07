import { useState, useEffect, useCallback } from 'react'
import { Plus, LogOut, Upload } from 'lucide-react'
import { api } from '../lib/api'
import Sidebar from '../components/Sidebar'
import Editor from '../components/Editor'
import ShareModal from '../components/ShareModal'

export default function EditorPage({ currentUser, onLogout }) {
  const [docs, setDocs] = useState({ owned: [], shared: [] })
  const [activeDocId, setActiveDocId] = useState(null)
  const [activeDoc, setActiveDoc] = useState(null)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [savingStatus, setSavingStatus] = useState('saved') // 'saved' | 'saving' | 'error'

  // Load sidebar list
  const refreshList = useCallback(() => {
    api.listDocuments(currentUser.id).then(setDocs).catch(console.error)
  }, [currentUser.id])

  useEffect(() => { refreshList() }, [refreshList])

  // Load full doc when selection changes
  useEffect(() => {
    if (!activeDocId) { setActiveDoc(null); return }
    setLoadingDoc(true)
    api.getDocument(activeDocId, currentUser.id)
      .then(doc => { setActiveDoc(doc); setLoadingDoc(false) })
      .catch(() => { setLoadingDoc(false) })
  }, [activeDocId, currentUser.id])

  async function handleNewDoc() {
    try {
      const doc = await api.createDocument(currentUser.id, { title: 'Untitled Document', content: '' })
      refreshList()
      setActiveDocId(doc.id)
    } catch (e) {
      console.error(e)
    }
  }

  async function handleSave(content) {
    if (!activeDoc) return
    setSavingStatus('saving')
    try {
      await api.updateDocument(activeDoc.id, currentUser.id, { content })
      setSavingStatus('saved')
      refreshList()
    } catch (e) {
      setSavingStatus('error')
    }
  }

  async function handleTitleChange(title) {
    if (!activeDoc) return
    try {
      await api.updateDocument(activeDoc.id, currentUser.id, { title })
      setActiveDoc(prev => ({ ...prev, title }))
      refreshList()
    } catch (e) {
      console.error(e)
    }
  }

  async function handleDelete() {
    if (!activeDoc) return
    if (!window.confirm(`Delete "${activeDoc.title}"? This can't be undone.`)) return
    try {
      await api.deleteDocument(activeDoc.id, currentUser.id)
      setActiveDocId(null)
      refreshList()
    } catch (e) {
      alert(e.message)
    }
  }

  async function handleUpload(file) {
    try {
      const doc = await api.uploadDocument(currentUser.id, file)
      refreshList()
      setActiveDocId(doc.id)
    } catch (e) {
      alert(e.message)
    }
  }

  const isOwner = activeDoc && activeDoc.owner.id === currentUser.id

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <Sidebar
        docs={docs}
        activeDocId={activeDocId}
        currentUser={currentUser}
        onSelect={setActiveDocId}
        onNew={handleNewDoc}
        onUpload={handleUpload}
        onLogout={onLogout}
      />

      {/* Main area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--surface)' }}>
        {activeDoc ? (
          <>
            <Editor
              key={activeDoc.id}
              doc={activeDoc}
              isOwner={isOwner}
              savingStatus={savingStatus}
              onSave={handleSave}
              onTitleChange={handleTitleChange}
              onDelete={handleDelete}
              onShare={() => setShareModalOpen(true)}
            />
          </>
        ) : (
          <EmptyState onNew={handleNewDoc} onUpload={handleUpload} />
        )}
      </div>

      {shareModalOpen && activeDoc && (
        <ShareModal
          doc={activeDoc}
          currentUser={currentUser}
          onClose={() => { setShareModalOpen(false); setActiveDocId(activeDocId) }}
          onRefresh={() => {
            api.getDocument(activeDoc.id, currentUser.id).then(setActiveDoc)
          }}
        />
      )}
    </div>
  )
}

function EmptyState({ onNew, onUpload }) {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      color: 'var(--text-muted)',
    }}>
      <div style={{
        width: 64,
        height: 64,
        background: 'var(--bg)',
        borderRadius: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Plus size={32} color="var(--text-subtle)" />
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontWeight: 500, color: 'var(--text)', marginBottom: 6 }}>No document selected</p>
        <p style={{ fontSize: 13 }}>Create a new document or pick one from the sidebar</p>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={onNew}
          style={{
            padding: '8px 16px',
            background: 'var(--accent)',
            color: 'white',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            fontFamily: 'var(--font)',
          }}
        >
          New document
        </button>
        <UploadButton onUpload={onUpload} />
      </div>
    </div>
  )
}

function UploadButton({ onUpload }) {
  function handleChange(e) {
    const file = e.target.files[0]
    if (file) { onUpload(file); e.target.value = '' }
  }
  return (
    <label style={{
      padding: '8px 16px',
      border: '1px solid var(--border)',
      borderRadius: 8,
      fontSize: 13,
      fontWeight: 500,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 6,
    }}>
      <Upload size={14} />
      Upload .txt / .md
      <input type="file" accept=".txt,.md" onChange={handleChange} style={{ display: 'none' }} />
    </label>
  )
}
