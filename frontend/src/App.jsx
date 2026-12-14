import { BrowserRouter, Link, NavLink, Outlet, Route, Routes } from 'react-router'
import DashboardPage from './pages/DashboardPage.jsx'
import PodcastFormPage from './pages/PodcastFormPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import './App.css'

function AppLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">P</span>
          <span>Podcast<span className="brand-light">Studio</span></span>
        </Link>
        <nav aria-label="Navigasi utama">
          <NavLink end to="/">Koleksi</NavLink>
          <NavLink to="/podcasts/new">Tambah podcast</NavLink>
          <NavLink className="nav-register" to="/register">Daftar akun</NavLink>
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
      <footer className="footer">
        <span>Podcast Studio</span>
        <span>REST API · MongoDB</span>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="podcasts/new" element={<PodcastFormPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

function NotFoundPage() {
  return (
    <section className="empty-state">
      <p className="eyebrow">404 · HALAMAN TIDAK DITEMUKAN</p>
      <h1>Sepertinya tersesat.</h1>
      <Link className="button button-primary" to="/">Kembali ke koleksi</Link>
    </section>
  )
}
