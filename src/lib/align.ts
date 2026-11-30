import { useSyncExternalStore } from 'react'

/**
 * Text alignment inside catalog tiles.
 *
 * `center` is the imageboard default; `left` ranges the subject, excerpt, tags
 * and thumbnail against the left edge instead. Applied as `data-align` on
 * <html> — the bootstrap script in index.html sets the same attribute before
 * first paint, so a reload never flashes the wrong alignment.
 */

export type Align = 'center' | 'left'

const KEY = 'smeach.align'
export const DEFAULT_ALIGN: Align = 'center'

const listeners = new Set<() => void>()

function read(): Align {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === 'center' || raw === 'left') return raw
  } catch {
    // Private mode: use the default.
  }
  return DEFAULT_ALIGN
}

let align: Align = read()

function apply(a: Align) {
  document.documentElement.dataset.align = a
}

export function setAlign(next: Align) {
  align = next
  try {
    if (next === DEFAULT_ALIGN) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    // Not persisted; still applies for this session.
  }
  apply(align)
  listeners.forEach((l) => l())
}

/** For the masthead toggle: there are only two states. */
export function nextAlign(current: Align): Align {
  return current === 'center' ? 'left' : 'center'
}

apply(align)

function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

const getSnapshot = () => align

export function useAlign(): Align {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
