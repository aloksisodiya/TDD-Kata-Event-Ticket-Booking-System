import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { formatDate, formatPrice } from '../utils/format.js'

export default function EventCard({ event, featured = false }) {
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
