/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        tall: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        hand: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Palette driven by CSS variables (see src/index.css) so it can flip
        // between the dark and light themes at runtime.
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        coal: 'rgb(var(--c-coal) / <alpha-value>)',
        ash: 'rgb(var(--c-ash) / <alpha-value>)',
        bone: 'rgb(var(--c-bone) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        onaccent: 'rgb(var(--c-onaccent) / <alpha-value>)',
        ember: '#f4e11b',
        lime: '#f4e11b',
        'brand-blue': '#0035ad',
        'brand-yellow': '#f4e11b',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        marquee: 'marquee var(--marquee-duration, 45s) linear infinite',
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
