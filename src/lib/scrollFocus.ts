/**
 * Bring an element to the top of the screen (below the sticky header, through its scroll-margin),
 * then move keyboard focus to it, or to `focusTarget`, without a second jump. Smooth unless the
 * visitor asked for reduced motion. Used only for the visitor's own actions, never on page load.
 */
export function scrollThenFocus(target: HTMLElement | null, focusTarget?: HTMLElement | null) {
  if (!target) {
    focusTarget?.focus({ preventScroll: true })
    return
  }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  const f = focusTarget === undefined ? target : focusTarget
  f?.focus({ preventScroll: true })
}
