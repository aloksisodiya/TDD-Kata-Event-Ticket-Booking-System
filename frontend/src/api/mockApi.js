import { bookings, events } from '../db/mockData.js'

export const getEvents = () => Promise.resolve([...events])

export const getEventById = (id) =>
  Promise.resolve(events.find((event) => event.id === id))

export const getBookings = () => Promise.resolve([...bookings])

export const getAdminSummary = () =>
  Promise.resolve({
    events: [...events],
    bookings: [...bookings],
    totalTickets: 3492,
    revenue: 1860000,
  })
