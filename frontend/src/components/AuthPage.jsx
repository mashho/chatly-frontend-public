import { useState } from 'react'
import Icon from './Icon'

function AuthPage({ mode, errorMessage, onModeChange, onAuthenticate }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isRegister = mode === 'register'

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setIsSubmitting(true)

    try {
      const credentials = { email: email.trim(), password }
      if (isRegister) credentials.name = name.trim()
      await onAuthenticate(credentials, isRegister ? 'register' : 'login')
    } catch (error) {
      setFormError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark"><Icon name="spark" size={19} /></span>
          <span>chatly</span>
        </div>

        <div className="auth-heading">
          <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p>
            {isRegister
              ? 'Sign up to start a conversation.'
              : 'Log in to continue to your conversations.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Name
              <input
                type="text"
                autoComplete="name"
                placeholder="Your name"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="Enter your password"
              minLength={isRegister ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {(formError || errorMessage) && (
          <p className="auth-error" role="alert">{formError || errorMessage}</p>
          )}
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setFormError('')
              onModeChange(isRegister ? 'login' : 'register')
            }}
          >
            {isRegister ? 'Log in' : 'Sign up'}
          </button>
        </p>
        <p className="auth-note">
          Your conversations are saved to your account.
        </p>
      </section>
    </main>
  )
}

export default AuthPage
