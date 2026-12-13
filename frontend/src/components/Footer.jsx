import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'

export default function Footer() {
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
