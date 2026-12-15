import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { loginUser } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'

export default function LoginPage() {
  const { user, signIn } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const destination = location.state?.from?.pathname || '/'

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const result = await loginUser({ email: email.trim(), password })
      signIn(result.data.token, result.data.user)
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-page auth-page">
      <div className="form-heading">
        <p className="eyebrow">SELAMAT DATANG KEMBALI</p>
        <h1>Masuk ke akun</h1>
        <p>Login diperlukan untuk membuka koleksi dan mengelola podcast.</p>
      </div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-section">
          <label className="field">
            <span>Email</span>
            <input type="email" autoComplete="email" required maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" autoComplete="current-password" required maxLength="128" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
        </div>
        <div className="form-actions">
          <Link className="button button-quiet" to="/register">Buat akun</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Memeriksa...' : 'Login'}
          </button>
        </div>
      </form>
    </div>
  )
}
