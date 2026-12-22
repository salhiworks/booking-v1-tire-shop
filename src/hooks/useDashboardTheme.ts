import { useLayoutEffect } from 'react'

/** The dashboard stays light on every site: `html.dash` swaps the colour tokens in index.css. */
export function useDashboardTheme() {
  useLayoutEffect(() => {
    document.documentElement.classList.add('dash')
    return () => document.documentElement.classList.remove('dash')
  }, [])
}
