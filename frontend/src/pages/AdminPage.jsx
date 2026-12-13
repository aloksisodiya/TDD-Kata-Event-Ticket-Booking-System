import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarDays, Download, Ellipsis, Plus, Search, Trash2, X } from 'lucide-react'
import { api } from '../api/api.js'
import AdminSidebar from '../components/AdminSidebar.jsx'
import Button from '../components/Button.jsx'
import Modal from '../components/Modal.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/useAuth.js'
import { formatDate, formatPrice } from '../utils/format.js'

function AdminHeader({ title, subtitle, action, user }) {
  return <div className="admin-topbar"><div><span className="eyebrow">EVENTLY / ADMIN</span><h1>{title}</h1><p>{subtitle}</p></div><div className="admin-top-actions">{action}<div className="admin-user"><span className="avatar">{user?.name?.slice(0, 2).toUpperCase()}</span><span>{user?.name}<small>Administrator</small></span></div></div></div>
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((value) => {
    const text = String(value ?? '')
    const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text
    return `"${safeText.replace(/"/g, '""')}"`
  }).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function EventForm({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(() => initial
    ? { ...initial, category: initial.categoryValue, date: initial.date ? new Date(new Date(initial.date).getTime() - new Date(initial.date).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '' }
    : { name: '', eventCode: '', category: 'concert', venue: '', date: '', ticketPrice: '', seatsAvailable: '' })
  const update = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    onSave({ ...values, ticketPrice: Number(values.ticketPrice), seatsAvailable: Number(values.seatsAvailable), date: values.date })
  }
  return (
    <form className="admin-event-form" onSubmit={submit}>
      <div className="admin-form-section"><span className="eyebrow">THE BASICS</span><div className="admin-form-grid">
        <label className="form-field"><span>Event name</span><input value={values.name} onChange={update('name')} placeholder="Give it a great name" required /></label>
        <label className="form-field"><span>Event code</span><input value={values.eventCode} onChange={update('eventCode')} placeholder="EVT-1030" required /></label>
        <label className="form-field"><span>Category</span><select value={values.category} onChange={update('category')}><option value="concert">Concerts</option><option value="conference">Conferences</option><option value="sports">Sports</option><option value="theatre">Theatre</option></select></label>
        <label className="form-field"><span>Venue</span><input value={values.venue} onChange={update('venue')} placeholder="Venue and city" required /></label>
        <label className="form-field"><span>Date & time</span><input type="datetime-local" value={values.date} onChange={update('date')} required /></label>
        <label className="form-field"><span>Ticket price (₹)</span><input type="number" min="0" value={values.ticketPrice} onChange={update('ticketPrice')} placeholder="0" required /></label>
        {!initial && <label className="form-field"><span>Available seats</span><input type="number" min="0" value={values.seatsAvailable} onChange={update('seatsAvailable')} placeholder="0" required /></label>}
      </div></div>
      <p className="admin-form-note">Event posters and descriptions are not supported by the current event API.</p>
      <div className="admin-form-actions"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit">{initial ? 'Save changes' : 'Publish event'} <ArrowRight size={16} /></Button></div>
    </form>
  )
}

export default function AdminPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [editEvent, setEditEvent] = useState(null)
  const [seatEvent, setSeatEvent] = useState(null)
  const [seatCount, setSeatCount] = useState('')
  const [filter, setFilter] = useState('')
  const [notice, setNotice] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.getAdminEvents(), api.getAdminBookings()])
      .then(([eventResult, bookingResult]) => {
        if (active) {
          setEvents(eventResult.events)
          setBookings(bookingResult.bookings)
        }
      })
      .catch((error) => { if (active) setLoadError(error.message) })
      .finally(() => { if (active) setLoaded(true) })
    return () => { active = false }
  }, [])

  const page = location.pathname === '/admin/events' ? 'Manage events'
    : location.pathname === '/admin/new' ? 'Add new event'
      : location.pathname === '/admin/bookings' ? 'Bookings' : 'Overview'
  const upcoming = useMemo(() => events.filter((event) => new Date(event.date) >= new Date()).slice(0, 4), [events])
  const filteredEvents = events.filter((event) => `${event.name} ${event.eventCode} ${event.category}`.toLowerCase().includes(filter.toLowerCase()))
  const confirmedBookings = bookings.filter((booking) => booking.status === 'Confirmed')
  const totalTickets = confirmedBookings.reduce((total, booking) => total + booking.tickets, 0)
  const revenue = confirmedBookings.reduce((total, booking) => total + booking.total, 0)
  const adminMetrics = [
    { label: 'Total events', value: events.length, icon: 'calendar' },
    { label: 'Total bookings', value: bookings.length, icon: 'ticket' },
    { label: 'Tickets sold', value: totalTickets, icon: 'users' },
    { label: 'Booking value', value: formatPrice(revenue), icon: 'wallet' },
  ]

  const saveEvent = async (values) => {
    setNotice('')
    try {
      const { name, eventCode, category, venue, date, ticketPrice, seatsAvailable } = values
      const payload = { name, eventCode, category, venue, date, ticketPrice }
      const event = editEvent
        ? await api.updateEvent(editEvent.id, payload)
        : await api.createEvent({ ...payload, seatsAvailable })

      if (editEvent) {
        setEvents((list) => list.map((item) => item.id === event.id ? event : item))
        setEditEvent(null)
        setNotice('Event details updated.')
      } else {
        setEvents((list) => [...list, event].sort((a, b) => new Date(a.date) - new Date(b.date)))
        setNotice('Event published.')
        navigate('/admin/events')
      }
    } catch (error) {
      setNotice(error.message)
    }
  }

  const deleteEvent = async (event) => {
    if (!window.confirm(`Delete "${event.name}"?`)) return
    try {
      await api.deleteEvent(event.id)
      setEvents((list) => list.filter((item) => item.id !== event.id))
      setNotice('Event deleted.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  const addEventSeats = async () => {
    const additional = Number(seatCount)
    try {
      const updatedEvent = await api.addSeats(seatEvent.id, additional)
      setEvents((list) => list.map((event) => event.id === updatedEvent.id ? updatedEvent : event))
      setSeatEvent(null)
      setSeatCount('')
      setNotice('Event seats updated.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  const content = () => {
    if (!loaded) return <div className="admin-loading"><span className="loading-spinner" />Getting the room ready...</div>
    if (loadError) return <div className="empty-state"><h2>Admin data couldn’t be loaded.</h2><p>{loadError}</p><Button variant="outline" onClick={() => window.location.reload()}>Reload</Button></div>
    if (page === 'Add new event') return <><AdminHeader user={user} title="Make an event." subtitle="Every great night starts somewhere." />{notice && <div className="inline-notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}<div className="admin-form-card"><EventForm onSave={saveEvent} onCancel={() => navigate('/admin/events')} /></div></>
    if (page === 'Manage events') return (
      <>
        <AdminHeader user={user} title="Your events." subtitle="A little overview of everything you’re putting into the world." action={<Button onClick={() => navigate('/admin/new')}><Plus size={16} /> Add an event</Button>} />
        {notice && <div className="inline-notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}
        <div className="admin-table-card">
          <div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search events..." /></label><span>{filteredEvents.length} events</span><button className="button button-outline" onClick={() => downloadCsv('evently-events.csv', [['Event', 'Code', 'Category', 'Venue', 'Date', 'Ticket price', 'Available seats'], ...filteredEvents.map((event) => [event.name, event.eventCode, event.category, event.venue, event.date, event.ticketPrice, event.seatsAvailable])])}><Download size={15} /> Export</button></div>
          <div className="table-scroll"><table className="admin-table"><thead><tr><th>EVENT</th><th>CODE</th><th>CATEGORY</th><th>DATE</th><th>PRICE</th><th>AVAILABLE</th><th /></tr></thead><tbody>
            {filteredEvents.map((event) => <tr key={event.id}><td><div className="table-event"><img src={event.image} alt="" /><span><strong>{event.name}</strong><small>{event.venue}</small></span></div></td><td className="code-cell">{event.eventCode}</td><td><span className="category-pill">{event.category}</span></td><td>{formatDate(event.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{formatPrice(event.ticketPrice)}</td><td><span className="seat-pill">{event.seatsAvailable} seats</span></td><td><div className="table-row-actions"><button title="Edit event" onClick={() => setEditEvent(event)}><Ellipsis size={18} /></button><button title="Add seats" onClick={() => setSeatEvent(event)}><Plus size={17} /></button><button title="Delete event" onClick={() => deleteEvent(event)}><Trash2 size={16} /></button></div></td></tr>)}
          </tbody></table></div>
          {!filteredEvents.length && <div className="table-empty">No events match that search.</div>}
        </div>
      </>
    )
    if (page === 'Bookings') return (
      <>
        <AdminHeader user={user} title="The people showing up." subtitle="Every ticket is someone looking forward to something." />
        <div className="admin-table-card">
          <div className="table-toolbar"><div><strong>All bookings</strong><p>A quick look at the latest reservations</p></div><button className="button button-outline" onClick={() => downloadCsv('evently-bookings.csv', [['Booking ID', 'Customer', 'Email', 'Event', 'Booked on', 'Event date', 'Tickets', 'Total', 'Status'], ...bookings.map((item) => [item.id, item.userName, item.userEmail, item.eventName, item.bookedAt, item.eventDate, item.tickets, item.total, item.status])])}><Download size={15} /> Export</button></div>
          <div className="table-scroll"><table className="admin-table"><thead><tr><th>BOOKING</th><th>CUSTOMER</th><th>EVENT</th><th>DATE</th><th>TICKETS</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{bookings.map((item) => <tr key={item.id}><td className="code-cell">{item.id}<small className="table-secondary">{formatDate(item.bookedAt)}</small></td><td><strong>{item.userName}</strong><small className="table-secondary">{item.userEmail}</small></td><td><strong>{item.eventName}</strong></td><td>{formatDate(item.eventDate)}</td><td>{item.tickets}</td><td>{formatPrice(item.total)}</td><td><StatusBadge status={item.status} /></td></tr>)}</tbody></table></div>
        </div>
      </>
    )
    return (
      <>
        <AdminHeader user={user} title="A good day to make plans." subtitle="Here’s how your events are doing." action={<Button onClick={() => navigate('/admin/new')}><Plus size={16} /> New event</Button>} />
        <div className="admin-stat-grid">{adminMetrics.map((metric) => <StatCard key={metric.label} metric={metric} />)}</div>
        <div className="admin-overview-grid">
          <section className="admin-chart-card"><div className="chart-heading"><div><span className="eyebrow">BOOKING STATUS</span><h2>Reservations</h2></div></div><div className="booking-stats"><article><small>Confirmed</small><strong>{confirmedBookings.length}</strong><span>Active reservations</span></article><article><small>Cancelled</small><strong>{bookings.length - confirmedBookings.length}</strong><span>Cancelled reservations</span></article></div></section>
          <section className="revenue-card"><span className="eyebrow eyebrow-light">CONFIRMED BOOKINGS</span><h2>Booking value</h2><strong>{formatPrice(revenue)}</strong><span className="revenue-caption">Total value of confirmed bookings.</span></section>
        </div>
        <section className="admin-upcoming"><div className="admin-section-heading"><div><span className="eyebrow">COMING UP</span><h2>On the horizon</h2></div><Link to="/admin/events" className="quiet-link">All events <ArrowRight size={15} /></Link></div><div className="upcoming-admin-grid">{upcoming.map((event) => <article key={event.id} className="upcoming-admin-card"><img src={event.image} alt="" /><div><span className="category-pill">{event.category}</span><h3>{event.name}</h3><p><CalendarDays size={14} />{formatDate(event.date)} <span>·</span> {event.seatsAvailable} spots</p></div><button onClick={() => setEditEvent(event)} aria-label={`Edit ${event.name}`}><ArrowRight size={16} /></button></article>)}</div></section>
        <section className="admin-recent"><div className="admin-section-heading"><div><span className="eyebrow">GOOD COMPANY</span><h2>Recent bookings</h2></div><Link to="/admin/bookings" className="quiet-link">See all bookings <ArrowRight size={15} /></Link></div><div className="admin-table-card"><div className="table-scroll"><table className="admin-table"><thead><tr><th>BOOKING</th><th>EVENT</th><th>BOOKED ON</th><th>TICKETS</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{bookings.slice(0, 3).map((booking) => <tr key={booking.id}><td className="code-cell">{booking.id}</td><td><strong>{booking.eventName}</strong></td><td>{formatDate(booking.bookedAt)}</td><td>{booking.tickets}</td><td>{formatPrice(booking.total)}</td><td><StatusBadge status={booking.status} /></td></tr>)}</tbody></table></div></div></section>
      </>
    )
  }

  return (
    <main className="admin-shell"><AdminSidebar active={page} /><div className="admin-content">{content()}</div>
      {editEvent && <Modal title="A quick tune-up." onClose={() => setEditEvent(null)}><p className="modal-copy">Update the details for {editEvent.name}.</p><EventForm initial={editEvent} onSave={saveEvent} onCancel={() => setEditEvent(null)} /></Modal>}
      {seatEvent && <Modal title="Make a little more room." onClose={() => setSeatEvent(null)}><p className="modal-copy">There are <strong>{seatEvent.seatsAvailable}</strong> seats available for <strong>{seatEvent.name}</strong>.</p><label className="form-field"><span>Additional seats</span><input type="number" min="1" step="1" value={seatCount} onChange={(event) => setSeatCount(event.target.value)} placeholder="How many more?" /></label><div className="modal-actions"><Button variant="outline" onClick={() => setSeatEvent(null)}>Cancel</Button><Button disabled={!Number.isInteger(Number(seatCount)) || Number(seatCount) < 1} onClick={addEventSeats}>Add seats <ArrowRight size={15} /></Button></div></Modal>}
    </main>
  )
}
