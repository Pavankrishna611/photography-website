import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

export type PhotoSection = 'frames' | 'portfolio' | 'prewedding' | 'about'
export type EnquiryStatus = 'new' | 'contacted' | 'booked' | 'archived'

export type SiteSettingsRow = {
  id: number
  brand_name: string
  brand_discipline: string
  brand_tagline: string
  whatsapp_number: string
  location: string
  coverage: string
  hero_image_url: string
  floral_bg_url: string
  updated_at?: string
}

export type PhotoRow = {
  id: string
  section: PhotoSection
  category: string
  title: string
  caption: string
  alt: string
  src: string
  width: number
  height: number
  sort_order: number
  is_featured: boolean
  is_placeholder: boolean
  created_at?: string
}

export type FilmRow = {
  id: string
  category: string
  title: string
  description: string
  src: string
  poster: string
  youtube_url: string | null
  width: number
  height: number
  duration_seconds: number
  sort_order: number
  is_placeholder: boolean
  created_at?: string
}

export type ServiceRow = {
  id: string
  order_index: number
  title: string
  description: string
  detail: string | null
  image_url: string | null
  image_alt: string
  is_placeholder: boolean
  updated_at?: string
}

export type EnquiryRow = {
  id: string
  name: string
  phone: string
  event_type: string
  event_type_label: string
  event_date: string | null
  location: string
  message: string
  status: EnquiryStatus
  source_page: string
  created_at: string
}

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export const MEDIA_BUCKET = 'media'
