import { useEffect, useState } from 'react'
import { aboutVisuals } from '../content/about'
import type { AboutVisual } from '../content/about'
import { enquiryContact } from '../content/enquiry'
import { filmCategories } from '../content/films'
import type { Film, FilmCategory, FilmCategoryId } from '../content/films'
import { opening } from '../content/opening'
import { photoFrames } from '../content/photos'
import type { PhotoFrame } from '../content/photos'
import { portfolioCategories } from '../content/portfolio'
import type { PortfolioCategory, PortfolioCategoryId, PortfolioPhoto } from '../content/portfolio'
import { preWeddingPhotos } from '../content/prewedding'
import type { PreWeddingCategoryId, PreWeddingPhoto } from '../content/prewedding'
import { photographyServices } from '../content/services'
import type { Service, ServiceId } from '../content/services'
import { isSupabaseConfigured, supabase } from './supabase'
import type { FilmRow, PhotoRow, ServiceRow, SiteSettingsRow } from './supabase'

export type LiveSettings = {
  brandName: string
  brandDiscipline: string
  brandTagline: string
  whatsappNumber: string
  location: string
  coverage: string
  heroImageUrl: string
  floralBgUrl: string
}

export type LiveContent = {
  loaded: boolean
  settings: LiveSettings
  photoFrames: PhotoFrame[]
  portfolioCategories: PortfolioCategory[]
  filmCategories: FilmCategory[]
  preWeddingPhotos: PreWeddingPhoto[]
  services: Service[]
  aboutVisuals: AboutVisual[]
}

export const defaultSettings: LiveSettings = {
  brandName: enquiryContact.brandName,
  brandDiscipline: opening.discipline,
  brandTagline: opening.tagline,
  whatsappNumber: enquiryContact.whatsappNumber,
  location: enquiryContact.location,
  coverage: enquiryContact.coverage,
  heroImageUrl: '/media/hero/mandap-courtyard.jpg',
  floralBgUrl: '/media/hero/frames-floral-bg.jpg',
}

export const defaultLiveContent: LiveContent = {
  loaded: !isSupabaseConfigured,
  settings: defaultSettings,
  photoFrames,
  portfolioCategories,
  filmCategories,
  preWeddingPhotos,
  services: photographyServices,
  aboutVisuals,
}

let cachedContent: LiveContent | null = null
let pendingFetch: Promise<LiveContent> | null = null

const DEFAULT_PORTFOLIO_LAYOUTS = [
  { start: 1, span: 6, lift: 0 },
  { start: 8, span: 5, lift: 80 },
  { start: 2, span: 5, lift: 0 },
  { start: 8, span: 4, lift: 100 },
]

const DEFAULT_PW_LAYOUTS = [
  { start: 2, span: 8, lift: 0, parallax: 24 },
  { start: 1, span: 6, lift: 140, parallax: 32 },
  { start: 8, span: 4, lift: 0, parallax: 22 },
]

const DEFAULT_ABOUT_LAYOUTS = [
  { start: 1, span: 7, lift: 0, ratio: '16 / 11' },
  { start: 8, span: 5, lift: 76, ratio: '4 / 3' },
]

function mergeSettings(row: SiteSettingsRow | null): LiveSettings {
  if (!row) return defaultSettings
  return {
    brandName: row.brand_name || defaultSettings.brandName,
    brandDiscipline: row.brand_discipline || defaultSettings.brandDiscipline,
    brandTagline: row.brand_tagline || defaultSettings.brandTagline,
    whatsappNumber: row.whatsapp_number || defaultSettings.whatsappNumber,
    location: row.location || defaultSettings.location,
    coverage: row.coverage || defaultSettings.coverage,
    heroImageUrl: row.hero_image_url || defaultSettings.heroImageUrl,
    floralBgUrl: row.floral_bg_url || defaultSettings.floralBgUrl,
  }
}

function mergeFrames(rows: PhotoRow[]): PhotoFrame[] {
  if (!rows.length) return photoFrames
  const byId = new Map(photoFrames.map((item) => [item.id, item]))
  return rows.map((row, idx) => {
    const base = byId.get(row.id) ?? photoFrames[idx % photoFrames.length]
    return {
      ...base,
      id: row.id,
      src: row.src,
      alt: row.alt || row.title || base.alt,
      caption: row.caption || base.caption,
      category: (row.category as PhotoFrame['category']) || base.category,
      isPlaceholder: row.is_placeholder,
      width: row.width || base.width,
      height: row.height || base.height,
      featured: row.is_featured,
    }
  })
}

