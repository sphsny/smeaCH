import type { Attachment } from './types'

/**
 * Client-side image pipeline.
 *
 * There is no server, so an attachment has to survive inside localStorage:
 * every upload is decoded, downscaled to MAX_EDGE and re-encoded (WebP where
 * the browser can do it, JPEG otherwise) until the data URL fits MAX_CHARS.
 * Consequences worth knowing: animation is dropped (a GIF becomes its first
 * frame) and, on the JPEG fallback, transparency becomes white.
 */

/** Rejected before decoding — a 50MB TIFF should not reach a canvas. */
const MAX_FILE = 12 * 1024 * 1024
/** Longest edge of the stored image, in pixels. */
const MAX_EDGE = 1280
/** Budget for one data URL. localStorage gives us roughly 5MB in total. */
const MAX_CHARS = 450_000
const QUALITIES = [0.82, 0.72, 0.6, 0.48]

export const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif'

export async function processImage(file: File): Promise<Attachment> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image.')
  if (file.size > MAX_FILE) throw new Error('Images must be 12 MB or smaller.')

  const img = await loadImage(file)
  // Shrink, then trade quality away, then shrink again: a photo normally
  // lands on the first pass, a screenshot of dense text may need two.
  let edge = MAX_EDGE
  for (let pass = 0; pass < 3; pass++) {
    const canvas = drawScaled(img, edge)
    for (const quality of QUALITIES) {
      const url = canvas.toDataURL(encodeMime(), quality)
      if (url.length <= MAX_CHARS) return { url, width: canvas.width, height: canvas.height }
    }
    edge = Math.round(edge * 0.7)
  }
  throw new Error('That image is too large to store in this browser. Try a smaller one.')
}

/** Human-readable size of a stored attachment, for the form's preview. */
export function attachmentSize(a: Attachment): string {
  const bytes = Math.round((a.url.length - a.url.indexOf(',') - 1) * 0.75)
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      if (!img.naturalWidth || !img.naturalHeight) reject(new Error('That image could not be read.'))
      else resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('That image could not be read.'))
    }
    img.src = url
  })
}

function drawScaled(img: HTMLImageElement, edge: number): HTMLCanvasElement {
  const scale = Math.min(1, edge / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser cannot process images.')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  // JPEG has no alpha: paint a white page under it rather than black.
  if (encodeMime() === 'image/jpeg') {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas
}

let mime: string | null = null

function encodeMime(): string {
  if (!mime) {
    const probe = document.createElement('canvas')
    probe.width = probe.height = 1
    mime = probe.toDataURL('image/webp').startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg'
  }
  return mime
}
