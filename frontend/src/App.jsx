import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import Toast from './components/Toast.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './context/useAuth.js'
import AdminPage from './pages/AdminPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import EventDetailsPage from './pages/EventDetailsPage.jsx'
import EventsPage from './pages/EventsPage.jsx'

function RequireAuth({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="page-loading"><span className="loading-spinner" />Checking your account...</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (adminOnly && user.role !== 'admin') {
    return <main className="empty-state page-empty"><h2>Admin access required.</h2><p>Your account does not have permission to access this area.</p><Link className="button button-primary" to="/">Return to events <ArrowRight size={16} /></Link></main>
  }

  return children
}

function AppLayout() {
  const { user, logout } = useAuth()
  const [toastMessage, setToastMessage] = useState('')
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const isAuth = location.pathname === '/login' || location.pathname === '/register'

  useEffect(() => {
    let timeout
    const showToast = (event) => {
      setToastMessage(event.detail)
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => setToastMessage(''), 3500)
    }
    window.addEventListener('evently-toast', showToast)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('evently-toast', showToast)
    }
  }, [])

  return (
    <div className="app-shell">
      {!isAdmin && !isAuth && <Navbar user={user} onLogout={logout} />}
      <Routes>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/bookings" element={<RequireAuth><BookingsPage /></RequireAuth>} />
        <Route path="/admin/*" element={<RequireAuth adminOnly><AdminPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdmin && !isAuth && <Footer />}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  )
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppLayout /></AuthProvider></BrowserRouter>
}