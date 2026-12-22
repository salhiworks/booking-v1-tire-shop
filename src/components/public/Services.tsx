import { Phone } from 'lucide-react'
import { useBusiness, useBusinessIdentity } from '@/hooks/useBusiness'
import { useBookingIntent } from '@/hooks/useBookingIntent'
import { formatFee } from '@/lib/serviceFacts'
import { telHref } from '@/lib/links'
import { ServiceName } from '@/components/ServiceName'

/** The workshop price board: one black slat per service, the minutes first, then the job, the price and "Book". */
export function Services() {
  const { setup, services } = useBusiness()
  const { phone } = useBusinessIdentity()
  const { requestBooking } = useBookingIntent()

  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-16">
      <div className="wrap py-16 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end">
          <h2 id="services-title" className="h-section">
            How long, how much
          </h2>
          <p className="max-w-[34rem] text-[17px] text-ink-muted md:max-w-none sm:text-[19px] sm:leading-relaxed">
            Minutes are time in the shop. Prices are for the work, not the tires.
          </p>
        </div>
        {setup === 'loading' ? (
          <div className="mt-9 space-y-1.5 lg:mt-12" aria-busy="true">
            <span className="sr-only" role="status">
              Loading the services…
            </span>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="skeleton h-[212px] sm:h-[124px]" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="rubber mt-9 p-6 sm:p-9 lg:mt-12">
            <p className="text-[18px]">
              {setup !== 'ready' ? 'The list of services will appear here soon.' : 'No services are open for online booking right now.'}
            </p>
            {phone && (
              <a href={telHref(phone)} className="btn-primary mt-5">
                <Phone size={16} aria-hidden="true" /> Call {phone} to book
              </a>
            )}
          </div>
        ) : (
          <ul className="mt-9 grid gap-1.5 lg:mt-12">
            {services.map((s) => {
              const price = formatFee(s.price)
              const figures = Boolean(price && /\d/.test(price))
              return (
                <li key={s.id} className="board-row rubber">
                  <p className="board-min">
                    <span className={`board-num ${s.duration_minutes > 99 ? 'is-long' : ''}`}>{s.duration_minutes}</span> min
                  </p>
                  <div className="board-job">
                    <h3 className="wide break-words text-[19px] leading-[1.15] sm:text-[21px] xl:text-[24px]">
                      <ServiceName name={s.name} />
                    </h3>
                    {s.description && <p className="mt-2 max-w-[38rem] text-[16px] leading-normal text-rubber-muted xl:text-[17px]">{s.description}</p>}
                  </div>
                  <p className={`board-price tnum ${figures ? 'text-[28px] xl:text-[34px]' : 'text-[19px] xl:text-[21px]'}`}>{price ?? 'Price on request'}</p>
                  <button type="button" onClick={() => requestBooking({ serviceId: s.id })} className="btn-primary board-book" aria-label={`Book ${s.name}`}>
                    Book
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
