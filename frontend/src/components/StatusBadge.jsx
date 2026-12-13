export default function StatusBadge({ status }) {
  const confirmed = status === 'Confirmed'
  return <span className={`status-badge ${confirmed ? 'status-confirmed' : 'status-cancelled'}`}><span />{status}</span>
}
