import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MapPin, Ticket, X } from 'lucide-react'
import { getBookings } from '../api/mockApi.js'
import { Button, EventDateLine, StatusBadge } from '../components/index.jsx'
import { formatDate, formatPrice } from '../utils/format.js'

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    getBookings().then((result) => {
      if (active) {
        setBookings(result)
        setLoading(false)
      }
    })
    return () => { active = false }
  }, [])

  const cancelBooking = (id) => {
    setBookings((items) => items.map((item) => item.id === id ? { ...item, status: 'Cancelled' } : item))
    setConfirming(null)
    setNotice('Booking cancelled in this preview.')
  }
  const confirmedCount = bookings.filter((booking) => booking.status === 'Confirmed').length
  const totalSpent = bookings.filter((booking) => booking.status === 'Confirmed').reduce((total, booking) => total + booking.total, 0)

  return (
    <main className="bookings-page">
      <div className="dashboard-welcome"><div><span className="eyebrow">YOUR EVENTLY</span><h1>Good plans, <em>Alex.</em></h1><p>Your next favorite memory is already on the calendar.</p></div><div className="member-chip"><span className="avatar avatar-large">AM</span><span><strong>Alex Morgan</strong><small>Member since 2024</small></span></div></div>
      <div className="booking-stats">
        <article><span className="dash-stat-icon"><Ticket size={18} /></span><small>Total bookings</small><strong>{bookings.length}</strong><span>All your plans, in one place</span></article>
        <article><span className="dash-stat-icon dash-icon-green"><CalendarDays size={18} /></span><small>Confirmed</small><strong>{confirmedCount}</strong><span>Good things to look forward to</span></article>
        <article><span className="dash-stat-icon dash-icon-peach"><X size={18} /></span><small>Cancelled</small><strong>{bookings.length - confirmedCount}</strong><span>Plans that changed along the way</span></article>
        <article><span className="dash-stat-icon dash-icon-yellow">₹</span><small>On good times</small><strong>{formatPrice(totalSpent)}</strong><span>Across confirmed bookings</span></article>
      </div>
      <div className="booking-history-heading"><div><span className="eyebrow">THE GOOD TIMES</span><h2>Your bookings</h2></div><Link className="quiet-link" to="/">Find your next thing <ArrowRight size={16} /></Link></div>
      {notice && <div className="inline-notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}
      {loading ? <div className="booking-loading"><span className="loading-spinner" />Gathering your plans...</div> : bookings.length ? (
        <div className="booking-list">{bookings.map((booking) => {
          const canCancel = booking.status === 'Confirmed' && new Date(booking.eventDate) > new Date()
          return (
            <article className={`booking-card ${booking.status === 'Cancelled' ? 'booking-card-cancelled' : ''}`} key={booking.id}>
              <img src={booking.image} alt="" />
              <div className="booking-event-info"><div className="booking-heading-line"><h3>{booking.eventName}</h3><StatusBadge status={booking.status} /></div><div className="booking-meta"><EventDateLine date={booking.eventDate} /><span><MapPin size={14} />{booking.venue}</span></div><div className="booking-id">Booking ID <strong>{booking.id}</strong> <i /> Booked {formatDate(booking.bookedAt)}</div></div>
              <div className="booking-ticket-count"><small>TICKETS</small><strong>{booking.tickets}</strong></div>
              <div className="booking-total"><small>TOTAL PAID</small><strong>{formatPrice(booking.total)}</strong></div>
              <div className="booking-actions"><Link className="button button-outline" to={`/events/${booking.eventId}`}>View details <ArrowRight size={14} /></Link>{canCancel && <button className="cancel-booking" onClick={() => setConfirming(booking.id)}>Cancel booking</button>}</div>
            </article>
          )
        })}</div>
      ) : <div className="empty-state"><span className="empty-icon"><Ticket size={22} /></span><h3>No bookings. No stories (yet).</h3><p>Find something that sounds like you and make a plan.</p><Link className="button button-primary" to="/">Explore events <ArrowRight size={16} /></Link></div>}
      {confirming && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirming(null) }}><section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="cancel-title"><div className="modal-heading"><h2 id="cancel-title">Plans changed?</h2><button className="icon-button" onClick={() => setConfirming(null)} aria-label="Close dialog"><X size={19} /></button></div><p className="modal-copy">This preview will mark your booking as cancelled. No real tickets are affected.</p><div className="modal-actions"><Button variant="outline" onClick={() => setConfirming(null)}>Keep booking</Button><Button variant="danger" onClick={() => cancelBooking(confirming)}>Cancel booking</Button></div></section></div>}
    </main>
  )
}
