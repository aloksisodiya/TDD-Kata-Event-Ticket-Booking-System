import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ChevronDown, MapPin, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { getEvents } from '../api/mockApi.js'
import { categories } from '../db/mockData.js'
import { CategoryCard, EventCard } from '../components/index.jsx'

function EventSkeleton() {
  return <div className="event-skeleton"><div /><span /><span /></div>
}

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [now] = useState(() => Date.now())
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All events')
  const [city, setCity] = useState('Mumbai')
  const [venue, setVenue] = useState('All venues')
  const [dateRange, setDateRange] = useState('Any date')
  const [sortBy, setSortBy] = useState('date')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    let active = true
    getEvents().then((result) => {
      if (active) {
        setEvents(result)
        setLoading(false)
      }
    })
    return () => { active = false }
  }, [])

  const featured = events.find((event) => event.featured)
  const visibleEvents = useMemo(() => {
    const filtered = events.filter((event) => {
      const matchesQuery = `${event.name} ${event.venue} ${event.city} ${event.category}`.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'All events' || event.category === category
      const matchesCity = city === 'Everywhere' || event.city === city
      const matchesVenue = venue === 'All venues' || event.venue === venue
      const daysAhead = dateRange === 'Next 30 days' ? 30 : dateRange === 'Next 90 days' ? 90 : null
      const matchesDate = daysAhead === null || (new Date(event.date) >= new Date(now) && new Date(event.date) <= new Date(now + daysAhead * 24 * 60 * 60 * 1000))
      const matchesPrice = !maxPrice || event.ticketPrice <= Number(maxPrice)
      return matchesQuery && matchesCategory && matchesCity && matchesVenue && matchesDate && matchesPrice
    })
    return filtered.sort((a, b) => sortBy === 'price' ? a.ticketPrice - b.ticketPrice : new Date(a.date) - new Date(b.date))
  }, [category, city, dateRange, events, maxPrice, now, query, sortBy, venue])

  return (
    <>
      <section className="hero">
        <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow eyebrow-light"><Sparkles size={14} /> YOUR CITY, YOUR MOMENTS</span>
            <h1>Find your next<br /><span>“I was there.”</span></h1>
            <p>Good shows. Great people. Stories you’ll tell later.<br className="desktop-break" /> Find something worth stepping out for.</p>
            <form className="hero-search" onSubmit={(event) => {
              event.preventDefault()
              document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' })
            }}>
              <Search size={19} />
              <input aria-label="Search events" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Artists, events, venues..." />
              <span className="search-divider" />
              <MapPin size={17} />
              <select aria-label="Choose location" value={city} onChange={(event) => setCity(event.target.value)}>
                <option>Mumbai</option><option>Everywhere</option>
              </select>
              <button type="submit" aria-label="Search"><ArrowRight size={19} /></button>
            </form>
            <div className="hero-note"><span className="avatar-stack"><i>R</i><i>A</i><i>M</i></span><span><strong>12k+</strong> people found their thing this month</span></div>
          </div>
          {featured && (
            <div className="hero-feature">
              <img src={featured.image} alt="" />
              <div className="hero-feature-overlay" />
              <div className="feature-topline"><span className="live-dot" /> THIS WEEK’S PICK</div>
              <div className="hero-feature-content">
                <span className="feature-category">{featured.category}</span>
                <h2>{featured.name}</h2>
                <p><MapPin size={15} />{featured.venue} <span>·</span> Dec 19</p>
                <a className="feature-cta" href={`/events/${featured.id}`}>Get tickets <ArrowRight size={16} /></a>
              </div>
              <div className="feature-count"><strong>01</strong><span> / 06</span></div>
            </div>
          )}
        </div>
        <div className="hero-bottomline"><span>MADE FOR THE MOMENTS THAT MOVE YOU</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <main>
        <section className="section categories-section" id="categories">
          <div className="section-heading">
            <div><span className="eyebrow">GO WHERE YOU FEEL</span><h2>What are you <em>into?</em></h2></div>
            <button className="quiet-link" onClick={() => setCategory('All events')}>All categories <ArrowRight size={16} /></button>
          </div>
          <div className="category-grid">
            {categories.map((item) => (
              <CategoryCard key={item.label} category={item} active={category === item.label} onClick={() => {
                setCategory(category === item.label ? 'All events' : item.label)
                document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' })
              }} />
            ))}
          </div>
        </section>

        <section className="section explore-section" id="explore">
          <div className="section-heading">
            <div><span className="eyebrow">THE GOOD STUFF</span><h2>On the <em>calendar.</em></h2></div>
            <span className="event-count">{visibleEvents.length} handpicked experiences</span>
          </div>
          <div className="filter-toolbar">
            <label className="filter-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events or venues" /></label>
            <label className="filter-select"><SlidersHorizontal size={16} /><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All events</option>{categories.map((item) => <option key={item.label}>{item.label}</option>)}</select><ChevronDown size={14} /></label>
            <label className="filter-select"><span className="filter-label">Date</span><select value={dateRange} onChange={(event) => setDateRange(event.target.value)}><option>Any date</option><option>Next 30 days</option><option>Next 90 days</option></select><ChevronDown size={14} /></label>
            <label className="filter-select"><span className="filter-label">Venue</span><select value={venue} onChange={(event) => setVenue(event.target.value)}><option>All venues</option>{[...new Set(events.map((event) => event.venue))].map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
            <label className="filter-select"><span className="filter-label">Under</span><select value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}><option value="">Any price</option><option value="1000">₹1,000</option><option value="1500">₹1,500</option><option value="2500">₹2,500</option></select><ChevronDown size={14} /></label>
            <label className="filter-select"><span className="filter-label">Sort</span><select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="date">Date</option><option value="price">Price</option></select><ChevronDown size={14} /></label>
          </div>
          {loading ? (
            <div className="events-grid">{[1, 2, 3].map((item) => <EventSkeleton key={item} />)}</div>
          ) : visibleEvents.length ? (
            <div className="events-grid">{visibleEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
          ) : (
            <div className="empty-state"><span className="empty-icon"><Search size={22} /></span><h3>No plans found. Yet.</h3><p>Try a different search or clear a filter. Your next great story is out there.</p><button className="button button-outline" onClick={() => { setQuery(''); setCategory('All events'); setCity('Everywhere'); setVenue('All venues'); setDateRange('Any date'); setMaxPrice('') }}>Clear filters</button></div>
          )}
          <div className="explore-more"><span>That’s a good start.</span><button className="quiet-link" onClick={() => { setCategory('All events'); setMaxPrice(''); setCity('Everywhere'); setVenue('All venues'); setDateRange('Any date') }}>Show me everything <ArrowRight size={16} /></button></div>
        </section>

        <section className="newsletter">
          <div className="newsletter-spark">✳</div><div><span className="eyebrow eyebrow-light">A LITTLE GOOD IN YOUR INBOX</span><h2>Your weekend called.<br /><em>It has ideas.</em></h2><p>Get the city’s best plans, once a week. No noise, just the good stuff.</p></div>
          <form onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); window.dispatchEvent(new CustomEvent('evently-toast', { detail: 'You’re on the list. Watch your inbox!' })) }}>
            <input type="email" placeholder="Your email address" required aria-label="Email address" /><button type="submit">Count me in <ArrowRight size={16} /></button><small>By subscribing, you agree to occasional good news.</small>
          </form>
        </section>
      </main>
    </>
  )
}
