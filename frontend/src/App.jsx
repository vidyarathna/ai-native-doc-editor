import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import EditorPage from './pages/EditorPage'

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    // Persist user across page refreshes
    const saved = localStorage.getItem('doccollab_user')
    return saved ? JSON.parse(saved) : null
  })

  function handleLogin(user) {
    localStorage.setItem('doccollab_user', JSON.stringify(user))
    setCurrentUser(user)
  }

  function handleLogout() {
    localStorage.removeItem('doccollab_user')
    setCurrentUser(null)
  }

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />
  }

  return <EditorPage currentUser={currentUser} onLogout={handleLogout} />
}
