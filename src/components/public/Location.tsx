import { useBusinessIdentity } from '@/hooks/useBusiness'
import { useWeek } from '@/hooks/useWeek'
import { mapsHref, telHref } from '@/lib/links'
import { formatDateKey } from '@/lib/time'
import { images } from '@/data/images'

/** Keeps "7:30" and "AM" on one line. */
const together = (time: string | null) => (time ?? '').replace(' ', '\u00a0')

/** The hours board (seven big rows, today on orange), the next closures, and where the shop is. All from the dashboard. */
export function Location() {
  const { loading, known, days, closures } = useWeek()
  const { address, phone, email } = useBusinessIdentity()
  return (
    <section id="location" aria-labelledby="location-title" className="rubber scroll-mt-16 overflow-x-clip">
      <div className="wrap grid grid-cols-1 gap-x-16 gap-y-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-28">
        <div>
          <h2 id="location-title" className="h-section">
            Hours and location
          </h2>
          {loading ? (
            <div className="mt-9 space-y-1.5 lg:mt-12" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="h-[56px] animate-pulse bg-rubber-line lg:h-[68px]" />
              ))}
            </div>
          ) : !known ? (
            <p className="mt-9 text-[18px] text-rubber-muted">Opening hours will be published soon.</p>
          ) : (
            <table className="mt-9 w-full text-left lg:mt-12">
              <caption className="sr-only">Opening hours, Monday to Sunday, in the business’s local time</caption>
              <tbody>
                {days.map((d) => (
                  <tr key={d.dow} className={`hours-row ${d.isToday ? 'is-today' : d.open ? '' : 'is-closed'}`}>
                    <th scope="row">
                      <span className="wide">{d.name}</span>
                      {d.isToday && <span className="hours-today">Today</span>}
                    </th>
                    <td className="tnum">{d.open ? `${together(d.opens)} – ${together(d.closes)}` : 'Closed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && closures.length > 0 && (
            <div className="mt-10">
              <h3 className="wide text-[19px]">Closed on</h3>
              <ul className="mt-3 text-[17px]">
                {closures.map((b) => (
                  <li key={b.id} className="flex flex-wrap gap-x-4 py-1">
                    <span className="tnum font-semibold">{formatDateKey(b.blocked_date, 'short')}</span>
                    {b.reason && <span className="text-rubber-muted">{b.reason}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-10 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:flex">
          {!loading && (address || phone || email) && (
            <address className="not-italic">
              {address && (
                <>
                  <p className="max-w-[26rem] break-words text-[22px] font-semibold leading-snug lg:text-[26px]">{address}</p>
                  <a href={mapsHref(address)} target="_blank" rel="noreferrer" className="link mt-1 inline-flex min-h-[44px] items-center text-[17px]">
                    Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span>
                  </a>
                </>
              )}
              <ul className="mt-3 text-[18px]">
                {phone && (
                  <li>
                    <a href={telHref(phone)} className="tnum inline-flex min-h-[44px] items-center font-semibold underline-offset-4 hover:underline" aria-label={`Call ${phone}`}>
                      {phone}
                    </a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="inline-flex min-h-[44px] items-center break-all underline-offset-4 hover:underline">
                      {email}
                    </a>
                  </li>
                )}
              </ul>
            </address>
          )}
          {/* The photo runs to the right and bottom edges of the section. Its grey ground holds the place while it loads. */}
          <div className="relative -mx-4 -mb-16 aspect-[16/10] bg-rubber-line sm:-mx-6 sm:-mb-20 md:ml-0 md:aspect-auto md:min-h-[360px] lg:-mb-28 lg:-mr-10 lg:min-h-[420px] lg:flex-1 2xl:mr-[calc((96rem-100vw)/2-2.5rem)]">
            <img
              src={images.tires.src}
              alt={images.tires.alt}
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[50%_60%]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
