import type { AppointmentStatus } from '@/types/database'

const STYLE: Record<AppointmentStatus, { label: string; cls: string; dot: string }> = {
  pending: { label: 'Pending', cls: 'bg-warn-soft text-warn', dot: 'bg-warn' },
  confirmed: { label: 'Confirmed', cls: 'bg-primary-tint text-link', dot: 'bg-primary' },
  completed: { label: 'Completed', cls: 'bg-ok-soft text-ok-ink', dot: 'bg-ok-ink' },
  cancelled: { label: 'Cancelled', cls: 'bg-band text-ink-muted', dot: 'bg-ink-soft' },
}

export const STATUS_LABEL = (s: AppointmentStatus) => STYLE[s]?.label ?? s

/** Status in words as well as colour. */
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const s = STYLE[status] ?? STYLE.pending
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-bold ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  )
}
