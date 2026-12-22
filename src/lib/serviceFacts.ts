import type { Service } from '@/types/database'
import { formatPrice } from './time'

/** A price as the public site shows it: 0 reads "No charge"; a missing price is null (shown as "Not listed"). */
export function formatFee(price: number | string | null | undefined): string | null {
  if (price === null || price === undefined || price === '') return null
  const n = Number(price)
  if (!Number.isFinite(n)) return null
  return n === 0 ? 'No charge' : formatPrice(n)
}

/**
 * The hero's facts, read from the active appointments only: the lowest price ("From") and the
 * shortest to longest length ("Length"). Null when there is nothing to show — the line is left out.
 */
export function serviceFacts(services: Service[]): { from: string | null; length: string | null } {
  const prices = services
    .filter((s) => s.price !== null && s.price !== undefined && String(s.price) !== '')
    .map((s) => Number(s.price))
    .filter((n) => Number.isFinite(n) && n >= 0)
  const minutes = services.map((s) => s.duration_minutes).filter((m) => Number.isFinite(m) && m > 0)
  const from = prices.length ? formatFee(Math.min(...prices)) : null
  let length: string | null = null
  if (minutes.length) {
    const lo = Math.min(...minutes)
    const hi = Math.max(...minutes)
    length = lo === hi ? `${lo} min` : `${lo}–${hi} min`
  }
  return { from, length }
}

