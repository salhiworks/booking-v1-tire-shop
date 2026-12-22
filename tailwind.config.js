/** @type {import('tailwindcss').Config} */
// Every colour is a token in src/index.css (:root for the public site, html.dash for the dashboard).
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: token('page'),
        paper: token('paper'),
        band: token('band'),
        ink: { DEFAULT: token('ink'), muted: token('ink-muted'), soft: token('ink-soft') },
        primary: { DEFAULT: token('primary'), dark: token('primary-dark'), tint: token('primary-tint') },
        'on-primary': token('on-primary'),
        link: token('link'),
        focus: token('focus'),
        line: token('line'),
        // Borders of inputs and unselected choices: 3:1 or more against the surfaces they sit on.
        control: token('control'),
        rubber: { DEFAULT: token('rubber'), line: token('rubber-line'), text: token('rubber-text'), muted: token('rubber-muted') },
        ok: { DEFAULT: '#2F7A4D', soft: '#E3EFE6', ink: '#1F5A37' },
        danger: { DEFAULT: '#A32727', soft: '#FBECEC' },
        warn: { DEFAULT: '#7F4E00', soft: '#FFF4E0' },
      },
      fontFamily: {
        display: ['"Anybody"', '"Arial Black"', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { lift: '0 2px 4px rgba(0,0,0,0.06), 0 24px 48px -24px rgba(0,0,0,0.3)' },
      maxWidth: { site: '96rem' },
      keyframes: {
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        slidein: { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
      },
      animation: { fade: 'fade 180ms ease-out', slidein: 'slidein 200ms ease-out' },
    },
  },
  plugins: [],
}
