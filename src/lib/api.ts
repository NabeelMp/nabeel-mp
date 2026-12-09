import { seedReviews, seedWorks } from './data'
import { isSupabaseConfigured } from './supabase-config'
import type { CategoryKey, NewReview, NewWork, Review, Work, WorkPreview } from './types'

const getSupabase = () => isSupabaseConfigured
  ? import('./supabase')
  : Promise.resolve({ supabase: null, WORKS_BUCKET: 'works' })

// Without Supabase env vars the site runs on seed data persisted to localStorage (demo mode).
const LS_WORKS = 'nabeel.works'
const LS_REVIEWS = 'nabeel.reviews'
const WORKS_CACHE_PREFIX = 'nabeel.works.cache.v1:'
const WORKS_CACHE_TTL = 45_000
const worksCache = new Map<string, { at: number; rows: Work[] }>()
const worksRequests = new Map<string, Promise<Work[]>>()
const workPreviewsCache = new Map<string, { at: number; rows: WorkPreview[] }>()
const workPreviewsRequests = new Map<string, Promise<WorkPreview[]>>()
let worksRevision = 0

const worksKey = (category?: CategoryKey) => category ?? '*'

function cacheWorks(key: string, rows: Work[]) {
  worksCache.set(key, { at: Date.now(), rows })
  if (!isSupabaseConfigured || typeof window === 'undefined') return
  try {
    const serialized = JSON.stringify(rows)
    if (serialized.length < 1_500_000) sessionStorage.setItem(`${WORKS_CACHE_PREFIX}${key}`, serialized)
  } catch {
    // Cache is only an optimization; the network result remains usable without it.
  }
}

function invalidateWorksCache() {
  worksRevision += 1
  worksCache.clear()
  worksRequests.clear()
  workPreviewsCache.clear()
  workPreviewsRequests.clear()
  if (typeof window === 'undefined') return
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
      const key = sessionStorage.key(i)
      if (key?.startsWith(WORKS_CACHE_PREFIX)) sessionStorage.removeItem(key)
    }
  } catch {
    // Ignore restricted storage; the in-memory cache has still been cleared.
  }
}

/** Read the last session's category data immediately while a fresh shared copy loads. */
export function getCachedWorks(category?: CategoryKey): Work[] | null {
  if (typeof window === 'undefined') return null
  if (!isSupabaseConfigured) {
    const all = [...read<Work[]>(LS_WORKS, seedWorks)].sort(byNewest)
    return category ? all.filter((work) => work.category === category) : all
  }

  const key = worksKey(category)
  const memory = worksCache.get(key)?.rows
  if (memory) return memory
  try {
    const raw = sessionStorage.getItem(`${WORKS_CACHE_PREFIX}${key}`)
    if (raw) {
      const rows = JSON.parse(raw) as Work[]
      if (Array.isArray(rows)) {
        worksCache.set(key, { at: 0, rows })
        return rows
      }
    }
    if (category) {
      const all = sessionStorage.getItem(`${WORKS_CACHE_PREFIX}*`)
      if (all) {
        const rows = JSON.parse(all) as Work[]
        if (Array.isArray(rows)) return rows.filter((work) => work.category === category)
      }
    }
  } catch {
    // A malformed or unavailable cache must not block the authoritative request.
  }
  return null
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2))
const byNewest = <T extends { created_at: string }>(a: T, b: T) => b.created_at.localeCompare(a.created_at)

export async function listWorks(category?: CategoryKey): Promise<Work[]> {
  const key = worksKey(category)
  const cached = worksCache.get(key)
  if (cached && Date.now() - cached.at < WORKS_CACHE_TTL) return cached.rows
  const pending = worksRequests.get(key)
  if (pending) return pending

  const revision = worksRevision
  const request = (async () => {
    const { supabase } = await getSupabase()
    if (supabase) {
      let q = supabase.from('works').select('*').order('created_at', { ascending: false })
      if (category) q = q.eq('category', category)
      const { data, error } = await q
      if (!error) {
        const rows = (data ?? []) as Work[]
        if (revision === worksRevision) cacheWorks(key, rows)
        return rows
      }
      console.warn('Supabase works unavailable, showing starter content:', error.message)
    }
    const all = [...read<Work[]>(LS_WORKS, seedWorks)].sort(byNewest)
    const rows = category ? all.filter((work) => work.category === category) : all
    if (revision === worksRevision) cacheWorks(key, rows)
    return rows
  })()
  worksRequests.set(key, request)
  const clearRequest = () => {
    if (worksRequests.get(key) === request) worksRequests.delete(key)
  }
  void request.then(clearRequest, clearRequest)
  return request
}

