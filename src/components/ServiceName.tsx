import { formatDuration } from '@/lib/time'

/**
 * Line-break control for appointment names and lengths on narrow screens. The text itself is unchanged
 * (ordinary spaces, so copying and reading it stay exact); only where a line may break is limited:
 * the part after a dash ("— 9 Holes") and every number with its word ("2 h", "30 min") stay together.
 */
export function ServiceName({ name }: { name: string }) {
  const m = name.match(/^(.*\S)\s+([—–-]\s+\S.*)$/)
  if (!m) return <>{name}</>
  return (
    <>
      {m[1]} <span className="whitespace-nowrap">{m[2]}</span>
    </>
  )
}

/** "2 h 30 min" with each number kept next to its unit. */
export function Duration({ minutes }: { minutes: number }) {
  const parts = formatDuration(minutes).match(/\d+ \S+|\S+/g) ?? []
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className="whitespace-nowrap">
          {i ? ' ' : ''}
          {p}
        </span>
      ))}
    </>
  )
}
