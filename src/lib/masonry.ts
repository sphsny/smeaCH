import { useEffect, useRef } from 'react'

/**
 * Masonry for the card grid.
 *
 * Cards are sized by their own content, so a one-line post is a small card.
 * CSS alone cannot then close the vertical gaps — `grid-template-rows: masonry`
 * is not shipped widely enough to rely on — so each card is given a row span
 * measured from its real height over a fine row track.
 *
 * It is progressive: the hook adds `is-masonry`, and without it the grid is a
 * plain one with content-height cards that simply leaves the gaps alone.
 */

/** Height of one row track. Smaller is finer, at the cost of more tracks. */
const ROW = 4
/** Must match the grid's column-gap, so vertical rhythm matches horizontal. */
const GAP = 12

export function useMasonry<T extends HTMLElement>(key: string) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const root = ref.current
    if (!root || typeof ResizeObserver === 'undefined') return

    let raf = 0
    const layout = () => {
      raf = 0
      root.classList.add('is-masonry')
      for (const el of Array.from(root.children) as HTMLElement[]) {
        // Cards are `align-self: start`, so height is content-driven and does
        // not depend on the span we are about to write.
        const h = el.getBoundingClientRect().height
        el.style.gridRowEnd = `span ${Math.max(1, Math.ceil((h + GAP) / ROW))}`
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(layout)
    }

    // The container catches column-count changes; each card catches its own
    // reflow, including an image arriving late.
    const ro = new ResizeObserver(schedule)
    ro.observe(root)
    for (const el of Array.from(root.children)) ro.observe(el)
    schedule()

    return () => {
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [key])

  return ref
}
