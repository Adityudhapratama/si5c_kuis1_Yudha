import { useState } from 'react'
import { Link } from 'react-router'
import { registerUser } from '../api/client.js'
import { validateRegistration } from '../utils/validation.js'

const INITIAL_FORM = {
  profile: { nama: '' },
  account: { email: '', password: '', confirmPassword: '' },
}

export default function RegisterPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [registered, setRegistered] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function updateProfile(field, value) {
    setForm((current) => ({
      ...current,
      profile: { ...current.profile, [field]: value },
    }))
  }

  function updateAccount(field, value) {
    setForm((current) => ({
      ...current,
      account: { ...current.account, [field]: value },
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateRegistration(form)
    setErrors(validationErrors)
    setMessage('')
    setRegistered(false)
    if (Object.keys(validationErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await registerUser({
        profile: { nama: form.profile.nama.trim() },
        email: form.account.email.trim(),
        password: form.account.password,
      })
      setRegistered(true)
      setMessage(`${result.message}: ${result.data.email}`)
      setForm(INITIAL_FORM)
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-page register-page">
      <Link className="back-link" to="/">← Kembali ke koleksi</Link>
      <div className="form-heading">
        <p className="eyebrow">MULAI BERGABUNG</p>
        <h1>Buat akun baru</h1>
        <p>Daftar untuk menjadi bagian dari komunitas Podcast Studio.</p>
      </div>

      {message && (
        <div className={`notice ${registered ? 'notice-success' : 'notice-error'}`} role={registered ? 'status' : 'alert'}>
          {message}
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-section">
          <h2>Profil</h2>
          <label className="field">
            <span>Nama lengkap</span>
            <input
              autoComplete="name"
              maxLength="80"
              value={form.profile.nama}
              onChange={(event) => updateProfile('nama', event.target.value)}
              aria-invalid={Boolean(errors['profile.nama'])}
              aria-describedby={errors['profile.nama'] ? 'name-error' : undefined}
            />
            {errors['profile.nama'] && <small id="name-error" className="field-error">{errors['profile.nama']}</small>}
          </label>
        </div>

        <div className="form-section">
          <h2>Informasi akun</h2>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              maxLength="254"
              value={form.account.email}
              onChange={(event) => updateAccount('email', event.target.value)}
              aria-invalid={Boolean(errors['account.email'])}
              aria-describedby={errors['account.email'] ? 'email-error' : undefined}
            />
            {errors['account.email'] && <small id="email-error" className="field-error">{errors['account.email']}</small>}
          </label>
          <div className="field-row">
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                autoComplete="new-password"
                maxLength="128"
                value={form.account.password}
                onChange={(event) => updateAccount('password', event.target.value)}
                aria-invalid={Boolean(errors['account.password'])}
                aria-describedby={errors['account.password'] ? 'password-error' : 'password-hint'}
              />
              <small id={errors['account.password'] ? 'password-error' : 'password-hint'} className={errors['account.password'] ? 'field-error' : 'field-hint'}>
                {errors['account.password'] || '8-128 karakter, minimal satu huruf dan satu angka.'}
              </small>
            </label>
            <label className="field">
              <span>Konfirmasi password</span>
              <input
                type="password"
                autoComplete="new-password"
                maxLength="128"
                value={form.account.confirmPassword}
                onChange={(event) => updateAccount('confirmPassword', event.target.value)}
                aria-invalid={Boolean(errors['account.confirmPassword'])}
                aria-describedby={errors['account.confirmPassword'] ? 'confirmation-error' : undefined}
              />
              {errors['account.confirmPassword'] && <small id="confirmation-error" className="field-error">{errors['account.confirmPassword']}</small>}
            </label>
          </div>
        </div>

        <div className="form-actions">
          <Link className="button button-quiet" to="/">Batal</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Mendaftarkan...' : 'Daftar akun'}
          </button>
        </div>
      </form>
    </div>
  )
}