function mergePortfolio(rows: PhotoRow[]): PortfolioCategory[] {
  if (!rows.length) return portfolioCategories
  const defaultPhotoById = new Map<string, PortfolioPhoto>()
  for (const cat of portfolioCategories) {
    for (const p of cat.photos) defaultPhotoById.set(p.id, p)
  }

  return portfolioCategories.map((cat) => {
    const catRows = rows.filter((r) => r.category === cat.id)
    if (!catRows.length) return cat
    const photos: PortfolioPhoto[] = catRows.map((row, idx) => {
      const base =
        defaultPhotoById.get(row.id) ?? defaultPhotoById.get(row.id.replace(/^portfolio-/, ''))
      return {
        id: row.id,
        src: row.src,
        width: row.width || base?.width || 1000,
        height: row.height || base?.height || 750,
        title: row.title || base?.title || 'Untitled',
        category: cat.id as PortfolioCategoryId,
        alt: row.alt || row.title || base?.alt || '',
        isPlaceholder: row.is_placeholder,
        layout: base?.layout ?? DEFAULT_PORTFOLIO_LAYOUTS[idx % DEFAULT_PORTFOLIO_LAYOUTS.length],
      }
    })
    return { ...cat, photos }
  })
}

function mergePreWedding(rows: PhotoRow[]): PreWeddingPhoto[] {
  if (!rows.length) return preWeddingPhotos
  const byId = new Map(preWeddingPhotos.map((item) => [item.id, item]))
  return rows.map((row, idx) => {
    const base = byId.get(row.id) ?? byId.get(row.id.replace(/^pw-/, ''))
    return {
      id: row.id,
      src: row.src,
      width: row.width || base?.width || 1100,
      height: row.height || base?.height || 734,
      title: row.title || base?.title || 'Untitled',
      caption: row.caption || base?.caption || '',
      category: (row.category as PreWeddingCategoryId) || base?.category || 'romantic-portraits',
      alt: row.alt || row.title || base?.alt || '',
      isPlaceholder: row.is_placeholder,
      layout: base?.layout ?? DEFAULT_PW_LAYOUTS[idx % DEFAULT_PW_LAYOUTS.length],
      main: row.is_featured,
    }
  })
}

function mergeAbout(rows: PhotoRow[]): AboutVisual[] {
  if (!rows.length) return aboutVisuals
  const byId = new Map(aboutVisuals.map((item) => [item.id, item]))
  return rows.map((row, idx) => {
    const base =
      byId.get(row.id as AboutVisual['id']) ??
      byId.get(row.id.replace(/^about-/, '') as AboutVisual['id'])
    return {
      id: row.id as AboutVisual['id'],
      src: row.src,
      width: row.width || base?.width || 1184,
      height: row.height || base?.height || 880,
      kicker: row.category || base?.kicker || 'The Craft',
      title: row.title || base?.title || 'Studio Visual',
      caption: row.caption || base?.caption || '',
      alt: row.alt || row.title || base?.alt || '',
      isPlaceholder: row.is_placeholder,
      layout: base?.layout ?? DEFAULT_ABOUT_LAYOUTS[idx % DEFAULT_ABOUT_LAYOUTS.length],
      main: row.is_featured,
    }
  })
}

function mergeFilms(rows: FilmRow[]): FilmCategory[] {
  if (!rows.length) return filmCategories
  return filmCategories.map((cat) => {
    const catRows = rows.filter((r) => r.category === cat.id)
    if (!catRows.length) return cat
    const films: Film[] = catRows.map((row) => ({
      id: row.id,
      title: row.title,
      category: cat.id as FilmCategoryId,
      description: row.description,
      src: row.src,
      poster: row.poster,
      width: row.width || 1280,
      height: row.height || 720,
      durationSeconds: row.duration_seconds || 8,
      isPlaceholder: row.is_placeholder,
      youtubeUrl: row.youtube_url || undefined,
    }))
    return { ...cat, films }
  })
}

function mergeServices(rows: ServiceRow[]): Service[] {
  if (!rows.length) return photographyServices
  return rows.map((row, idx) => ({
    id: row.id as ServiceId,
    order: row.order_index || idx + 1,
    title: row.title,
    description: row.description,
    detail: row.detail || null,
    image: row.image_url || null,
    imageAlt: row.image_alt || row.title,
    isPlaceholder: row.is_placeholder,
  }))
}

async function fetchLiveContent(): Promise<LiveContent> {
  if (!supabase) return defaultLiveContent
  try {
    const [settingsRes, photosRes, filmsRes, servicesRes] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('photos').select('*').order('sort_order', { ascending: true }),
      supabase.from('films').select('*').order('sort_order', { ascending: true }),
      supabase.from('services').select('*').order('order_index', { ascending: true }),
    ])

    const allPhotos = (photosRes.data ?? []) as PhotoRow[]
    const framesRows = allPhotos.filter((p) => p.section === 'frames')
    const portfolioRows = allPhotos.filter((p) => p.section === 'portfolio')
    const preWeddingRows = allPhotos.filter((p) => p.section === 'prewedding')
    const aboutRows = allPhotos.filter((p) => p.section === 'about')

    const next: LiveContent = {
      loaded: true,
      settings: mergeSettings((settingsRes.data as SiteSettingsRow | null) ?? null),
      photoFrames: mergeFrames(framesRows),
      portfolioCategories: mergePortfolio(portfolioRows),
      filmCategories: mergeFilms((filmsRes.data ?? []) as FilmRow[]),
      preWeddingPhotos: mergePreWedding(preWeddingRows),
      services: mergeServices((servicesRes.data ?? []) as ServiceRow[]),
      aboutVisuals: mergeAbout(aboutRows),
    }
    cachedContent = next
    return next
  } catch {
    return defaultLiveContent
  }
}

