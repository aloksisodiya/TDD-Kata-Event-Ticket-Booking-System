export const formatDate = (date, options = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  if (!date || Number.isNaN(new Date(date).getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', options).format(new Date(date))
}

export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
