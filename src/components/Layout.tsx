import { Link, Outlet, useLocation } from 'react-router-dom'
import { persistFailed, resetDb, useDb } from '../lib/store'
import { nextTheme, resolve, setTheme, useTheme } from '../lib/theme'

/**
 * The header carries the wordmark, with the logo in a band directly beneath
 * it: name, then logo, then whatever the page is. The band scrolls away while
 * the name stays, so the identity is always there without a tall sticky bar.
 */
export function Layout() {
  const { pathname } = useLocation()
  // Re-read on every change so a failed write is noticed as soon as it happens.
  useDb()
  const theme = useTheme()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <div className="masthead-side">
          {pathname !== '/' && (
            <Link className="home-link" to="/">
              ← all boards
            </Link>
          )}
        </div>
        <Link className="wordmark" to="/">
          smea<span className="wordmark-accent">ch</span>
        </Link>
        {/* Balances the left cell so the wordmark sits in the true centre. */}
        <div className="masthead-side">
          <button
            type="button"
            className="theme-btn"
            onClick={() => setTheme(nextTheme(theme))}
            title={`Theme: ${theme}${theme === 'system' ? ` (${resolve(theme)})` : ''} — click to change`}
          >
            <span aria-hidden="true">{theme === 'system' ? '◐' : theme === 'light' ? '☀' : '☾'}</span>
            <span className="sr-only">
              Theme: {theme}. Switch to {nextTheme(theme)}.
            </span>
          </button>
        </div>
      </header>
      <Link className="logo-band" to="/" aria-label="smeach home">
        <img className="logo" src="/logo.png" alt="" width={640} height={491} />
      </Link>
      <main id="main">
        <Outlet />
      </main>
      <footer className="foot">
        {persistFailed() && (
          <span className="foot-warn">
            This browser&rsquo;s storage is full — new posts will be lost on reload.
          </span>
        )}
        <span>smeach — prototype</span>
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            if (confirm('Discard everything posted in this browser and reload the demo content?')) resetDb()
          }}
        >
          reset demo data
        </button>
      </footer>
    </>
  )
}
