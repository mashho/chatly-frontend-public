import { useCallback, useEffect, useState } from 'react'
import AuthPage from './components/AuthPage'
import ChatDashboard from './components/ChatDashboard'
import { apiRequest } from './api'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let isCurrent = true

    apiRequest('/api/auth/me')
      .then(({ user: currentUser }) => {
        if (isCurrent) setUser(currentUser)
      })
      .catch((error) => {
        if (isCurrent && error.status !== 401) {
          setAuthError(error.message)
        }
      })
      .finally(() => {
        if (isCurrent) setIsCheckingSession(false)
      })

    return () => {
      isCurrent = false
    }
  }, [])

  async function authenticate(credentials, mode) {
    setAuthError('')
    const { user: authenticatedUser } = await apiRequest(`/api/auth/${mode}`, {
      method: 'POST',
      body: credentials,
    })
    setUser(authenticatedUser)
  }

  async function logout() {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    setUser(null)
    setAuthMode('login')
  }

  const handleSessionExpired = useCallback(() => {
    setUser(null)
    setAuthMode('login')
  }, [])

  function changeAuthMode(mode) {
    setAuthMode(mode)
    setAuthError('')
  }

  if (isCheckingSession) {
    return (
      <main className="auth-page">
        <section className="auth-card" role="status">Checking your session…</section>
      </main>
    )
  }

  if (!user) {
    return (
      <AuthPage
        mode={authMode}
        errorMessage={authError}
        onModeChange={changeAuthMode}
        onAuthenticate={authenticate}
      />
    )
  }

  return (
    <ChatDashboard
      user={user}
      onLogout={logout}
      onSessionExpired={handleSessionExpired}
    />
  )
}

export default App
