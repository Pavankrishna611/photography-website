import { MEDIA_BUCKET, supabase } from './supabase'

export type UploadedMedia = {
  url: string
  width: number
  height: number
  path: string
}

const MAX_EDGE = 1800
const WEBP_QUALITY = 0.84

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'photo'
  )
}

/**
 * Loads an image File, resizes it down to `MAX_EDGE` on the longest side if
 * larger, and encodes it as WebP in the browser so uploads stay fast and light.
 */
async function compressImageToWebP(
  file: File,
): Promise<{ blob: Blob; width: number; height: number; ext: string; contentType: string }> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not read the selected image file.'))
      el.src = objectUrl
    })

    const naturalW = img.naturalWidth || 1200
    const naturalH = img.naturalHeight || 800
    const longest = Math.max(naturalW, naturalH)
    const scale = longest > MAX_EDGE ? MAX_EDGE / longest : 1
    const width = Math.max(1, Math.round(naturalW * scale))
    const height = Math.max(1, Math.round(naturalH * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return { blob: file, width: naturalW, height: naturalH, ext: 'jpg', contentType: file.type || 'image/jpeg' }
    }
    ctx.drawImage(img, 0, 0, width, height)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY),
    )

    if (!blob) {
      return { blob: file, width: naturalW, height: naturalH, ext: 'jpg', contentType: file.type || 'image/jpeg' }
    }

    return {
      blob,
      width,
      height,
      ext: blob.type === 'image/webp' ? 'webp' : 'jpg',
      contentType: blob.type || 'image/webp',
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * Compresses and uploads an image file to the public `media` Supabase Storage
 * bucket, returning its public URL and natural dimensions.
 */
export async function uploadMediaImage(file: File, folder: string): Promise<UploadedMedia> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.')
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).')
  }

  const { blob, width, height, ext, contentType } = await compressImageToWebP(file)
  const cleanFolder = folder.replace(/^\/+|\/+$/g, '') || 'uploads'
  const path = `${cleanFolder}/${Date.now()}-${slugify(file.name)}.${ext}`

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw error

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  return {
    url: data.publicUrl,
    width,
    height,
    path,
  }
}

/**
 * Best-effort removal of an image from the `media` bucket if its URL belongs
 * to this project's Supabase Storage. Local `/media/...` paths are ignored.
 */
export async function deleteMediaByUrl(url: string): Promise<void> {
  if (!supabase || !url) return
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`
  const idx = url.indexOf(marker)
  if (idx < 0) return
  const path = decodeURIComponent(url.slice(idx + marker.length).split('?')[0])
  if (!path) return
  await supabase.storage.from(MEDIA_BUCKET).remove([path])
}
