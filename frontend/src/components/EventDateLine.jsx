import { Clock3 } from 'lucide-react'
import { formatDate } from '../utils/format.js'

export default function EventDateLine({ date }) {
  return <span className="event-date-line"><Clock3 size={15} />{formatDate(date, { weekday: 'short', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
}
