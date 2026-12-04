import { motion, useReducedMotion } from 'framer-motion'
import { useSite } from '../lib/site'

const WHITE_LINE = 'M -60 875 C 135 840 228 763 302 631 C 376 500 404 344 465 338 C 521 332 570 468 637 518 C 724 583 801 551 904 539 C 1036 524 1127 572 1236 589 C 1391 613 1514 576 1665 520'
const YELLOW_TOP = 'M -50 570 C 54 510 40 400 97 260 C 150 129 268 201 355 -45'
const YELLOW_BOTTOM = 'M 1650 764 C 1517 770 1457 837 1499 926'

function Curves({ white = false }: { white?: boolean }) {
  const paths = white ? [WHITE_LINE] : [YELLOW_TOP, YELLOW_BOTTOM]
  return (
    <svg
      aria-hidden="true"
      className={`hero-curves ${white ? 'hero-curves--front' : 'hero-curves--back'}`}
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      fill="none"
    >
      {paths.map((path, index) => (
        <g key={`${white ? 'white' : 'yellow'}-${index}`} className={`hero-curve hero-curve--${white ? 'white' : 'yellow'}`}>
          <path d={path} pathLength="1" className="hero-curve-base" />
          <path d={path} pathLength="1" className={`hero-curve-flow ${index ? 'hero-curve-flow--delayed' : ''}`} />
        </g>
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
          alt="Portfolio"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="hero-wordmark block w-full object-contain"
          initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.94, rotate: -1 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <Curves white />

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
