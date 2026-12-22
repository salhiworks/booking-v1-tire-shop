import { Link } from 'react-router-dom'
import { useBusinessIdentity } from '@/hooks/useBusiness'
import { useWeek } from '@/hooks/useWeek'
import { mapsHref, telHref } from '@/lib/links'
import { SITE } from '@/config'
import { BrandMark } from './BrandMark'

/** The name set large, how to reach the shop, the hours in short, and the owner's sign-in. The top edge is a row of tread lugs. */
export function Footer() {
  const { groups } = useWeek()
  const { name, phone, email, address } = useBusinessIdentity()
  const label = name || SITE.fallbackName
  return (
    <footer>
      <div className="lugs" aria-hidden="true" />
      <div className="rubber">
        <div className="wrap pb-8 pt-12 sm:pt-16 lg:pt-20">
          <div className="flex items-center gap-4 sm:gap-6">
            <BrandMark className="h-12 w-12 shrink-0 text-primary sm:h-[72px] sm:w-[72px]" />
            <p className="wide min-w-0 break-words text-[clamp(24px,5.6vw,64px)] leading-[1.05]">{label}</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 text-[17px] sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {address && (
              <p className="max-w-[20rem] [text-wrap:balance]">
                <a href={mapsHref(address)} target="_blank" rel="noreferrer" className="inline-block min-h-[44px] break-words underline-offset-4 hover:underline">
                  {address}
                  <span className="sr-only"> (opens Google Maps in a new tab)</span>
                </a>
              </p>
            )}
            {(phone || email) && (
              <ul className="-mt-2.5">
                {phone && (
                  <li>
                    <a href={telHref(phone)} className="tnum inline-flex min-h-[44px] items-center font-semibold underline-offset-4 hover:underline">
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
            )}
            {groups.length > 0 && (
              <dl className="space-y-2">
                {groups.map((g) => (
                  <div key={g.label}>
                    <dt className="text-rubber-muted">{g.label}</dt>
                    <dd className="tnum">{g.hours}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 border-t border-rubber-line pt-4 text-[15px] text-rubber-muted">
            <p>
              © {new Date().getFullYear()} {label}
            </p>
            <Link to="/admin" className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline">
              Owner sign-in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
