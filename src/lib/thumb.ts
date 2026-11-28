import { fnv1a } from './hash'

/**
 * Prototype attachments. There is no upload pipeline yet, so a thread marked
 * `hasImage` gets a deterministic generated thumbnail derived from its ID —
 * stable across reloads, and obviously not a real photo.
 */
export function thumbnail(seed: number | string): string {
  const h = fnv1a(String(seed))
  const hue = h % 360
  const hue2 = (hue + 40 + (h % 80)) % 360
  const rot = h % 90
  const shapes: string[] = []
  for (let i = 0; i < 5; i++) {
    const k = fnv1a(`${seed}:${i}`)
    const cx = 10 + (k % 80)
    const cy = 10 + ((k >> 7) % 80)
    const r = 6 + ((k >> 13) % 26)
    const o = 0.12 + ((k >> 19) % 30) / 100
    shapes.push(
      i % 2 === 0
        ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity="${o.toFixed(2)}"/>`
        : `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="${(r / 3) | 0}" fill="#000" opacity="${(o * 0.6).toFixed(2)}"/>`,
    )
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">` +
    `<defs><linearGradient id="g" gradientTransform="rotate(${rot})">` +
    `<stop offset="0" stop-color="hsl(${hue} 62% 58%)"/>` +
    `<stop offset="1" stop-color="hsl(${hue2} 58% 42%)"/>` +
    `</linearGradient></defs>` +
    `<rect width="100" height="100" fill="url(#g)"/>${shapes.join('')}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