/** Load a few lightweight cards for a group panel without fetching full project galleries. */
export async function listWorkPreviews(category: CategoryKey, limit = 6): Promise<WorkPreview[]> {
  const safeLimit = Math.max(1, Math.min(8, Math.floor(limit) || 6))
  const key = `${category}:${safeLimit}`
  const cached = workPreviewsCache.get(key)
  if (cached && Date.now() - cached.at < WORKS_CACHE_TTL) return cached.rows
  const pending = workPreviewsRequests.get(key)
  if (pending) return pending

  const revision = worksRevision
  const request = (async () => {
    const { supabase } = await getSupabase()
    if (supabase) {
      const { data, error } = await supabase
        .from('works')
        .select('id,category,title,cover_url,created_at')
        .eq('category', category)
        .order('created_at', { ascending: false })
        .limit(safeLimit)
      if (!error) {
        const rows = (data ?? []) as WorkPreview[]
        if (revision === worksRevision) workPreviewsCache.set(key, { at: Date.now(), rows })
        return rows
      }
      console.warn('Supabase project previews unavailable, showing local previews:', error.message)
    }

    const rows = [...read<Work[]>(LS_WORKS, seedWorks)]
      .filter((work) => work.category === category)
      .sort(byNewest)
      .slice(0, safeLimit)
      .map(({ id, category: workCategory, title, cover_url, created_at }) => ({
        id, category: workCategory, title, cover_url, created_at,
      }))
    if (revision === worksRevision) workPreviewsCache.set(key, { at: Date.now(), rows })
    return rows
  })()

  workPreviewsRequests.set(key, request)
  try {
    return await request
  } finally {
    if (workPreviewsRequests.get(key) === request) workPreviewsRequests.delete(key)
  }
}

/** Keep open portfolio pages in sync with project edits from the admin or another browser. */
export function subscribeToWorks(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined

  const refreshWhenVisible = () => {
    if (document.visibilityState === 'visible') {
      invalidateWorksCache()
      onChange()
    }
  }
  const refreshFromStorage = (event: StorageEvent) => {
    if (event.key === 'nabeel.works' || event.key === null) refreshWhenVisible()
  }
  window.addEventListener('focus', refreshWhenVisible)
  window.addEventListener('storage', refreshFromStorage)
  document.addEventListener('visibilitychange', refreshWhenVisible)

  let channel: ReturnType<NonNullable<Awaited<ReturnType<typeof getSupabase>>['supabase']>['channel']> | undefined
  let disposed = false
  void getSupabase().then(({ supabase }) => {
    if (!supabase || disposed) return
    channel = supabase.channel('portfolio-works-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'works' }, () => {
        invalidateWorksCache()
        onChange()
      })
      .subscribe()
  })

  return () => {
    window.removeEventListener('focus', refreshWhenVisible)
    window.removeEventListener('storage', refreshFromStorage)
    document.removeEventListener('visibilitychange', refreshWhenVisible)
    disposed = true
    if (channel) void getSupabase().then(({ supabase }) => supabase?.removeChannel(channel!))
  }
}

export async function getWork(category: string, slug: string): Promise<Work | null> {
  const { supabase } = await getSupabase()
  if (supabase) {
    const { data, error } = await supabase.from('works').select('*').eq('category', category).eq('slug', slug).maybeSingle()
    if (!error) return data as Work | null
    console.warn('Supabase works unavailable, showing starter content:', error.message)
  }
  return read<Work[]>(LS_WORKS, seedWorks).find((w) => w.category === category && w.slug === slug) ?? null
}

export async function createWork(work: NewWork): Promise<Work> {
  const { supabase } = await getSupabase()
  if (supabase) {
    const { data, error } = await supabase.from('works').insert(work).select().single()
    if (error) throw error
    invalidateWorksCache()
    return data as Work
  }
  const created: Work = { ...work, id: uid(), created_at: new Date().toISOString() }
  write(LS_WORKS, [created, ...read<Work[]>(LS_WORKS, seedWorks)])
  invalidateWorksCache()
  return created
}

