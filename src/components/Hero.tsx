import { useSite } from '../lib/site'

const LINES = [
  {
    d: 'M -80 405 C 150 390 150 140 375 168 C 580 194 594 520 812 510 C 1032 500 1105 160 1320 176 C 1460 187 1540 318 1670 292',
    className: 'hero-curve--yellow',
  },
  {
    d: 'M 1670 292 C 1510 354 1550 580 1350 590 C 1120 600 1070 360 850 370 C 620 380 580 670 350 680 C 160 686 65 620 -80 650',
    className: 'hero-curve--white',
  },
]

function Curves() {
  return (
    <svg aria-hidden="true" className="hero-curves hero-curves--back" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="none">
      {LINES.map((line) => (
        <path key={line.className} d={line.d} pathLength="1" className={`hero-curve-base ${line.className}`} />
      ))}
    </svg>
  )
}

export default function Hero() {
  const { site } = useSite()

  return (
    <section id="home" className="hero-identity relative isolate flex min-h-[560px] h-[100svh] items-center justify-center overflow-hidden">
      <Curves />

      <div className="absolute left-1/2 top-[42%] z-10 w-[min(88vw,700px)] -translate-x-1/2 -translate-y-1/2">
        <img
          src="/portfolio-wordmark.png"
          alt="Art Folio"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="hero-wordmark block w-full object-contain"
        />
      </div>

      <div className="hero-signature absolute inset-x-4 top-[75%] z-20 text-center sm:top-[76%]">
        <h1 className="hero-name text-[clamp(1.1rem,2.5vw,1.8rem)] uppercase leading-none tracking-[-0.035em] text-brand-yellow">
          {site.hero.name || site.profile.name}
        </h1>
        <p className="mx-auto mt-2 max-w-[92vw] text-[clamp(.5rem,1vw,.78rem)] font-medium uppercase leading-relaxed tracking-[0.03em] text-white/90 sm:max-w-none sm:tracking-[0.12em]">
          {site.hero.sub || site.profile.roles.join(' | ')}
        </p>
      </div>
    </section>
  )
}
