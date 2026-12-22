/** The mark: a thick ring with one notch. Abstract and decorative: the business name beside it is the real label. */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M26.16 3.09 24.28 8.25A12.5 12.5 0 0 1 28.84 11.16L32.73 7.27A18 18 0 1 1 26.16 3.09ZM20 12.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Z"
      />
    </svg>
  )
}
