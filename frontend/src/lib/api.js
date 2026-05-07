const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function headers(userId) {
  const h = { 'Content-Type': 'application/json' }
  if (userId) h['X-User-Id'] = String(userId)
  return h
}

async function request(method, path, { userId, body, isFormData } = {}) {
  const opts = {
    method,
    headers: isFormData
      ? userId ? { 'X-User-Id': String(userId) } : {}
      : headers(userId),
  }
  if (body && !isFormData) opts.body = JSON.stringify(body)
  if (body && isFormData) opts.body = body

  const res = await fetch(`${BASE}${path}`, opts)

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  getUsers: () => request('GET', '/auth/users'),

  listDocuments: (userId) => request('GET', '/documents', { userId }),
  getDocument: (id, userId) => request('GET', `/documents/${id}`, { userId }),
  createDocument: (userId, data) => request('POST', '/documents', { userId, body: data }),
  updateDocument: (id, userId, data) => request('PATCH', `/documents/${id}`, { userId, body: data }),
  deleteDocument: (id, userId) => request('DELETE', `/documents/${id}`, { userId }),

  shareDocument: (docId, userId, email) =>
    request('POST', `/documents/${docId}/share`, { userId, body: { email } }),
  revokeShare: (docId, userId, targetUserId) =>
    request('DELETE', `/documents/${docId}/share/${targetUserId}`, { userId }),

  uploadDocument: (userId, file) => {
    const form = new FormData()
    form.append('file', file)
    return request('POST', '/documents/upload', { userId, body: form, isFormData: true })
  },
}
