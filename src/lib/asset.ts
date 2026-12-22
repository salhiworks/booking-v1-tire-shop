/** A file in public/, also when the site is served from a sub-folder (Vite's `base`). */
export const asset = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path
