import { useLayoutEffect, useRef } from 'react'

/**
 * The sidewall reader: a real tire size, set across the full width, with a line to the name of each part.
 * It teaches one thing the shop needs: where the size is and what to copy. Change the example or the words here.
 */
const SIZE = '225/65R17'
const PARTS = [
  { part: '225', name: 'Width', note: '225 mm across', place: '' },
  { part: '65', name: 'Sidewall height', note: '65% of the width', place: 'has-slash' },
  { part: 'R', name: 'Radial', note: 'The way it is built', place: 'is-below' },
  { part: '17', name: 'Wheel size', note: '17 inches', place: 'is-below is-low' },
]

export function SizeReader() {
  const figure = useRef<HTMLElement>(null)

  // Tell the CSS how wide the line is, before the first paint and whenever that changes.
  useLayoutEffect(() => {
    const el = figure.current
    if (!el) return
    const fit = () => el.style.setProperty('--fit', `${el.clientWidth}px`)
    fit()
    const watch = new ResizeObserver(() => requestAnimationFrame(fit))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  return (
    <figure ref={figure} className="sidewall">
      <dl className="size">
        {PARTS.map((p) => (
          <div key={p.part} className={`size-part ${p.place}`}>
            <dt>
              {p.place === 'has-slash' && (
                <span className="size-slash" aria-hidden="true">
                  /
                </span>
              )}
              {p.part}
            </dt>
            <dd>
              <b>{p.name}</b>
              <span>{p.note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption className="text-[17px] leading-relaxed text-rubber-text md:min-h-[4.25rem] md:max-w-[20rem] md:pt-3 lg:max-w-[26rem] xl:text-[18px]">
        <span className="sr-only">How to read a tire size, for example {SIZE}. </span>
        Yours is molded into the sidewall of the tire. Copy it into the notes when you book.
      </figcaption>
    </figure>
  )
}
