import { Link } from 'react-router-dom'
import { useSite } from '../lib/site'
import { Reveal } from './Reveal'

const WORDMARKS: Record<string, { src: string; alt: string }> = {
  branding: { src: '/wordmarks/branding.png', alt: 'Branding' },
  packaging: { src: '/wordmarks/package-design.png', alt: 'Package design' },
  package: { src: '/wordmarks/poster-designing.png', alt: 'Poster designing' },
  'video-editing': { src: '/wordmarks/video-editing.png', alt: 'Video editing' },
  'motion-graphics': { src: '/wordmarks/motion-graphics.png', alt: 'Motion graphics' },
  '3d-animation': { src: '/wordmarks/3d-animation.png', alt: '3D animation' },
}

export default function Projects() {
  const { site } = useSite()
  const copy = site.content.projects
  const categories = [...site.categories].sort((a, b) => {
    const aBrand = a.key.toLowerCase() === 'branding'
    const bBrand = b.key.toLowerCase() === 'branding'
    if (aBrand !== bBrand) return aBrand ? -1 : 1
    return a.index.localeCompare(b.index, undefined, { numeric: true })
  })
  const preloadCategoryPage = () => { void import('../pages/CategoryPage') }

  return (
    <section id="projects" className="relative bg-ink py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal>
              <p className="eyebrow">{copy.eyebrow}</p>
            </Reveal>
            <Reveal>
              <h2 className="mt-5">
                <img
                  src="/wordmarks/works.png"
                  alt="Works"
                  width={818}
                  height={372}
                  decoding="async"
                  className="section-title-wordmark section-title-wordmark--works"
                />
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-sm text-[15px] text-white/75">{copy.lead}</p>
          </Reveal>
        </div>

        <div className="project-stack-list mt-14">
          {categories.map((category, index) => {
            const art = WORDMARKS[category.key]
            const surface = index % 2 === 0 ? 'bg-brand-yellow border-white' : 'bg-white border-brand-yellow'
            return (
              <article key={category.key} className="project-stack-item" style={{ zIndex: index + 1 }}>
                <Link
                  to={`/projects/${category.key}`}
                  aria-label={`View ${art?.alt ?? category.title} projects`}
                  onPointerEnter={preloadCategoryPage}
                  onFocus={preloadCategoryPage}
                  onPointerDown={() => { void import('../lib/api').then(({ listWorks }) => listWorks(category.key)).catch(() => undefined) }}
                  className={`project-stack-panel group ${surface}`}
                >
                  {art ? (
                    <img
                      src={art.src}
                      alt={art.alt}
                      loading={index < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="project-stack-wordmark"
                    />
                  ) : (
                    <span className="project-stack-fallback">{category.title}</span>
                  )}
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
