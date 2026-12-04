import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
import { useSite } from '../lib/site'

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { amount: 0.6, once: true })
  useEffect(() => {
    if (!inView || !ref.current) return
    const counter = animate(0, to, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (value) => {
        if (ref.current) ref.current.textContent = `${Math.round(value)}${suffix}`
      },
    })
    return () => counter.stop()
  }, [inView, to, suffix])
  return <span ref={ref}>0{suffix}</span>
}

export default function About() {
  const { site } = useSite()
  const values = site.profile.values.slice(0, 3)
  const stats = site.profile.stats.slice(0, 3)

  return (
    <section id="about" className="about-poster relative overflow-hidden bg-ink">
      <h2 className="sr-only">About {site.profile.name}</h2>
      <div className="about-poster-layout container-x">
        <div className="about-values" aria-label="Design principles">
          {values.map((value, index) => (
            <div className="about-value" key={value}>
              <span className="about-value-index">0{index + 1}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>

        <div className="about-wordmark-wrap">
          <img
            className="about-wordmark"
            src="/about-wordmark.png"
            alt="Nabeel"
            width="1079"
            height="690"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="about-stats" aria-label="Experience and project statistics">
          {stats.map((stat) => (
            <div className="about-stat" key={stat.label}>
              <p className="about-stat-number"><Counter to={stat.value} suffix={stat.suffix} /></p>
              <p className="about-stat-label">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="about-copy">
          <div className="about-roles">
            {site.profile.roles.map((role, index) => (
              <span key={role} className="about-role">
                {index > 0 && <span className="about-role-dot" aria-hidden="true">·</span>}
                {role}
              </span>
            ))}
          </div>
          <p>{site.profile.about}</p>
        </div>
      </div>
    </section>
  )
}