export function useLiveContent(): LiveContent {
  const [content, setContent] = useState<LiveContent>(() => cachedContent ?? defaultLiveContent)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    if (cachedContent) {
      setContent(cachedContent)
      return
    }
    let alive = true
    if (!pendingFetch) pendingFetch = fetchLiveContent()
    pendingFetch.then((result) => {
      if (alive) setContent(result)
    })
    return () => {
      alive = false
    }
  }, [])

  return content
}

export function invalidateLiveContentCache(): void {
  cachedContent = null
  pendingFetch = null
}

/**
 * One-click helper for the `/admin` dashboard: copies the current static
 * content defaults into Supabase tables using upsert so the owner can edit
 * existing photos, films, services, and settings immediately.
 */
export async function seedDefaultsToSupabase(): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const settingsPayload: SiteSettingsRow = {
    id: 1,
    brand_name: defaultSettings.brandName,
    brand_discipline: defaultSettings.brandDiscipline,
    brand_tagline: defaultSettings.brandTagline,
    whatsapp_number: defaultSettings.whatsappNumber,
    location: defaultSettings.location,
    coverage: defaultSettings.coverage,
    hero_image_url: defaultSettings.heroImageUrl,
    floral_bg_url: defaultSettings.floralBgUrl,
  }

  const photosPayload: PhotoRow[] = [
    ...photoFrames.map((p, i) => ({
      id: p.id,
      section: 'frames' as const,
      category: p.category,
      title: p.category,
      caption: p.caption,
      alt: p.alt,
      src: p.src,
      width: p.width,
      height: p.height,
      sort_order: i + 1,
      is_featured: Boolean(p.featured),
      is_placeholder: p.isPlaceholder,
    })),
    ...portfolioCategories.flatMap((cat) =>
      cat.photos.map((p, i) => ({
        id: `portfolio-${p.id}`,
        section: 'portfolio' as const,
        category: cat.id,
        title: p.title,
        caption: cat.line,
        alt: p.alt,
        src: p.src,
        width: p.width,
        height: p.height,
        sort_order: i + 1,
        is_featured: i === 0,
        is_placeholder: p.isPlaceholder,
      })),
    ),
    ...preWeddingPhotos.map((p, i) => ({
      id: `pw-${p.id}`,
      section: 'prewedding' as const,
      category: p.category,
      title: p.title,
      caption: p.caption,
      alt: p.alt,
      src: p.src,
      width: p.width,
      height: p.height,
      sort_order: i + 1,
      is_featured: Boolean(p.main),
      is_placeholder: p.isPlaceholder,
    })),
    ...aboutVisuals.map((p, i) => ({
      id: `about-${p.id}`,
      section: 'about' as const,
      category: p.kicker,
      title: p.title,
      caption: p.caption,
      alt: p.alt,
      src: p.src,
      width: p.width,
      height: p.height,
      sort_order: i + 1,
      is_featured: Boolean(p.main),
      is_placeholder: p.isPlaceholder,
    })),
  ]

  const filmsPayload: FilmRow[] = filmCategories.flatMap((cat) =>
    cat.films.map((f, i) => ({
      id: f.id,
      category: cat.id,
      title: f.title,
      description: f.description,
      src: f.src,
      poster: f.poster,
      youtube_url: f.youtubeUrl ?? null,
      width: f.width,
      height: f.height,
      duration_seconds: f.durationSeconds,
      sort_order: i + 1,
      is_placeholder: f.isPlaceholder,
    })),
  )

  const servicesPayload: ServiceRow[] = photographyServices.map((s) => ({
    id: s.id,
    order_index: s.order,
    title: s.title,
    description: s.description,
    detail: s.detail,
    image_url: s.image,
    image_alt: s.imageAlt,
    is_placeholder: s.isPlaceholder,
  }))

  const [sErr, pErr, fErr, svErr] = await Promise.all([
    supabase.from('site_settings').upsert(settingsPayload, { onConflict: 'id' }),
    supabase.from('photos').upsert(photosPayload, { onConflict: 'id' }),
    supabase.from('films').upsert(filmsPayload, { onConflict: 'id' }),
    supabase.from('services').upsert(servicesPayload, { onConflict: 'id' }),
  ])

  const firstError = sErr.error || pErr.error || fErr.error || svErr.error
  if (firstError) throw firstError
  invalidateLiveContentCache()
}
