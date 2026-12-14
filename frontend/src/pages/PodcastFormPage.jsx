import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { createPodcast } from '../api/client.js'
import { validatePodcast } from '../utils/validation.js'

const INITIAL_FORM = {
  judul: '',
  host: '',
  kategori: '',
  jumlahEpisode: '',
  bahasa: 'Indonesia',
  hostDetail: { bio: '', akunMediaSosial: '' },
}

export default function PodcastFormPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function updateHostDetail(field, value) {
    setForm((current) => ({
      ...current,
      hostDetail: { ...current.hostDetail, [field]: value },
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validatePodcast(form)
    setErrors(validationErrors)
    setMessage('')
    if (Object.keys(validationErrors).length > 0) return

    setSubmitting(true)
    try {
      const payload = {
        judul: form.judul.trim(),
        host: form.host.trim(),
        kategori: form.kategori.trim(),
        bahasa: form.bahasa,
        hostDetail: {
          bio: form.hostDetail.bio.trim(),
          akunMediaSosial: form.hostDetail.akunMediaSosial.trim(),
        },
      }
      if (form.jumlahEpisode !== '') payload.jumlahEpisode = Number(form.jumlahEpisode)
      await createPodcast(payload)
      navigate('/')
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-page">
      <Link className="back-link" to="/">← Kembali ke koleksi</Link>
      <div className="form-heading">
        <p className="eyebrow">KONTEN BARU</p>
        <h1>Tambahkan podcast</h1>
        <p>Lengkapi informasi podcast. Field bertanda * wajib diisi.</p>
      </div>

      {message && <div className="notice notice-error" role="alert">{message}</div>}
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-section">
          <h2>Informasi podcast</h2>
          <label className="field">
            <span>Judul podcast <b>*</b></span>
            <input value={form.judul} onChange={(event) => updateField('judul', event.target.value)} aria-invalid={Boolean(errors.judul)} />
            {errors.judul && <small className="field-error">{errors.judul}</small>}
          </label>
          <div className="field-row">
            <label className="field">
              <span>Nama host <b>*</b></span>
              <input value={form.host} onChange={(event) => updateField('host', event.target.value)} aria-invalid={Boolean(errors.host)} />
              {errors.host && <small className="field-error">{errors.host}</small>}
            </label>
            <label className="field">
              <span>Kategori <b>*</b></span>
              <input value={form.kategori} onChange={(event) => updateField('kategori', event.target.value)} placeholder="Contoh: pendidikan" aria-invalid={Boolean(errors.kategori)} />
              {errors.kategori && <small className="field-error">{errors.kategori}</small>}
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span>Jumlah episode</span>
              <input type="number" min="0" step="1" value={form.jumlahEpisode} onChange={(event) => updateField('jumlahEpisode', event.target.value)} aria-invalid={Boolean(errors.jumlahEpisode)} />
              {errors.jumlahEpisode && <small className="field-error">{errors.jumlahEpisode}</small>}
            </label>
            <label className="field">
              <span>Bahasa</span>
              <select value={form.bahasa} onChange={(event) => updateField('bahasa', event.target.value)}>
                <option>Indonesia</option>
                <option>Inggris</option>
                <option>Lainnya</option>
              </select>
            </label>
          </div>
        </div>

        <div className="form-section">
          <h2>Detail host <span className="subtle-label">embedded</span></h2>
          <p className="section-hint">Detail ini disimpan bersarang di dokumen podcast.</p>
          <label className="field">
            <span>Bio host</span>
            <textarea rows="3" maxLength="500" value={form.hostDetail.bio} onChange={(event) => updateHostDetail('bio', event.target.value)} aria-invalid={Boolean(errors['hostDetail.bio'])} />
            <small className={errors['hostDetail.bio'] ? 'field-error' : 'field-hint'}>{errors['hostDetail.bio'] || `${form.hostDetail.bio.length}/500 karakter`}</small>
          </label>
          <label className="field">
            <span>Akun media sosial</span>
            <input maxLength="100" value={form.hostDetail.akunMediaSosial} onChange={(event) => updateHostDetail('akunMediaSosial', event.target.value)} aria-invalid={Boolean(errors['hostDetail.akunMediaSosial'])} placeholder="@akunhost" />
            {errors['hostDetail.akunMediaSosial'] && <small className="field-error">{errors['hostDetail.akunMediaSosial']}</small>}
          </label>
        </div>

        <div className="form-actions">
          <Link className="button button-quiet" to="/">Batal</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Menyimpan...' : 'Simpan podcast'}
          </button>
        </div>
      </form>
    </div>
  )
}
