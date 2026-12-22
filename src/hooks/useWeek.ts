import { useMemo } from 'react'
import { useBusiness } from '@/hooks/useBusiness'
import { businessToday, dateKey } from '@/lib/businessTime'
import { formatDbTime, WEEK_ORDER, WEEKDAYS } from '@/lib/time'

/** The week for the public site: one row per day (Monday first), today on the business's clock, and the next closures. */
export function useWeek() {
  const { setup, hours, blocked, timeZone } = useBusiness()
  return useMemo(() => {
    const today = timeZone ? businessToday(timeZone) : null
    const days = WEEK_ORDER.map((dow) => {
      const h = hours.find((x) => x.weekday === dow)
      const start = h?.is_open ? h.start_time : null
      const end = h?.is_open ? h.end_time : null
      const open = Boolean(start && end)
      return {
        dow,
        name: WEEKDAYS[dow],
        open,
        opens: start && end ? formatDbTime(start) : null,
        closes: start && end ? formatDbTime(end) : null,
        /** "HH:MM", for drawings that need the numbers. */
        from: start && end ? start.slice(0, 5) : null,
        to: start && end ? end.slice(0, 5) : null,
        isToday: today ? today.getDay() === dow : false,
      }
    })
    // Days with the same hours, joined: "Tuesday – Friday 9:00 AM – 5:00 PM".
    const groups: { label: string; hours: string }[] = []
    let last: { from: string; to: string; hours: string | null } | null = null
    const push = () => {
      if (last?.hours) groups.push({ label: last.from === last.to ? last.from : `${last.from} – ${last.to}`, hours: last.hours })
    }
    for (const d of days) {
      const text = d.open ? `${d.opens} – ${d.closes}` : null
      if (last && last.hours === text) last.to = d.name
      else {
        push()
        last = { from: d.name, to: d.name, hours: text }
      }
    }
    push()
    // The next few closures, so nobody is surprised by a blocked date.
    let closures: typeof blocked = []
    if (today) {
      const from = dateKey(today)
      const until = dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 60))
      closures = blocked.filter((b) => b.blocked_date >= from && b.blocked_date <= until).slice(0, 4)
    }
    return { loading: setup === 'loading', known: hours.length > 0, days, groups, closures }
  }, [setup, hours, blocked, timeZone])
}
