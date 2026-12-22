import { images } from '@/data/images'

/** What happens at the shop. Plain, honest, and easy for the owner to edit here. */
const LINES = [
  { title: 'Leave the key', body: 'Park by the shop door and hand it in at the desk.' },
  { title: 'Stay or go', body: 'Wait inside, or come back at the time we agree.' },
  { title: 'See it first', body: 'We show you what we found before any extra work.' },
]
const NOTE = 'A flat is repaired only where it can be done safely. The shop decides after looking at the tire.'

export function BeforeYouCome() {
  return (
    <section id="before" aria-labelledby="before-title" className="scroll-mt-16 bg-paper">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative h-[300px] sm:h-[380px] md:h-auto">
          <img
            src={images.hands.src}
            alt={images.hands.alt}
            width={1200}
            height={1388}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[40%_42%] md:object-[35%_50%]"
          />
        </div>
        <div className="px-4 py-14 sm:px-6 md:py-16 md:pl-10 lg:py-28 lg:pl-20 lg:pr-10 2xl:pr-[calc((100vw-96rem)/2+2.5rem)]">
          <h2 id="before-title" className="h-section md:text-[38px] xl:text-[54px]">
            When you arrive
          </h2>
          <ol className="mt-9 lg:mt-12">
            {LINES.map((l) => (
              <li key={l.title} className="border-t-2 border-ink py-6 lg:py-7">
                <h3 className="wide text-[21px] lg:text-[28px]">{l.title}</h3>
                <p className="mt-2 text-[17px] text-ink-muted sm:text-[19px]">{l.body}</p>
              </li>
            ))}
          </ol>
          <p className="border-t-2 border-ink pt-6 text-[16px] text-ink-muted">{NOTE}</p>
        </div>
      </div>
    </section>
  )
}
