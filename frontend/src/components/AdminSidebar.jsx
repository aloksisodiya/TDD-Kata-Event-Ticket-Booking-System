import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarDays, Menu, Sparkles, Ticket, Users, X } from 'lucide-react'
import { useAuth } from '../context/useAuth.js'

const items = [
  { label: 'Overview', href: '/admin', icon: CalendarDays },
  { label: 'Manage events', href: '/admin/events', icon: Ticket },
  { label: 'Add new event', href: '/admin/new', icon: Sparkles },
  { label: 'Bookings', href: '/admin/bookings', icon: Users },
]

export default function AdminSidebar({ active = 'Overview' }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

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
        <button className="sidebar-logout" onClick={() => { logout(); navigate('/') }}><X size={16} /> Log out</button>
      </aside>
    </>
  )
}
