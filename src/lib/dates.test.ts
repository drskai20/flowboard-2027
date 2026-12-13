import { describe, expect, it } from 'vitest'
import {
  addDays,
  daysUntil,
  formatFullDate,
  getDueInfo,
  greetingForHour,
  isDueThisWeek,
  isoDaysFromNow,
  parseISODate,
  shortWeekday,
  startOfDay,
  timeAgo,
  toISODate,
} from './dates'

const FROM = new Date(2026, 5, 15, 10, 30)

describe('date helpers', () => {
  it('parses and formats local ISO dates without timezone drift', () => {
    const parsed = parseISODate('2026-06-15')
    expect(parsed.getFullYear()).toBe(2026)
    expect(parsed.getMonth()).toBe(5)
    expect(parsed.getDate()).toBe(15)
    expect(toISODate(parsed)).toBe('2026-06-15')
  })

  it('startOfDay strips time', () => {
    expect(startOfDay(new Date(2026, 5, 15, 23, 59)).getHours()).toBe(0)
  })

  it('addDays crosses month boundaries', () => {
    expect(toISODate(addDays(new Date(2026, 5, 30), 2))).toBe('2026-07-02')
    expect(toISODate(addDays(new Date(2026, 0, 1), -1))).toBe('2025-12-31')
  })

  it('isoDaysFromNow is relative to a provided date', () => {
    expect(isoDaysFromNow(0, FROM)).toBe('2026-06-15')
    expect(isoDaysFromNow(3, FROM)).toBe('2026-06-18')
    expect(isoDaysFromNow(-2, FROM)).toBe('2026-06-13')
  })

  it('daysUntil ignores time of day', () => {
    expect(daysUntil('2026-06-15', FROM)).toBe(0)
    expect(daysUntil('2026-06-18', FROM)).toBe(3)
    expect(daysUntil('2026-06-12', FROM)).toBe(-3)
  })
})

describe('getDueInfo', () => {
  it('handles no due date', () => {
    expect(getDueInfo(null, { from: FROM })).toEqual({
      label: 'No due date',
      tone: 'none',
      days: null,
      fullLabel: null,
    })
  })

  it('labels overdue dates', () => {
    expect(getDueInfo('2026-06-14', { from: FROM })).toMatchObject({
      label: '1 day late',
      tone: 'overdue',
      days: -1,
    })
    expect(getDueInfo('2026-06-11', { from: FROM })).toMatchObject({
      label: '4 days late',
      tone: 'overdue',
    })
  })

  it('labels today and tomorrow', () => {
    expect(getDueInfo('2026-06-15', { from: FROM })).toMatchObject({
      label: 'Today',
      tone: 'today',
      days: 0,
    })
    expect(getDueInfo('2026-06-16', { from: FROM })).toMatchObject({
      label: 'Tomorrow',
      tone: 'tomorrow',
    })
  })

  it('uses a weekday within the next week', () => {
    expect(getDueInfo('2026-06-18', { from: FROM })).toMatchObject({
      label: 'Thu',
      tone: 'soon',
      days: 3,
    })
  })

  it('uses a short month/day for later dates', () => {
    expect(getDueInfo('2026-06-25', { from: FROM })).toMatchObject({
      label: 'Jun 25',
      tone: 'upcoming',
    })
  })

  it('adds the year for dates far in the future', () => {
    expect(getDueInfo('2027-08-02', { from: FROM }).label).toBe('Aug 2, 2027')
  })

  it('always shows the month/day and a done tone for completed tasks', () => {
    expect(getDueInfo('2026-06-20', { completed: true, from: FROM })).toEqual({
      label: 'Jun 20',
      tone: 'done',
      days: 5,
      fullLabel: 'Sat, Jun 20, 2026',
    })
  })

  it('formats a full label', () => {
    expect(formatFullDate('2026-06-18')).toBe('Thu, Jun 18, 2026')
    expect(shortWeekday('2026-06-18')).toBe('Thu')
  })
})

describe('isDueThisWeek', () => {
  it('includes today through seven days out', () => {
    expect(isDueThisWeek('2026-06-15', FROM)).toBe(true)
    expect(isDueThisWeek('2026-06-22', FROM)).toBe(true)
    expect(isDueThisWeek('2026-06-23', FROM)).toBe(false)
    expect(isDueThisWeek('2026-06-14', FROM)).toBe(false)
    expect(isDueThisWeek(null, FROM)).toBe(false)
  })
})

describe('timeAgo', () => {
  it('formats recent times', () => {
    const now = new Date('2026-06-15T12:00:00.000Z')
    expect(timeAgo('2026-06-15T11:59:40.000Z', now)).toBe('Just now')
    expect(timeAgo('2026-06-15T11:30:00.000Z', now)).toBe('30m ago')
    expect(timeAgo('2026-06-15T09:00:00.000Z', now)).toBe('3h ago')
    expect(timeAgo('2026-06-13T12:00:00.000Z', now)).toBe('2d ago')
    expect(timeAgo('2026-06-02T12:00:00.000Z', now)).toBe('1w ago')
    expect(timeAgo('2026-04-01T12:00:00.000Z', now)).toBe('Apr 1')
  })
})

describe('greetingForHour', () => {
  it('greets each part of the day', () => {
    expect(greetingForHour(0)).toBe('Good morning')
    expect(greetingForHour(11)).toBe('Good morning')
    expect(greetingForHour(12)).toBe('Good afternoon')
    expect(greetingForHour(17)).toBe('Good afternoon')
    expect(greetingForHour(18)).toBe('Good evening')
    expect(greetingForHour(23)).toBe('Good evening')
  })
})
