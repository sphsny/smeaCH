import { Fragment } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { categories } from '../data/categories'
import { persistFailed, resetDb, useDb } from '../lib/store'
import { nextTheme, resolve, setTheme, useTheme } from '../lib/theme'
import { PALETTES, setPalette, usePalette, type Palette } from '../lib/palette'
import { nextAlign, setAlign, useAlign } from '../lib/align'

/**
 * Imageboard frame: a thin board list pinned to the top of every page
 * (`[ smeach ] [ uni / plym / … ]`), then the page, then a small footer.
 * Each page draws its own banner and title underneath the bar.
 */
export function Layout() {
  const { pathname } = useLocation()
  // Re-read on every change so a failed write is noticed as soon as it happens.
  useDb()
  const theme = useTheme()
  const palette = usePalette()
  const align = useAlign()
  const current = pathname.split('/')[1] ?? ''

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="boardlist">
        <nav className="boardlist-nav" aria-label="Boards">
          <span className="bl-group">
            [{' '}
            <Link className={`bl-home${pathname === '/' ? ' is-current' : ''}`} to="/">
              smea<span className="wordmark-accent">ch</span>
            </Link>{' '}
            ]
          </span>
          <span className="bl-group">
            [{' '}
            {categories().map((c, i) => (
              <Fragment key={c.path}>
                {i > 0 && <span className="bl-sep"> / </span>}
                <Link className={current === c.path ? 'is-current' : undefined} to={`/${c.path}`} title={c.title}>
                  {c.path}
                </Link>
              </Fragment>
            ))}{' '}
            ]
          </span>
        </nav>
        {/* Development aid: compare the current palette with earlier ones. */}
        <label className="palette-pick">
          <span className="sr-only">Colour palette</span>
          <select
            value={palette}
            onChange={(e) => setPalette(e.target.value as Palette)}
            title="Colour palette (development)"
          >
            {PALETTES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="theme-btn"
          onClick={() => setTheme(nextTheme(theme))}
          title={`Theme: ${theme}${theme === 'system' ? ` (${resolve(theme)})` : ''}. Click to change.`}
        >
          [{theme === 'system' ? '◐' : theme === 'light' ? '☀' : '☾'} {theme}]
          <span className="sr-only">. Switch to {nextTheme(theme)}.</span>
        </button>
        {/* Ranges catalog tile text left instead of centred. The bars in the
            icon sit the way the text currently sits. */}
        <button
          type="button"
          className="align-btn"
          aria-pressed={align === 'left'}
          onClick={() => setAlign(nextAlign(align))}
          title={`Thread text: ${align === 'left' ? 'left' : 'centred'}. Click to ${
            align === 'left' ? 'centre' : 'left-align'
          } it.`}
        >
          <svg className="align-ico" viewBox="0 0 12 9" width="12" height="9" aria-hidden="true" focusable="false">
            {[12, 7, 10].map((w, i) => (
              <rect key={i} x={align === 'left' ? 0 : (12 - w) / 2} y={i * 3.75} width={w} height={1.5} />
            ))}
          </svg>
          <span className="sr-only">
            Thread text {align === 'left' ? 'left-aligned' : 'centred'}. Switch to{' '}
            {align === 'left' ? 'centred' : 'left-aligned'}.
          </span>
        </button>
      </div>
      <main id="main">
        <Outlet />
      </main>
      <footer className="foot">
        {persistFailed() && (
          <p className="foot-warn">This browser&rsquo;s storage is full. New posts will be lost on reload.</p>
        )}
        <span>smeach · prototype</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            if (confirm('Discard everything posted in this browser and reload the demo content?')) resetDb()
          }}
        >
          [reset demo data]
        </button>
      </footer>
    </>
  )
}
