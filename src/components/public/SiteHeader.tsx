import { useEffect, useId, useState } from 'react'
import { Menu, Phone, X } from 'lucide-react'
import { useBusiness, useBusinessIdentity } from '@/hooks/useBusiness'
import { telHref } from '@/lib/links'
import { SITE } from '@/config'
import { BrandMark } from './BrandMark'

const LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#before', label: 'When you arrive' },
  { href: '#location', label: 'Hours and location' },
]

export function SiteHeader() {
  const { setup } = useBusiness()
  const { name, phone } = useBusinessIdentity()
  const [open, setOpen] = useState(false)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="rubber sticky top-0 z-30 border-b border-rubber-line">
      <div className="wrap flex min-h-[64px] items-center justify-between gap-3 py-2 lg:min-h-[72px]">
        {/* The full business name, never cut off: it wraps to a second line on the narrowest phones. */}
        <a href="#top" className="flex min-h-[44px] min-w-0 items-center gap-2.5">
          <BrandMark className="h-9 w-9 shrink-0 text-primary sm:h-10 sm:w-10" />
          {/* A long name uses the font's normal width instead of its widest. */}
          <span className={`wide relative top-[0.08em] min-w-0 break-words text-[16px] leading-[1.15] sm:text-[19px] ${(name ?? '').length > 26 ? '[font-stretch:100%]' : ''}`}>
            {name || (setup === 'loading' ? '' : SITE.fallbackName)}
          </span>
        </a>

        <nav aria-label="Main" className="hidden shrink-0 items-center gap-1 whitespace-nowrap lg:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="inline-flex min-h-[44px] items-center px-3.5 text-[16px] font-medium decoration-primary decoration-2 underline-offset-[6px] hover:underline">
              {l.label}
            </a>
          ))}
          <a href="#book" className="btn-primary ml-3">
            Book an appointment
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-1 lg:hidden">
          {phone && (
            <a href={telHref(phone)} className="btn h-11 w-11 px-0 hover:bg-rubber-line sm:hidden" aria-label={`Call ${phone}`}>
              <Phone size={19} aria-hidden="true" />
            </a>
          )}
          <a href="#book" className="btn-primary hidden px-4 sm:inline-flex">
            Book an appointment
          </a>
          <button
            type="button"
            className="btn h-11 w-11 px-0 hover:bg-rubber-line"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id={menuId} hidden={!open} className="border-t border-rubber-line lg:hidden">
        <nav aria-label="Mobile" className="wrap flex flex-col py-3">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="wide flex min-h-[56px] items-center border-b border-rubber-line text-[18px]"
            >
              {l.label}
            </a>
          ))}
          <a href="#book" onClick={() => setOpen(false)} className="btn-primary mb-2 mt-5 h-[52px] w-full text-[17px]">
            Book an appointment
          </a>
        </nav>
      </div>
    </header>
  )
}
