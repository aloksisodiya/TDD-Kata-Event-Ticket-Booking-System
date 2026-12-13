import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronDown, Menu, Search, Ticket, X } from 'lucide-react'

export default function Navbar({ user = null, onLogout = () => {} }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Evently home">
          <span className="brand-mark"><Ticket size={19} strokeWidth={2.3} /></span>
          <span>evently<span className="brand-period">.</span></span>
        </Link>
        <button className="mobile-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${menuOpen ? 'main-nav-open' : ''}`} aria-label="Main navigation">
          <a href="/#explore" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="/#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          {user && <NavLink to="/bookings" onClick={() => setMenuOpen(false)}>My bookings</NavLink>}
        </nav>
        <div className="header-actions">
          <button className="header-search" aria-label="Search events" onClick={() => navigate('/#explore')}>
            <Search size={18} />
          </button>
          {user ? (
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
                <span className="avatar">{user.name?.slice(0, 2).toUpperCase() || 'U'}</span><ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <span className="profile-name">{user.name}</span>
                  <Link to="/bookings" onClick={() => setProfileOpen(false)}>My bookings</Link>
                  {user.role === 'admin' && <Link to="/admin" onClick={() => setProfileOpen(false)}>Admin dashboard</Link>}
                  <button className="profile-logout" onClick={() => { onLogout(); setProfileOpen(false); navigate('/') }}>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="header-login" to="/login">Log in</Link>
              <Link className="button button-primary header-signup" to="/register">Sign up <ArrowRight size={15} /></Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
