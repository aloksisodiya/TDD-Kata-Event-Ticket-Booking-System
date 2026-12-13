const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const TOKEN_KEY = 'evently-token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token, remember = true) {
  clearToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

async function request(path, { method = 'GET', body, authenticated = true } = {}) {
  const headers = {}
  const token = getToken()

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (authenticated && token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    cache: 'no-store',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 401 && authenticated && token) {
      clearToken()
      window.dispatchEvent(new Event('evently-session-expired'))
    }
    throw new Error(result.message || `Request failed (${response.status})`)
  }

  return result
}

function queryString(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value)
    }
  })
  return query.size ? `?${query}` : ''
}

const categoryLabels = {
  concert: 'Concerts',
  conference: 'Conferences',
  sports: 'Sports',
  theatre: 'Theatre',
}

const categoryImages = {
  concert: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=85',
  conference: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=85',
  sports: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=85',
  theatre: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=85',
}

export function formatEvent(event) {
  const categoryValue = event.category
  return {
    ...event,
    id: event._id,
    categoryValue,
    category: categoryLabels[categoryValue] || categoryValue,
    image: categoryImages[categoryValue],
  }
}

export function formatBooking(booking) {
  const event = booking.event && typeof booking.event === 'object' ? booking.event : null
  return {
    ...booking,
    id: booking._id,
    eventId: event?._id,
    eventName: event?.name || 'Event unavailable',
    eventDate: event?.date,
    venue: event?.venue || 'Venue unavailable',
    image: categoryImages[event?.category] || categoryImages.concert,
    total: booking.totalPrice,
    bookedAt: booking.bookingDate,
    status: booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled',
    userName: booking.user?.name,
    userEmail: booking.user?.email,
  }
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body, authenticated: false }),
  login: (body) => request('/auth/login', { method: 'POST', body, authenticated: false }),
  me: () => request('/auth/me'),

  getEvents: async (filters = {}) => {
    const hasFilters = Object.values(filters).some((value) => value !== '' && value !== undefined && value !== null)
    const result = await request(`/events${hasFilters ? '/search' : ''}${queryString({ limit: 100, ...filters })}`, { authenticated: false })
    return { ...result.data, events: result.data.events.map(formatEvent) }
  },
  getAdminEvents: async () => {
    const result = await request('/events/admin?limit=100')
    return { ...result.data, events: result.data.events.map(formatEvent) }
  },
  getEvent: async (id) => formatEvent((await request(`/events/${encodeURIComponent(id)}`, { authenticated: false })).data),
  createEvent: async (body) => formatEvent((await request('/events', { method: 'POST', body })).data),
  updateEvent: async (id, body) => formatEvent((await request(`/events/${encodeURIComponent(id)}`, { method: 'PUT', body })).data),
  deleteEvent: (id) => request(`/events/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  addSeats: async (id, seats) => formatEvent((await request(`/events/${encodeURIComponent(id)}/add-seats`, { method: 'POST', body: { seats } })).data),

  bookTickets: async (id, tickets) => formatBooking((await request(`/events/${encodeURIComponent(id)}/book`, { method: 'POST', body: { tickets } })).data),
  getMyBookings: async () => {
    const result = await request('/bookings/me?limit=100')
    return { ...result.data, bookings: result.data.bookings.map(formatBooking) }
  },
  cancelBooking: async (id) => formatBooking((await request(`/bookings/${encodeURIComponent(id)}/cancel`, { method: 'POST' })).data),
  getAdminBookings: async () => {
    const result = await request('/bookings/admin?limit=100')
    return { ...result.data, bookings: result.data.bookings.map(formatBooking) }
  },
}
