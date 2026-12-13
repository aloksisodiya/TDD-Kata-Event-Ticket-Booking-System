import { ArrowDown, CalendarDays, Ticket, Users, Wallet } from 'lucide-react'

const icons = { calendar: CalendarDays, ticket: Ticket, users: Users, wallet: Wallet }

export default function StatCard({ metric }) {
  const Icon = icons[metric.icon] || Ticket
  return (
    <article className="stat-card">
      <span className="stat-icon"><Icon size={19} /></span>
      <span className="stat-label">{metric.label}</span>
      <strong>{metric.value}</strong>
      {metric.change && <span className="stat-change">{metric.change} <ArrowDown className="trend-up" size={13} /></span>}
    </article>
  )
}
