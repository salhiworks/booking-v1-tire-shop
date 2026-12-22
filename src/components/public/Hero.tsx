import { useBusiness, useBusinessIdentity } from '@/hooks/useBusiness'
import { todayStatus } from '@/lib/openStatus'
import { telHref } from '@/lib/links'
import { scrollThenFocus } from '@/lib/scrollFocus'
import { images } from '@/data/images'
import { SizeReader } from './SizeReader'

/** What the shop does and one way to book it, then the sidewall reader and a low band of tread. */
export function Hero() {
  const { hours, blocked, timeZone } = useBusiness()
  const { phone } = useBusinessIdentity()
  const status = todayStatus(hours, blocked, timeZone)
  return (
    <section id="top" aria-labelledby="hero-title" className="rubber scroll-mt-24">
      <div className="wrap pb-8 pt-7 sm:pt-12 lg:pb-12 lg:pt-14">
        <div className="grid grid-cols-1 gap-x-12 gap-y-4 md:gap-y-7 xl:grid-cols-[minmax(0,1fr)_27.5rem] xl:items-end">
          <h1 id="hero-title" className="wide text-[clamp(30px,9.6vw,56px)] leading-[1.02] lg:text-[68px] xl:text-[clamp(54px,5.2vw-12px,72px)]">
            <span className="block">Tire work.</span>
            <span className="block">Time and price up front.</span>
          </h1>
          <div className="md:grid md:grid-cols-2 md:gap-x-10 xl:block">
            <p className="max-w-[34rem] text-[17px] text-rubber-text sm:text-[19px] sm:leading-relaxed">
              Tire changes, flat repairs, rotation and alignment. Pick a job, then pick a time.
            </p>
            <div className="mt-5 md:mt-1 xl:mt-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href="#book"
                  onClick={(e) => {
                    const book = document.getElementById('book')
                    if (!book) return
                    e.preventDefault()
                    scrollThenFocus(book, document.getElementById('book-title'))
                  }}
                  className="btn-primary h-[56px] w-full px-8 text-[17px] sm:w-auto"
                >
                  Book an appointment
                </a>
                {phone && (
                  <a href={telHref(phone)} className="link tnum inline-flex min-h-[44px] items-center text-[17px]">
                    Call {phone}
                  </a>
                )}
              </div>
              {/* The line keeps its height while the hours load, so nothing below it moves. */}
              <p className="tnum mt-1 min-h-[1.6em] text-[16px] text-rubber-muted sm:mt-3">{status}</p>
            </div>
          </div>
        </div>
        <div className="mt-5 lg:mt-8">
          <SizeReader />
        </div>
      </div>
      <img
        src={images.tread.src}
        srcSet={images.tread.srcSet}
        sizes="100vw"
        alt={images.tread.alt}
        width={1920}
        height={640}
        fetchPriority="high"
        className="block h-[150px] w-full object-cover sm:h-[220px] lg:h-[clamp(240px,21vw,400px)]"
      />
    </section>
  )
}
