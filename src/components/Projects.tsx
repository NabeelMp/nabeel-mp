import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { listWorkPreviews, subscribeToWorks } from '../lib/api'
import { useSite } from '../lib/site'
import type { Category, WorkPreview } from '../lib/types'
import { Reveal } from './Reveal'

const WORDMARKS: Record<string, { src: string; alt: string }> = {
  branding: { src: '/wordmarks/branding.png', alt: 'Branding' },
  packaging: { src: '/wordmarks/package-design.png', alt: 'Package design' },
  package: { src: '/wordmarks/poster-designing.png', alt: 'Poster designing' },
  'video-editing': { src: '/wordmarks/video-editing.png', alt: 'Video editing' },
  'motion-graphics': { src: '/wordmarks/motion-graphics.png', alt: 'Motion graphics' },
  '3d-animation': { src: '/wordmarks/3d-animation.png', alt: '3D animation' },
}

function ProjectStackItem({
  category,
  index,
  art,
  previewRevision,
}: {
  category: Category
  index: number
  art?: { src: string; alt: string }
  previewRevision: number
}) {
  const cardRef = useRef<HTMLElement>(null)
  const [previews, setPreviews] = useState<WorkPreview[]>([])
  const surface = index % 2 === 0 ? 'bg-brand-yellow border-white' : 'bg-white border-brand-yellow'

  useEffect(() => {
    const element = cardRef.current
    if (!element) return
    let active = true
    let observer: IntersectionObserver | undefined
    const loadPreviews = () => {
      void listWorkPreviews(category.key, 3)
        .then((rows) => { if (active) setPreviews(rows) })
        .catch((error) => console.warn(`Could not load ${category.title} previews:`, error))
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect()
          loadPreviews()
        }
      }, { rootMargin: '220px' })
      observer.observe(element)
    } else {
      loadPreviews()
    }

    return () => {
      active = false
      observer?.disconnect()
    }
  }, [category.key, category.title, previewRevision])

  const preloadCategoryPage = () => { void import('../pages/CategoryPage') }

  return (
    <article ref={cardRef} className="project-stack-item" style={{ zIndex: index + 1 }}>
      <Link
        to={`/projects/${category.key}`}
        aria-label={`View ${art?.alt ?? category.title} projects`}
        onPointerEnter={preloadCategoryPage}
        onFocus={preloadCategoryPage}
        onPointerDown={() => { void import('../lib/api').then(({ listWorks }) => listWorks(category.key)).catch(() => undefined) }}
        className={`project-stack-panel group ${surface}`}
      >
        <div className="project-stack-composition">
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
          {previews.length > 0 && (
            <div aria-hidden="true" className="project-stack-preview-row">
              {previews.map((work, previewIndex) => (
                <div key={work.id} className="project-stack-preview">
                  {work.cover_url && <img src={work.cover_url} alt="" loading="lazy" decoding="async" />}
                  <span className="project-stack-preview-index">{String(previewIndex + 1).padStart(2, '0')}</span>
                  <span className="project-stack-preview-title">{work.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Link>
    </article>
  )
}

export default function Projects() {
  const { site } = useSite()
  const [previewRevision, setPreviewRevision] = useState(0)
  const copy = site.content.projects
  const categories = [...site.categories].sort((a, b) => {
    const aBrand = a.key.toLowerCase() === 'branding'
    const bBrand = b.key.toLowerCase() === 'branding'
    if (aBrand !== bBrand) return aBrand ? -1 : 1
    return a.index.localeCompare(b.index, undefined, { numeric: true })
  })

  useEffect(() => subscribeToWorks(() => setPreviewRevision((revision) => revision + 1)), [])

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
          {categories.map((category, index) => (
            <ProjectStackItem
              key={category.key}
              category={category}
              index={index}
              art={WORDMARKS[category.key]}
              previewRevision={previewRevision}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
