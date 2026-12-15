import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { deletePodcast, getPodcasts } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'
import MicrophoneIcon from '../components/MicrophoneIcon.jsx'

const EMPTY_FILTERS = { kategori: '', judul: '', host: '', bahasa: '' }
const PAGE_SIZE = 8

export default function DashboardPage() {
  const { user } = useAuth()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState('createdAt')
  const [order, setOrder] = useState('desc')
  const [reload, setReload] = useState(0)
  const [podcasts, setPodcasts] = useState([])
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState('')

  useEffect(() => {
    let active = true
    getPodcasts({ ...appliedFilters, page, limit: PAGE_SIZE, sort, order })
      .then((result) => {
        if (!active) return
        setPodcasts(result.data)
        setPagination(result.pagination)
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [appliedFilters, page, sort, order, reload])

  function applyFilters(event) {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    setAppliedFilters({ ...filters })
  }

  function changePage(nextPage) {
    setLoading(true)
    setPage(nextPage)
  }

  async function handleDelete(podcast) {
    if (!window.confirm(`Hapus podcast “${podcast.judul}”? Tindakan ini tidak dapat dibatalkan.`)) return
    setDeletingId(podcast._id)
    setError('')
    try {
      await deletePodcast(podcast._id)
      setReload((current) => current + 1)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">RUANG DENGAR ANDA</p>
          <h1>Temukan cerita<br />di setiap episode.</h1>
          <p className="hero-copy">Jelajahi koleksi podcast dan kelola konten audio dalam satu tempat.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="sound-wave wave-one" />
          <span className="sound-wave wave-two" />
          <span className="sound-wave wave-three" />
          <span className="hero-disc"><MicrophoneIcon /></span>
        </div>
      </section>

      <section className="section-heading">
        <div>
          <p className="eyebrow">KATALOG</p>
          <h2>Podcast pilihan</h2>
        </div>
        <Link className="button button-primary" to="/podcasts/new">＋ Tambah podcast</Link>
      </section>

      <form className="filter-panel" onSubmit={applyFilters}>
        <label>
          <span>Judul</span>
          <input value={filters.judul} onChange={(event) => setFilters({ ...filters, judul: event.target.value })} placeholder="Cari judul..." />
        </label>
        <label>
          <span>Host</span>
          <input value={filters.host} onChange={(event) => setFilters({ ...filters, host: event.target.value })} placeholder="Nama host..." />
        </label>
        <label>
          <span>Kategori</span>
          <input value={filters.kategori} onChange={(event) => setFilters({ ...filters, kategori: event.target.value })} placeholder="Contoh: pendidikan" />
        </label>
        <label>
          <span>Bahasa</span>
          <input value={filters.bahasa} onChange={(event) => setFilters({ ...filters, bahasa: event.target.value })} placeholder="Contoh: Indonesia" />
        </label>
        <button className="button button-dark" type="submit">Terapkan filter</button>
      </form>

      <div className="list-toolbar">
        <p>{pagination.total} podcast ditemukan</p>
        <div className="sort-controls">
          <label>
            <span>Urutkan</span>
            <select value={sort} onChange={(event) => { setLoading(true); setSort(event.target.value) }}>
              <option value="createdAt">Terbaru</option>
              <option value="judul">Judul</option>
              <option value="host">Host</option>
              <option value="jumlahEpisode">Jumlah episode</option>
              <option value="bahasa">Bahasa</option>
            </select>
          </label>
          <button
            className="button button-quiet"
            type="button"
            onClick={() => { setLoading(true); setOrder(order === 'asc' ? 'desc' : 'asc') }}
            aria-label={`Urutan ${order === 'asc' ? 'menaik' : 'menurun'}, ubah urutan`}
          >
            {order === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {loading ? (
        <div className="loading-state" role="status">Memuat koleksi podcast...</div>
      ) : podcasts.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"><MicrophoneIcon /></span>
          <h3>Belum ada podcast di sini</h3>
          <p>Ubah filter pencarian atau tambahkan podcast pertama Anda.</p>
          <Link className="button button-primary" to="/podcasts/new">Tambah podcast</Link>
        </div>
      ) : (
        <div className="podcast-grid">
          {podcasts.map((podcast) => (
            <article className="podcast-card" key={podcast._id}>
              <div className="podcast-cover">
                <MicrophoneIcon />
                <span className="category-chip">{podcast.kategori?.nama || 'Umum'}</span>
              </div>
              <div className="podcast-card-body">
                <p className="eyebrow">{podcast.bahasa || 'Indonesia'} · {podcast.jumlahEpisode ?? 0} episode</p>
                <h3>{podcast.judul}</h3>
                <p className="host-name">Dipandu {podcast.host}</p>
                {podcast.hostDetail?.bio && <p className="host-bio">{podcast.hostDetail.bio}</p>}
                <div className="podcast-actions">
                  <Link className="button button-quiet" to={`/podcasts/${podcast._id}/edit`}>Edit</Link>
                  {user?.role === 'admin' && (
                    <button className="button button-danger" type="button" disabled={deletingId === podcast._id} onClick={() => handleDelete(podcast)}>
                      {deletingId === podcast._id ? 'Menghapus...' : 'Hapus'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="pagination">
        <button className="button button-quiet" type="button" disabled={page <= 1 || loading} onClick={() => changePage(page - 1)}>← Sebelumnya</button>
        <span>Halaman {page} dari {Math.max(pagination.totalPages, 1)}</span>
        <button className="button button-quiet" type="button" disabled={page >= pagination.totalPages || loading} onClick={() => changePage(page + 1)}>Berikutnya →</button>
      </div>
      <button className="refresh-link" type="button" onClick={() => { setLoading(true); setReload(reload + 1) }}>Muat ulang data</button>
    </div>
  )
}
