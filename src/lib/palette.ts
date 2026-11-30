import { useSyncExternalStore } from 'react'

/**
 * Colour palettes, a development aid: the dropdown in the top bar flips
 * between the current palette and earlier ones so they can be compared.
 * Each palette has its own light and dark variant (see the token blocks at the
 * top of styles.css); the theme switch still picks between those.
 *
 * Applied as `data-palette` on <html>. The bootstrap script in index.html
 * does the same before first paint, so a reload never flashes the default.
 */

export const PALETTES = [
  { id: 'ocean', label: 'Ocean' },
  { id: 'cream', label: 'Cream (prev.)' },
] as const

export type Palette = (typeof PALETTES)[number]['id']

const KEY = 'smeach.palette'
export const DEFAULT_PALETTE: Palette = 'ocean'

const listeners = new Set<() => void>()

function read(): Palette {
  try {
    const raw = localStorage.getItem(KEY)
    if (PALETTES.some((p) => p.id === raw)) return raw as Palette
  } catch {
    // Private mode: use the default.
  }
  return DEFAULT_PALETTE
}

let palette: Palette = read()

function apply(p: Palette) {
  document.documentElement.dataset.palette = p
}

export function setPalette(next: Palette) {
  palette = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Not persisted; still applies for this session.
  }
  apply(palette)
  listeners.forEach((l) => l())
}

apply(palette)

function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

const getSnapshot = () => palette

export function usePalette(): Palette {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
