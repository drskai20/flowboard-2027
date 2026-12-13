const MS_PER_DAY = 86_400_000

export type DueTone = 'overdue' | 'today' | 'tomorrow' | 'soon' | 'upcoming' | 'done' | 'none'

export interface DueInfo {
  label: string
  tone: DueTone
  days: number | null
  fullLabel: string | null
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function parseISODate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function isoDaysFromNow(days: number, from = new Date()): string {
  return toISODate(addDays(startOfDay(from), days))
}

export function daysUntil(value: string, from = new Date()): number {
  const target = startOfDay(parseISODate(value))
  const today = startOfDay(from)
  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY)
}

export function formatFullDate(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parseISODate(value))
}

export function formatCalendarDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

/**
 * Human-friendly due-date information used by cards, lists, and counters.
 * Completed tasks always use a muted tone so they never look "overdue".
 */
export function getDueInfo(
  dueDate: string | null,
  options: { completed?: boolean; from?: Date } = {},
): DueInfo {
  if (!dueDate) {
    return { label: 'No due date', tone: 'none', days: null, fullLabel: null }
  }

  const from = options.from ?? new Date()
  const days = daysUntil(dueDate, from)
  const date = parseISODate(dueDate)
  const fullLabel = formatFullDate(dueDate)
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date)
  const monthDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)

  if (options.completed) {
    return { label: monthDay, tone: 'done', days, fullLabel }
  }

  if (days < 0) {
    const overdueDays = Math.abs(days)
    return {
      label: overdueDays === 1 ? '1 day late' : `${overdueDays} days late`,
      tone: 'overdue',
      days,
      fullLabel,
    }
  }

  if (days === 0) {
    return { label: 'Today', tone: 'today', days, fullLabel }
  }

  if (days === 1) {
    return { label: 'Tomorrow', tone: 'tomorrow', days, fullLabel }
  }

  if (days <= 6) {
    return { label: weekday, tone: 'soon', days, fullLabel }
  }

  return {
    label: days <= 300 ? monthDay : `${monthDay}, ${date.getFullYear()}`,
    tone: 'upcoming',
    days,
    fullLabel,
  }
}

export function isDueThisWeek(dueDate: string | null, from = new Date()): boolean {
  if (!dueDate) return false
  const days = daysUntil(dueDate, from)
  return days >= 0 && days <= 7
}

export function timeAgo(value: string, now = new Date()): string {
  const diff = now.getTime() - new Date(value).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 5) return `${weeks}w ago`
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    new Date(value),
  )
}

export function greetingForHour(hour = new Date().getHours()): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function shortWeekday(value: string): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(parseISODate(value))
}
