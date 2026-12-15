import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router'
import { AuthProvider } from './auth/AuthContext.jsx'
import { useAuth } from './auth/useAuth.js'
import DashboardPage from './pages/DashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import PodcastFormPage from './pages/PodcastFormPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import MicrophoneIcon from './components/MicrophoneIcon.jsx'
import './App.css'

function AppLayout() {
  const { user, signOut } = useAuth()
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark"><MicrophoneIcon /></span>
          <span>Podcast<span className="brand-light">Studio</span></span>
        </Link>
        <nav aria-label="Navigasi utama">
          <NavLink end to="/">Koleksi</NavLink>
          {user && <NavLink to="/podcasts/new">Tambah podcast</NavLink>}
          {!user && <NavLink to="/login">Login</NavLink>}
          {!user && <NavLink className="nav-register" to="/register">Daftar akun</NavLink>}
          {user && <span className="nav-user">{user.nama || user.email}</span>}
          {user && <button className="nav-logout" type="button" onClick={signOut}>Keluar</button>}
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
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<RequireAuth><DashboardPage /></RequireAuth>} />
            <Route path="podcasts/new" element={<RequireAuth><PodcastFormPage /></RequireAuth>} />
            <Route path="podcasts/:id/edit" element={<RequireAuth><PodcastFormPage /></RequireAuth>} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />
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
