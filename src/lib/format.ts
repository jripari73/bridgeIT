export function formatSalary(min: number | null, max: number | null) {
  if (min === null && max === null) return 'Salary not listed'
  const formatAmount = (amount: number) => `$${Math.round(amount / 1000)}k`
  if (min !== null && max !== null) {
    return `${formatAmount(min)} – ${formatAmount(max)}`
  }
  return `${min === null ? 'Up to' : 'From'} ${formatAmount(min ?? max ?? 0)}`
}

export function formatAge(date: string | null) {
  if (!date) return 'Recently posted'
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000),
  )
  if (days === 0) return 'Today'
  if (days === 1) return '1 day ago'
  return `${days} days ago`
}

export function formatSyncedAt(date: string) {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 60_000),
  )
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  return `${hours} hr${hours === 1 ? '' : 's'} ago`
}
