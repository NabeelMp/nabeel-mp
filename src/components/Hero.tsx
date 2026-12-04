import { motion, useReducedMotion } from 'framer-motion'
import { useSite } from '../lib/site'

const LINES = [
  {
    d: 'M -70 405 C 150 390 150 140 375 168 C 580 194 594 520 812 510 C 1032 500 1105 160 1320 176 C 1460 187 1540 318 1670 292',
    className: 'hero-curve--yellow',
  },
  {
    d: 'M -70 652 C 130 620 190 240 408 263 C 640 286 604 672 840 650 C 1072 628 1088 303 1302 313 C 1448 320 1515 485 1670 470',
    className: 'hero-curve--white hero-curve--delayed',
  },
  {
    d: 'M -70 785 C 145 704 266 815 430 724 C 610 624 667 398 898 430 C 1128 462 1164 750 1382 717 C 1515 696 1570 602 1670 620',
    className: 'hero-curve--yellow hero-curve--slow',
  },
]

function Curves() {
  return (
    <svg aria-hidden="true" className="hero-curves hero-curves--back" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="none">
      {LINES.map((line, index) => (
        <path
          key={index}
          d={line.d}
          pathLength="1"
          className={`hero-curve-base ${line.className}`}
          style={index ? { animationDelay: `${index * 1.25}s` } : undefined}
        />
      ))}
    </svg>
  )
}

export default function Hero() {
  const { site } = useSite()
  const reduceMotion = useReducedMotion()

  return (
    <section id="home" className="hero-identity relative isolate flex min-h-[560px] h-[100svh] items-center justify-center overflow-hidden">
      <Curves />

      <div className="absolute left-1/2 top-[42%] z-10 w-[min(88vw,700px)] -translate-x-1/2 -translate-y-1/2">
        <motion.img
          src="/portfolio-wordmark.png"
          alt="Art Folio"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="hero-wordmark block w-full object-contain"
          initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.94, rotate: -1 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <motion.div
        className="hero-signature absolute inset-x-4 top-[75%] z-20 text-center sm:top-[76%]"
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="hero-name text-[clamp(1.1rem,2.5vw,1.8rem)] uppercase leading-none tracking-[-0.035em] text-brand-yellow">
          {site.hero.name || site.profile.name}
        </h1>
        <p className="mt-2 text-[clamp(.55rem,1vw,.78rem)] font-medium uppercase tracking-[0.12em] text-white/90 sm:tracking-[0.22em]">
          {site.hero.sub || site.profile.roles.join(' | ')}
        </p>
      </motion.div>
    </section>
  )
}
