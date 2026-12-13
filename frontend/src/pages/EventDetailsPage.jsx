import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, MapPin, Minus, Plus, ShieldCheck, Ticket } from 'lucide-react'
import { api } from '../api/api.js'
import Button from '../components/Button.jsx'
import EventDateLine from '../components/EventDateLine.jsx'
import { useAuth } from '../context/useAuth.js'
import { formatPrice } from '../utils/format.js'

export default function EventDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [loadedEvent, setLoadedEvent] = useState(null)
  const [quantities, setQuantities] = useState({})
  const [bookedId, setBookedId] = useState(null)
  const [booking, setBooking] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [bookingError, setBookingError] = useState('')

  useEffect(() => {
    let active = true
    api.getEvent(id)
      .then((result) => {
        if (active) {
          setLoadError(null)
          setBookingError('')
          setLoadedEvent({ id, event: result })
        }
      })
      .catch((requestError) => { if (active) setLoadError({ id, message: requestError.message }) })
    return () => { active = false }
  }, [id])

  const event = loadedEvent?.id === id ? loadedEvent.event : undefined
  const eventLoadError = loadError?.id === id ? loadError.message : ''
  const booked = bookedId === id
  const quantity = quantities[id] || 1

  if (eventLoadError) return <div className="empty-state page-empty"><span className="empty-icon"><Ticket size={22} /></span><h2>{eventLoadError}</h2><Link className="button button-primary" to="/">Back to explore <ArrowRight size={16} /></Link></div>
  if (!event) return <div className="page-loading"><span className="loading-spinner" />Finding the details...</div>

  const remaining = event.seatsAvailable
  const submitBooking = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }

    setBooking(true)
    setBookingError('')
    try {
      await api.bookTickets(event.id, quantity)
      setLoadedEvent((current) => current?.id === id
        ? { ...current, event: { ...current.event, seatsAvailable: current.event.seatsAvailable - quantity } }
        : current)
      setBookedId(id)
    } catch (requestError) {
      setBookingError(requestError.message)
    } finally {
      setBooking(false)
    }
  }

  return (
    <main className="details-page">
      <div className="details-topbar"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to explore</Link><span>EVENTLY PRESENTS</span></div>
      <div className="details-cover">
        <img src={event.image} alt="" />
        <div className="details-cover-shade" />
        <span className="cover-category">{event.category}</span>
        <div className="cover-copy"><span className="eyebrow eyebrow-light">EVENTLY PRESENTS</span><h1>{event.name}</h1><p><MapPin size={17} />{event.venue}</p></div>
      </div>
      <div className="details-layout">
        <div className="details-main">
          <div className="details-facts"><div><span className="fact-icon"><span className="fact-day">{new Date(event.date).getDate()}</span></span><span><small>WHEN</small><strong><EventDateLine date={event.date} /></strong></span></div><div><span className="fact-icon"><MapPin size={19} /></span><span><small>WHERE</small><strong>{event.venue}</strong></span></div></div>
          <section className="details-description"><span className="eyebrow">THE EXPERIENCE</span><h2>More than a night out.</h2><p>Additional event details are not available yet.</p></section>
          <div className="details-note"><ShieldCheck size={18} /><span><strong>Plans change. Your tickets don’t.</strong><br />Confirmed bookings are stored securely in your Evently account.</span></div>
        </div>
        <aside className="booking-panel">
          <span className="eyebrow">MAKE IT A PLAN</span><h2>Your night starts here.</h2>
          <div className="panel-date"><span className="mini-calendar"><small>{new Date(event.date).toLocaleString('en', { month: 'short' }).toUpperCase()}</small><strong>{new Date(event.date).getDate()}</strong></span><span><strong>{new Date(event.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</strong><small>{new Date(event.date).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })} onwards</small></span></div>
          <div className="panel-availability"><span><i /> {remaining} spots left</span><div className="availability-track"><i /></div></div>
          <div className="ticket-quantity"><span><strong>Tickets</strong><small>₹{event.ticketPrice.toLocaleString('en-IN')} per person</small></span><div className="quantity-control"><button aria-label="Remove a ticket" disabled={quantity <= 1 || booking || booked} onClick={() => setQuantities((current) => ({ ...current, [id]: Math.max(1, quantity - 1) }))}><Minus size={15} /></button><strong>{quantity}</strong><button aria-label="Add a ticket" disabled={quantity >= Math.min(8, remaining) || booking || booked} onClick={() => setQuantities((current) => ({ ...current, [id]: Math.min(8, remaining, quantity + 1) }))}><Plus size={15} /></button></div></div>
          <div className="panel-total"><span>Total</span><strong>{formatPrice(event.ticketPrice * quantity)}</strong></div>
          {bookingError && <p className="form-notice" role="alert">{bookingError}</p>}
          <Button className="book-now-button" disabled={booking || booked || remaining < 1} onClick={submitBooking}>{booked ? <><Check size={17} /> Booking confirmed</> : booking ? 'Booking...' : user ? <>Book tickets <ArrowRight size={16} /></> : <>Sign in to book <ArrowRight size={16} /></>}</Button>
          <p className="booking-disclaimer">Your confirmed booking will appear in your Evently account.</p>
          <div className="panel-secure"><ShieldCheck size={15} /> Secure booking <span>·</span> Instant confirmation</div>
        </aside>
      </div>
    </main>
  )
}
