import type { Thread } from './types'

/**
 * Hot ranking. Reply volume is logarithmic so a runaway thread cannot pin
 * itself to the top forever, and recency of the *last reply* is added as a
 * linear term, so a slow thread that just woke up still climbs.
 *
 *   hot = 1.5 * log10(replies + 1) + lastReplyAt_seconds / 45000
 *
 * 45000s ≈ 12.5h, i.e. half a day of silence costs roughly as much as
 * quadrupling the reply count.
 */
export function hotScore(t: Thread): number {
  return 1.5 * Math.log10(t.replyCount + 1) + t.lastReplyAt / 1000 / 45000
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Imageboard-style absolute stamp, day first: `29/11/26 (Sun) 14:03`. */
export function boardDate(ts: number): string {
  const d = new Date(ts)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${p(d.getFullYear() % 100)} (${DAYS[d.getDay()]}) ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function relativeTime(ts: number, now = Date.now()): string {
  const s = Math.max(1, Math.round((now - ts) / 1000))
  if (s < 60) return `${s}s ago`
  const m = Math.round(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.round(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(ts).toLocaleDateString()
}
