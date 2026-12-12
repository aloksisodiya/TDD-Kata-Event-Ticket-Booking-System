import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Navbar, Toast } from './components/index.jsx'
import AdminPage from './pages/AdminPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import EventDetailsPage from './pages/EventDetailsPage.jsx'
import EventsPage from './pages/EventsPage.jsx'

function AppLayout() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const isAuth = location.pathname === '/login' || location.pathname === '/register'

  useEffect(() => {
    const showToast = (event) => {
      setToastMessage(event.detail)
      window.setTimeout(() => setToastMessage(''), 3500)
    }
    window.addEventListener('evently-toast', showToast)
    return () => window.removeEventListener('evently-toast', showToast)
  }, [])

  return (
    <div className="app-shell">
      {!isAdmin && !isAuth && <Navbar loggedIn={loggedIn} onLogout={() => setLoggedIn(false)} />}
      <Routes>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/login" element={<AuthPage onLogin={() => setLoggedIn(true)} />} />
        <Route path="/register" element={<AuthPage onLogin={() => setLoggedIn(true)} />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdmin && !isAuth && <Footer />}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  )
}

export default function App() {
  return <BrowserRouter><AppLayout /></BrowserRouter>
}