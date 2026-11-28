import { useSyncExternalStore } from 'react'

/**
 * Light/dark mode.
 *
 * Three states: `system` follows the OS, `light` and `dark` override it. The
 * stylesheet only ever sees a resolved `data-theme="light" | "dark"` on
 * <html>, so it needs no `prefers-color-scheme` block of its own — the
 * preference is resolved here and in the bootstrap script in index.html,
 * which runs before first paint so the page never flashes the wrong palette.
 */

export type Theme = 'system' | 'light' | 'dark'

const KEY = 'smeach.theme'
export const THEMES: Theme[] = ['system', 'light', 'dark']

const listeners = new Set<() => void>()
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

function read(): Theme {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch {
    // Private mode: fall back to following the OS.
  }
  return 'system'
}

let theme: Theme = read()

/** What the stylesheet is actually given. */
export function resolve(t: Theme): 'light' | 'dark' {
  if (t !== 'system') return t
  return darkQuery().matches ? 'dark' : 'light'
}

function apply(t: Theme) {
  const resolved = resolve(t)
  const root = document.documentElement
  root.dataset.theme = resolved
  // Keeps native widgets, scrollbars and form controls in the same scheme.
  root.style.colorScheme = resolved
}

export function setTheme(next: Theme) {
  theme = next
  try {
    if (next === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    // Not persisted; the choice still holds for this session.
  }
  apply(theme)
  listeners.forEach((l) => l())
}

/** Cycles system → light → dark → system, for the masthead button. */
export function nextTheme(current: Theme): Theme {
  return THEMES[(THEMES.indexOf(current) + 1) % THEMES.length] ?? 'system'
}

// While following the OS, track it.
darkQuery().addEventListener('change', () => {
  if (theme === 'system') {
    apply(theme)
    listeners.forEach((l) => l())
  }
})

apply(theme)

function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

const getSnapshot = () => theme

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
