import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, MapPin, Minus, Plus, ShieldCheck, Ticket } from 'lucide-react'
import { getEventById } from '../api/mockApi.js'
import { Button, EventDateLine } from '../components/index.jsx'
import { formatPrice } from '../utils/format.js'

export default function EventDetailsPage() {
  const { id } = useParams()
  const [event, setEvent] = useState(undefined)
  const [quantity, setQuantity] = useState(1)
  const [booked, setBooked] = useState(false)

  useEffect(() => {
    getEventById(id).then(setEvent)
  }, [id])

  if (event === undefined) return <div className="page-loading"><span className="loading-spinner" />Finding the details...</div>
  if (!event) return <div className="empty-state page-empty"><span className="empty-icon"><Ticket size={22} /></span><h2>We can’t find that event.</h2><Link className="button button-primary" to="/">Back to explore <ArrowRight size={16} /></Link></div>

  const remaining = Math.max(0, event.seatsAvailable - 20)
  return (
    <main className="details-page">
      <div className="details-topbar"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to explore</Link><span>EVENTLY PRESENTS</span></div>
      <div className="details-cover">
        <img src={event.image} alt="" />
        <div className="details-cover-shade" />
        <span className="cover-category">{event.category}</span>
        <div className="cover-copy"><span className="eyebrow eyebrow-light">{event.host} PRESENTS</span><h1>{event.name}</h1><p><MapPin size={17} />{event.venue}, {event.city}</p></div>
      </div>
      <div className="details-layout">
        <div className="details-main">
          <div className="details-facts"><div><span className="fact-icon"><span className="fact-day">{new Date(event.date).getDate()}</span></span><span><small>WHEN</small><strong><EventDateLine date={event.date} /></strong></span></div><div><span className="fact-icon"><MapPin size={19} /></span><span><small>WHERE</small><strong>{event.venue}<small className="fact-sub">{event.city}, India</small></strong></span></div></div>
          <section className="details-description"><span className="eyebrow">THE EXPERIENCE</span><h2>More than a night out.</h2><p>{event.description}</p><p>Come as you are, bring your favorite people, and let the rest take care of itself. Doors open 60 minutes before the event starts.</p></section>
          <section className="organizer-card"><span className="organizer-avatar">{event.host.slice(0, 1)}</span><div><small>PUT TOGETHER BY</small><strong>{event.host}</strong><p>Independent creators. Unforgettable gatherings.</p></div><button className="button button-outline">View organizer</button></section>
          <div className="details-note"><ShieldCheck size={18} /><span><strong>Plans change. Your tickets don’t.</strong><br />Tickets are securely held in your Evently account after checkout.</span></div>
        </div>
        <aside className="booking-panel">
          <span className="eyebrow">MAKE IT A PLAN</span><h2>Your night starts here.</h2>
          <div className="panel-date"><span className="mini-calendar"><small>{new Date(event.date).toLocaleString('en', { month: 'short' }).toUpperCase()}</small><strong>{new Date(event.date).getDate()}</strong></span><span><strong>{new Date(event.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</strong><small>{new Date(event.date).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })} onwards</small></span></div>
          <div className="panel-availability"><span><i /> {remaining} spots left</span><div className="availability-track"><i /></div></div>
          <div className="ticket-quantity"><span><strong>Tickets</strong><small>₹{event.ticketPrice.toLocaleString('en-IN')} per person</small></span><div className="quantity-control"><button aria-label="Remove a ticket" disabled={quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><strong>{quantity}</strong><button aria-label="Add a ticket" disabled={quantity >= 8} onClick={() => setQuantity(Math.min(8, quantity + 1))}><Plus size={15} /></button></div></div>
          <div className="panel-total"><span>Total</span><strong>{formatPrice(event.ticketPrice * quantity)}</strong></div>
          <Button className="book-now-button" onClick={() => setBooked(true)}>{booked ? <><Check size={17} /> You’re on the list</> : <>Book tickets <ArrowRight size={16} /></>}</Button>
          <p className="booking-disclaimer">No payment needed for this preview. This is a demo booking.</p>
          <div className="panel-secure"><ShieldCheck size={15} /> Secure checkout <span>·</span> Instant confirmation</div>
        </aside>
      </div>
    </main>
  )
}
