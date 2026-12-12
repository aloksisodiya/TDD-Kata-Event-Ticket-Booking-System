import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Cpu,
  Drama,
  MapPin,
  Menu,
  Music2,
  Palette,
  Search,
  Sparkles,
  Ticket,
  Trophy,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { formatDate, formatPrice } from '../utils/format.js'

const categoryIcons = {
  music: Music2,
  cpu: Cpu,
  trophy: Trophy,
  drama: Drama,
  palette: Palette,
  sparkles: Sparkles,
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button className={`button button-${variant} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Navbar({ loggedIn = false, onLogout = () => {} }) {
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
          {loggedIn && <NavLink to="/bookings" onClick={() => setMenuOpen(false)}>My bookings</NavLink>}
        </nav>
        <div className="header-actions">
          <button className="header-search" aria-label="Search events" onClick={() => navigate('/#explore')}>
            <Search size={18} />
          </button>
          {loggedIn ? (
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
                <span className="avatar">AM</span><ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <span className="profile-name">Alex Morgan</span>
                  <Link to="/bookings" onClick={() => setProfileOpen(false)}>My bookings</Link>
                  <Link to="/admin" onClick={() => setProfileOpen(false)}>Admin preview</Link>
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

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link className="brand brand-light" to="/">
          <span className="brand-mark"><Ticket size={19} /></span><span>evently<span className="brand-period">.</span></span>
        </Link>
        <p>Make room for the moments<br />you’ll remember.</p>
        <div className="footer-links"><a href="/#explore">Explore</a><a href="/#categories">Categories</a><Link to="/bookings">My bookings</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Evently. Made for going out.</span><span>Good things happen offline.</span></div>
    </footer>
  )
}

export function EventCard({ event, featured = false }) {
  return (
    <article className={`event-card ${featured ? 'event-card-featured' : ''}`}>
      <Link to={`/events/${event.id}`} className="event-card-image-link" aria-label={`View ${event.name}`}>
        <img className="event-card-image" src={event.image} alt="" loading="lazy" />
        {event.tag && <span className={`event-tag ${event.tag === 'Almost gone' ? 'event-tag-warm' : ''}`}>{event.tag}</span>}
        <span className="event-image-arrow"><ArrowRight size={17} /></span>
      </Link>
      <div className="event-card-body">
        <div className="event-card-meta"><span>{event.category}</span><span className="event-price">{formatPrice(event.ticketPrice)}<small> / person</small></span></div>
        <h3><Link to={`/events/${event.id}`}>{event.name}</Link></h3>
        <p className="event-place"><MapPin size={14} />{event.venue}</p>
        <div className="event-card-bottom">
          <span><CalendarDays size={14} />{formatDate(event.date, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
          <div className="event-card-actions"><Link className="text-link" to={`/events/${event.id}`}>Details</Link><Link className="card-book-link" to={`/events/${event.id}`}>Book <ArrowRight size={13} /></Link></div>
        </div>
        <div className="event-card-availability"><i />{event.seatsAvailable <= 60 ? `Only ${event.seatsAvailable} left` : `${event.seatsAvailable} spots left`}</div>
      </div>
    </article>
  )
}

export function CategoryCard({ category, active, onClick }) {
  const Icon = categoryIcons[category.icon] || Sparkles
  return (
    <button className={`category-card tone-${category.tone} ${active ? 'category-card-active' : ''}`} onClick={onClick}>
      <span className="category-icon"><Icon size={20} strokeWidth={1.8} /></span>
      <span>{category.label}</span>
      <ArrowRight className="category-arrow" size={15} />
    </button>
  )
}

export function StatusBadge({ status }) {
  const confirmed = status === 'Confirmed'
  return <span className={`status-badge ${confirmed ? 'status-confirmed' : 'status-cancelled'}`}><span />{status}</span>
}

export function FormInput({ label, type = 'text', className = '', ...props }) {
  return (
    <label className={`form-field ${className}`}>
      <span>{label}</span>
      <input type={type} {...props} />
    </label>
  )
}

export function Toast({ message, onClose }) {
  if (!message) return null
  return (
    <div className="toast" role="status">
      <span className="toast-check"><Check size={16} /></span><span>{message}</span>
      <button onClick={onClose} aria-label="Dismiss notification"><X size={16} /></button>
    </div>
  )
}

export function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
        {children}
      </section>
    </div>
  )
}

export function StatCard({ metric }) {
  const icons = { calendar: CalendarDays, ticket: Ticket, users: Users, wallet: Wallet }
  const Icon = icons[metric.icon] || Ticket
  return (
    <article className="stat-card">
      <span className="stat-icon"><Icon size={19} /></span>
      <span className="stat-label">{metric.label}</span>
      <strong>{metric.value}</strong>
      <span className="stat-change">{metric.change} <ArrowDown className="trend-up" size={13} /></span>
    </article>
  )
}

export function AdminSidebar({ active = 'Overview' }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const items = [
    { label: 'Overview', href: '/admin', icon: CalendarDays },
    { label: 'Manage events', href: '/admin/events', icon: Ticket },
    { label: 'Add new event', href: '/admin/new', icon: Sparkles },
    { label: 'Bookings', href: '/admin/bookings', icon: Users },
  ]
  return (
    <>
      <button className="admin-mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu size={18} /> Menu</button>
      <aside className={`admin-sidebar ${mobileOpen ? 'admin-sidebar-open' : ''}`}>
        <Link className="brand brand-light" to="/"><span className="brand-mark"><Ticket size={18} /></span><span>evently<span className="brand-period">.</span></span></Link>
        <span className="sidebar-label">WORKSPACE</span>
        <nav>
          {items.map(({ label, href, icon: Icon }) => (
            <NavLink key={label} to={href} end={href === '/admin'} className={() => `sidebar-link ${active === label ? 'sidebar-link-active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon size={17} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-help"><span className="help-mark">?</span><strong>Need a hand?</strong><p>Our team is here to help you make it happen.</p><a href="mailto:hello@evently.example">Get in touch <ArrowRight size={13} /></a></div>
        <Link className="sidebar-logout" to="/"><X size={16} /> Back to Evently</Link>
      </aside>
    </>
  )
}

export function EventDateLine({ date }) {
  return <span className="event-date-line"><Clock3 size={15} />{formatDate(date, { weekday: 'short', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
}