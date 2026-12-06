import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useSite } from '../lib/site'
import { BehanceIcon, InstagramIcon, WhatsAppIcon } from './BrandIcons'
import { scrollToId } from '../lib/scroll'

const year = new Date().getFullYear()

export default function Contact() {
  const { site } = useSite()
  const { contact, profile, footer, content } = site
  const copy = content.contact
  const recipients = contact.emails.map((email) => email.trim()).filter(Boolean)
  const composeParams = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: recipients.join(','),
    su: "Let's build something remarkable",
    body: 'Hi Nabeel,\n\nI would love to talk about a project.\n\n',
  })
  const gmailComposeUrl = `https://mail.google.com/mail/?${composeParams.toString()}`
  const whatsappUrl = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(
    'Hi Nabeel! I saw your portfolio and would love to talk.',
  )}`
  const socials = [
    { label: 'WhatsApp', href: whatsappUrl, Icon: WhatsAppIcon },
    { label: 'Instagram', href: `https://www.instagram.com/${contact.instagram}/`, Icon: InstagramIcon },
    { label: 'Behance', href: `https://www.behance.net/${contact.behance}`, Icon: BehanceIcon },
  ]

  return (
    <section id="contact" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      <div className="container-x relative z-10 flex flex-1 flex-col items-center justify-center py-24 text-center sm:py-28">
        <p className="eyebrow mb-5">{copy.eyebrow}</p>
        <h2 className="sr-only">Let's talk</h2>
        <img
          src="/lets-talk-wordmark.png"
          alt="Let's talk!"
          width="1552"
          height="501"
          loading="lazy"
          decoding="async"
          className="h-auto max-h-[34svh] w-[min(92vw,1040px)] object-contain"
        />

        <p className="mx-auto mt-7 max-w-md text-[12px] leading-relaxed text-white sm:mt-9 sm:text-[13px]">
          {copy.lead}
        </p>

        <motion.a
          href={gmailComposeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${copy.ctaLabel} — opens Gmail compose addressed to ${recipients.join(' and ')}`}
          whileHover={{ y: -2, scale: 1.025 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="group relative mt-5 inline-flex items-center gap-3 overflow-hidden rounded-xl bg-ember py-2 pl-5 pr-2 text-onaccent shadow-[0_5px_0_rgb(0_53_173_/_35%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:mt-6 sm:py-2.5 sm:pl-6 sm:pr-2.5"
        >
          <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
          <span className="relative font-display text-xl sm:text-2xl">{copy.ctaLabel}</span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-transform duration-200 group-hover:rotate-45 sm:h-10 sm:w-10">
            <ArrowUpRight size={19} />
          </span>
        </motion.a>

        <div className="mt-4 flex flex-col items-center gap-1 text-[11px] text-white/75 sm:mt-5 sm:flex-row sm:gap-3 sm:text-xs">
          {recipients.map((email, index) => (
            <span key={email} className="flex items-center gap-3">
              {index > 0 && <span className="hidden h-1 w-1 rounded-full bg-white/70 sm:block" />}
              <a href={`mailto:${email}`} className="transition-colors duration-200 hover:text-ember">
                {email}
              </a>
            </span>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-4 sm:mt-10">
          {socials.map(({ label, href, Icon }) => (
            <motion.a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              title={label}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white transition-colors duration-200 hover:border-ember hover:bg-ember hover:text-ink sm:h-11 sm:w-11"
            >
              <Icon size={18} />
            </motion.a>
          ))}
        </div>
      </div>

      <footer className="container-x relative grid grid-cols-1 items-center gap-3 border-t border-white/10 py-5 text-center text-[9px] uppercase tracking-[0.22em] text-white/45 sm:grid-cols-3 sm:py-6 sm:text-left">
        <span>© {year} {profile.name}</span>
        <span className="font-display text-lg tracking-[0.1em] text-white sm:text-center">{footer.tagline}</span>
        <span className="flex items-center justify-center sm:justify-end">
          {footer.showBackToTop && (
            <button onClick={() => scrollToId('home', 460)} className="uppercase transition-colors duration-200 hover:text-ember">
              {footer.backToTopLabel}
            </button>
          )}
        </span>
      </footer>
    </section>
  )
}
