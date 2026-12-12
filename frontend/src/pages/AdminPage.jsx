import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarDays, Download, Ellipsis, Plus, Search, Trash2, Upload, X } from 'lucide-react'
import { getAdminSummary } from '../api/mockApi.js'
import { adminMetrics } from '../db/mockData.js'
import { AdminSidebar, Button, Modal, StatCard, StatusBadge } from '../components/index.jsx'
import { formatDate, formatPrice } from '../utils/format.js'

function AdminHeader({ title, subtitle, action }) {
  return <div className="admin-topbar"><div><span className="eyebrow">EVENTLY / ADMIN</span><h1>{title}</h1><p>{subtitle}</p></div><div className="admin-top-actions">{action}<button className="admin-user"><span className="avatar">AM</span><span>Alex Morgan<small>Administrator</small></span></button></div></div>
}

function EventForm({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(() => initial
    ? { ...initial, date: initial.date ? new Date(new Date(initial.date).getTime() - new Date(initial.date).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '' }
    : { name: '', eventCode: '', category: 'Music & concerts', venue: '', date: '', ticketPrice: '', seatsAvailable: '', description: '' })
  const update = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    onSave({ ...values, ticketPrice: Number(values.ticketPrice), seatsAvailable: Number(values.seatsAvailable), date: values.date || '2027-01-01T19:00' })
  }
  return (
    <form className="admin-event-form" onSubmit={submit}>
      <div className="admin-form-section"><span className="eyebrow">THE BASICS</span><div className="admin-form-grid">
        <label className="form-field"><span>Event name</span><input value={values.name} onChange={update('name')} placeholder="Give it a great name" required /></label>
        <label className="form-field"><span>Event code</span><input value={values.eventCode} onChange={update('eventCode')} placeholder="EVT-1030" required /></label>
        <label className="form-field"><span>Category</span><select value={values.category} onChange={update('category')}><option>Music & concerts</option><option>Technology</option><option>Sports</option><option>Theatre & arts</option><option>Workshops</option><option>Nightlife</option></select></label>
        <label className="form-field"><span>Venue</span><input value={values.venue} onChange={update('venue')} placeholder="Venue and city" required /></label>
        <label className="form-field"><span>Date & time</span><input type="datetime-local" value={values.date} onChange={update('date')} required /></label>
        <label className="form-field"><span>Ticket price (₹)</span><input type="number" min="0" value={values.ticketPrice} onChange={update('ticketPrice')} placeholder="0" required /></label>
        <label className="form-field"><span>Available seats</span><input type="number" min="0" value={values.seatsAvailable} onChange={update('seatsAvailable')} placeholder="0" required /></label>
      </div></div>
      <div className="admin-form-section"><span className="eyebrow">MAKE IT FEEL REAL</span><label className="form-field"><span>Event description</span><textarea rows="4" value={values.description} onChange={update('description')} placeholder="What should people know about this experience?" /></label><label className="upload-field"><input type="file" accept="image/*" /><span className="upload-icon"><Upload size={19} /></span><strong>Drop a poster here, or browse</strong><small>JPG or PNG · Your image stays in this browser preview</small></label></div>
      <div className="admin-form-actions"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit">{initial ? 'Save changes' : 'Publish event'} <ArrowRight size={16} /></Button></div>
    </form>
  )
}

export default function AdminPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [editEvent, setEditEvent] = useState(null)
  const [seatEvent, setSeatEvent] = useState(null)
  const [seatCount, setSeatCount] = useState('')
  const [filter, setFilter] = useState('')
  const [notice, setNotice] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    getAdminSummary().then((summary) => {
      if (active) {
        setEvents(summary.events)
        setBookings(summary.bookings)
        setLoaded(true)
      }
    })
    return () => { active = false }
  }, [])

  const page = location.pathname === '/admin/events' ? 'Manage events'
    : location.pathname === '/admin/new' ? 'Add new event'
      : location.pathname === '/admin/bookings' ? 'Bookings' : 'Overview'
  const upcoming = useMemo(() => events.filter((event) => new Date(event.date) >= new Date()).slice(0, 4), [events])
  const filteredEvents = events.filter((event) => `${event.name} ${event.eventCode} ${event.category}`.toLowerCase().includes(filter.toLowerCase()))

  const saveEvent = (values) => {
    if (editEvent) {
      setEvents((list) => list.map((item) => item.id === editEvent.id ? { ...item, ...values } : item))
      setEditEvent(null)
      setNotice('Event details updated in this preview.')
    } else {
      setEvents((list) => [{ ...values, id: `preview-${Date.now()}`, image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85', city: values.venue.split(',').pop()?.trim() || 'Mumbai', host: 'Evently preview' }, ...list])
      setNotice('Your event is ready in this preview.')
      navigate('/admin/events')
    }
  }

  const content = () => {
    if (!loaded) return <div className="admin-loading"><span className="loading-spinner" />Getting the room ready...</div>
    if (page === 'Add new event') return <><AdminHeader title="Make an event." subtitle="Every great night starts somewhere." /><div className="admin-form-card"><EventForm onSave={saveEvent} onCancel={() => navigate('/admin/events')} /></div></>
    if (page === 'Manage events') return (
      <>
        <AdminHeader title="Your events." subtitle="A little overview of everything you’re putting into the world." action={<Button onClick={() => navigate('/admin/new')}><Plus size={16} /> Add an event</Button>} />
        {notice && <div className="inline-notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}
        <div className="admin-table-card">
          <div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search events..." /></label><span>{filteredEvents.length} events</span><button className="button button-outline"><Download size={15} /> Export</button></div>
          <div className="table-scroll"><table className="admin-table"><thead><tr><th>EVENT</th><th>CODE</th><th>CATEGORY</th><th>DATE</th><th>PRICE</th><th>AVAILABLE</th><th /></tr></thead><tbody>
            {filteredEvents.map((event) => <tr key={event.id}><td><div className="table-event"><img src={event.image} alt="" /><span><strong>{event.name}</strong><small>{event.venue}</small></span></div></td><td className="code-cell">{event.eventCode}</td><td><span className="category-pill">{event.category}</span></td><td>{formatDate(event.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{formatPrice(event.ticketPrice)}</td><td><span className="seat-pill">{event.seatsAvailable} seats</span></td><td><div className="table-row-actions"><button title="Edit event" onClick={() => setEditEvent(event)}><Ellipsis size={18} /></button><button title="Add seats" onClick={() => setSeatEvent(event)}><Plus size={17} /></button><button title="Delete event" onClick={() => { setEvents((list) => list.filter((item) => item.id !== event.id)); setNotice('Event removed from this preview.') }}><Trash2 size={16} /></button></div></td></tr>)}
          </tbody></table></div>
          {!filteredEvents.length && <div className="table-empty">No events match that search.</div>}
        </div>
      </>
    )
    if (page === 'Bookings') return (
      <>
        <AdminHeader title="The people showing up." subtitle="Every ticket is someone looking forward to something." />
        <div className="admin-table-card">
          <div className="table-toolbar"><div><strong>All bookings</strong><p>A quick look at the latest reservations</p></div><button className="button button-outline"><Download size={15} /> Export</button></div>
          <div className="table-scroll"><table className="admin-table"><thead><tr><th>BOOKING</th><th>EVENT</th><th>DATE</th><th>TICKETS</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{bookings.map((item) => <tr key={item.id}><td className="code-cell">{item.id}<small className="table-secondary">{formatDate(item.bookedAt)}</small></td><td><strong>{item.eventName}</strong></td><td>{formatDate(item.eventDate)}</td><td>{item.tickets}</td><td>{formatPrice(item.total)}</td><td><StatusBadge status={item.status} /></td></tr>)}</tbody></table></div>
        </div>
      </>
    )
    return (
      <>
        <AdminHeader title="A good day to make plans." subtitle="Here’s how your events are doing. Looking good." action={<Button onClick={() => navigate('/admin/new')}><Plus size={16} /> New event</Button>} />
        <div className="admin-stat-grid">{adminMetrics.map((metric) => <StatCard key={metric.label} metric={metric} />)}</div>
        <div className="admin-overview-grid">
          <section className="admin-chart-card"><div className="chart-heading"><div><span className="eyebrow">THE MOMENTUM</span><h2>Bookings over time</h2></div><button className="chart-period">Last 7 months <span>⌄</span></button></div><div className="chart-legend"><span><i /> This year</span><span><i /> Last year</span><strong>+18.4% <ArrowUpRight size={14} /></strong></div><div className="chart-area"><div className="chart-y-labels"><span>500</span><span>400</span><span>300</span><span>200</span><span>100</span></div><div className="chart-bars">{[42, 58, 49, 74, 63, 88, 78].map((height, index) => <div className="chart-column" key={index}><div className="chart-bar-pair"><i style={{ height: `${height - 13}%` }} /><i style={{ height: `${height}%` }} /></div><small>{['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index]}</small></div>)}</div></div></section>
          <section className="revenue-card"><span className="eyebrow eyebrow-light">THE BIG PICTURE</span><h2>Revenue</h2><strong>₹18,64,200</strong><span className="revenue-change"><ArrowUpRight size={14} /> 14.6% <small>vs. last month</small></span><div className="revenue-sparkline"><svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-label="Revenue is trending upward"><path d="M0,72 C20,70 28,46 48,55 S82,69 102,44 S130,50 151,36 S180,59 203,34 S226,27 244,34 S276,5 300,12" /></svg></div><span className="revenue-caption">You’re making good things happen.</span></section>
        </div>
        <section className="admin-upcoming"><div className="admin-section-heading"><div><span className="eyebrow">COMING UP</span><h2>On the horizon</h2></div><Link to="/admin/events" className="quiet-link">All events <ArrowRight size={15} /></Link></div><div className="upcoming-admin-grid">{upcoming.map((event) => <article key={event.id} className="upcoming-admin-card"><img src={event.image} alt="" /><div><span className="category-pill">{event.category}</span><h3>{event.name}</h3><p><CalendarDays size={14} />{formatDate(event.date)} <span>·</span> {event.seatsAvailable} spots</p></div><button onClick={() => setEditEvent(event)} aria-label={`Edit ${event.name}`}><ArrowRight size={16} /></button></article>)}</div></section>
        <section className="admin-recent"><div className="admin-section-heading"><div><span className="eyebrow">GOOD COMPANY</span><h2>Recent bookings</h2></div><Link to="/admin/bookings" className="quiet-link">See all bookings <ArrowRight size={15} /></Link></div><div className="admin-table-card"><div className="table-scroll"><table className="admin-table"><thead><tr><th>BOOKING</th><th>EVENT</th><th>BOOKED ON</th><th>TICKETS</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{bookings.slice(0, 3).map((booking) => <tr key={booking.id}><td className="code-cell">{booking.id}</td><td><strong>{booking.eventName}</strong></td><td>{formatDate(booking.bookedAt)}</td><td>{booking.tickets}</td><td>{formatPrice(booking.total)}</td><td><StatusBadge status={booking.status} /></td></tr>)}</tbody></table></div></div></section>
      </>
    )
  }

  return (
    <main className="admin-shell"><AdminSidebar active={page} /><div className="admin-content">{content()}</div>
      {editEvent && <Modal title="A quick tune-up." onClose={() => setEditEvent(null)}><p className="modal-copy">Update the details for {editEvent.name}.</p><EventForm initial={editEvent} onSave={saveEvent} onCancel={() => setEditEvent(null)} /></Modal>}
      {seatEvent && <Modal title="Make a little more room." onClose={() => setSeatEvent(null)}><p className="modal-copy">There are <strong>{seatEvent.seatsAvailable}</strong> seats available for <strong>{seatEvent.name}</strong>.</p><label className="form-field"><span>Additional seats</span><input type="number" min="1" value={seatCount} onChange={(event) => setSeatCount(event.target.value)} placeholder="How many more?" /></label>      <div className="modal-actions"><Button variant="outline" onClick={() => setSeatEvent(null)}>Cancel</Button><Button disabled={!Number.isInteger(Number(seatCount)) || Number(seatCount) < 1} onClick={() => { const additional = Number(seatCount); setEvents((list) => list.map((event) => event.id === seatEvent.id ? { ...event, seatsAvailable: event.seatsAvailable + additional } : event)); setNotice('More room made for this preview.'); setSeatEvent(null); setSeatCount('') }}>Add seats <ArrowRight size={15} /></Button></div></Modal>}
    </main>
  )
}
