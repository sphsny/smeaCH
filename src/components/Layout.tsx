import { Link, Outlet, useLocation } from 'react-router-dom'
import { resetDb } from '../lib/store'

/**
 * The header carries the wordmark only — on every page, as drawn. Board pages
 * render their own path bar below it.
 */
export function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <Link className="wordmark" to="/">
          smeach
        </Link>
        {pathname !== '/' && (
          <Link className="home-link" to="/">
            ← all boards
          </Link>
        )}
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="foot">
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
