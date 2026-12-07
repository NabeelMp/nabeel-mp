import { motion } from 'framer-motion'
import { Box, Clapperboard, Layers, Package, PenTool, Sparkles, type LucideIcon } from 'lucide-react'
import { useSite } from '../lib/site'
import { Reveal } from './Reveal'

const ICONS: LucideIcon[] = [Sparkles, PenTool, Layers, Package, Clapperboard, Box]
const ease = [0.16, 1, 0.3, 1] as const

export default function WhatIDo() {
  const { site } = useSite()
  const { services, content } = site
  const c = content.whatIDo
  return (
    <section id="what-i-do" className="relative bg-ink py-24 text-bone sm:py-32">
      <div className="container-x">
        <div className="grid items-end gap-8 border-b border-white/15 pb-12 md:grid-cols-2 md:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow !text-white/55">{c.eyebrow}</p>
            </Reveal>
            <Reveal>
              <h2 className="mt-5">
                <img
                  src="/wordmarks/skills.png"
                  alt="Skills"
                  width={798}
                  height={375}
                  decoding="async"
                  className="section-title-wordmark section-title-wordmark--skills"
                />
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-md text-base leading-relaxed text-white/75 md:ml-auto md:text-lg">{c.lead}</p>
          </Reveal>
        </div>

        <ul className="grid border-l border-t border-white/15 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const Icon = ICONS[i % ICONS.length]
            return (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.36, delay: (i % 3) * 0.025, ease }}
                className="group relative overflow-hidden border-b border-r border-white/15"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-white transition-transform duration-[360ms] ease-out group-hover:scale-y-100" />
                <div className="relative flex h-full min-h-[240px] flex-col p-7 text-white transition-colors duration-[360ms] group-hover:text-ink sm:p-9">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.2em] text-white/50 transition-colors group-hover:text-ink/55">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25 transition-all duration-[360ms] group-hover:rotate-[-12deg] group-hover:border-ember group-hover:bg-ember group-hover:text-onaccent">
                      <Icon size={18} strokeWidth={1.75} />
                    </span>
                  </div>
                  <h3 className="mt-auto pt-10 font-display text-4xl leading-none sm:text-[2.75rem]">{s.title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70 transition-colors group-hover:text-ink/70">{s.text}</p>
                </div>
              </motion.li>
            )
          })}
        </ul>

      </div>
    </section>
  )
}