/** Create a batch of works in one database request (or one local write). */
export async function createWorks(works: NewWork[]): Promise<void> {
  if (works.length === 0) return
  const { supabase } = await getSupabase()
  if (supabase) {
    const { error } = await supabase.from('works').insert(works)
    if (error) throw error
    invalidateWorksCache()
    return
  }
  const created = works.map((work) => ({ ...work, id: uid(), created_at: new Date().toISOString() }))
  write(LS_WORKS, [...created, ...read<Work[]>(LS_WORKS, seedWorks)])
  invalidateWorksCache()
}

export async function updateWork(id: string, patch: Partial<NewWork>): Promise<Work> {
  const { supabase } = await getSupabase()
  if (supabase) {
    const { data, error } = await supabase.from('works').update(patch).eq('id', id).select().single()
    if (error) throw error
    invalidateWorksCache()
    return data as Work
  }
  const all = read<Work[]>(LS_WORKS, seedWorks)
  const current = all.find((w) => w.id === id)
  if (!current) throw new Error('Work not found')
  const updated: Work = { ...current, ...patch }
  write(LS_WORKS, all.map((w) => (w.id === id ? updated : w)))
  invalidateWorksCache()
  return updated
}

export async function deleteWork(id: string): Promise<void> {
  const { supabase } = await getSupabase()
  if (supabase) {
    const { error } = await supabase.from('works').delete().eq('id', id)
    if (error) throw error
    invalidateWorksCache()
    return
  }
  write(LS_WORKS, read<Work[]>(LS_WORKS, seedWorks).filter((w) => w.id !== id))
  write(LS_REVIEWS, read<Review[]>(LS_REVIEWS, seedReviews).filter((r) => r.work_id !== id))
  invalidateWorksCache()
}

export async function listReviews(opts: { workId?: string; fiveStarOnly?: boolean } = {}): Promise<Review[]> {
  const { supabase } = await getSupabase()
  if (supabase) {
    let q = supabase.from('reviews').select('*').order('created_at', { ascending: false })
    if (opts.workId) q = q.eq('work_id', opts.workId)
    if (opts.fiveStarOnly) q = q.eq('rating', 5)
    const { data, error } = await q
    if (!error) return (data ?? []) as Review[]
    console.warn('Supabase reviews unavailable, showing starter content:', error.message)
  }
  return [...read<Review[]>(LS_REVIEWS, seedReviews)]
    .filter((r) => (opts.workId ? r.work_id === opts.workId : true))
    .filter((r) => (opts.fiveStarOnly ? r.rating === 5 : true))
    .sort(byNewest)
}

export async function addReview(review: NewReview): Promise<Review> {
  const { supabase } = await getSupabase()
  if (supabase) {
    const { data, error } = await supabase.from('reviews').insert(review).select().single()
    if (error) throw error
    return data as Review
  }
  const created: Review = { ...review, id: uid(), created_at: new Date().toISOString() }
  write(LS_REVIEWS, [created, ...read<Review[]>(LS_REVIEWS, seedReviews)])
  return created
}

export async function deleteReview(id: string): Promise<void> {
  const { supabase } = await getSupabase()
  if (supabase) {
    const { error } = await supabase.from('reviews').delete().eq('id', id)
    if (error) throw error
    return
  }
  write(LS_REVIEWS, read<Review[]>(LS_REVIEWS, seedReviews).filter((r) => r.id !== id))
}

export async function uploadMedia(file: File): Promise<string> {
  const { supabase, WORKS_BUCKET } = await getSupabase()
  if (supabase) {
    const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
    const { error } = await supabase.storage.from(WORKS_BUCKET).upload(path, file, { upsert: false, contentType: file.type || undefined })
    if (error) throw error
    return supabase.storage.from(WORKS_BUCKET).getPublicUrl(path).data.publicUrl
  }
  if (file.type.startsWith('video/')) throw new Error('Video uploads need shared Supabase storage configured.')
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Slugify and append -2, -3, … until it is unique within the given existing slugs. */
export const uniqueSlug = (title: string, taken: Iterable<string>) => {
  const base = slugify(title) || 'work'
  const used = new Set(taken)
  if (!used.has(base)) return base
  let n = 2
  while (used.has(`${base}-${n}`)) n += 1
  return `${base}-${n}`
}
