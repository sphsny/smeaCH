import { Link } from 'react-router-dom'
import { breadcrumb, leaf } from '../data/categories'

/** Banner, then `/compsci/ - Computer Science`, then the path as a breadcrumb. */
export function BoardHeader({ boardPath, title }: { boardPath: string; title: string }) {
  const crumbs = breadcrumb(boardPath)
  return (
    <header className="board-head">
      <Link className="logo-link" to="/" aria-label="smeach home">
        <img className="logo" src="/logo.png" alt="" width={640} height={491} />
      </Link>
      <h1 className="board-title">
        /{leaf(boardPath)}/ - {title}
      </h1>
      <nav className="subtitle crumbs" aria-label="Breadcrumb">
        <Link to="/">home</Link>
        {crumbs.map((c, i) => (
          <span key={c.path}>
            <span className="sep" aria-hidden="true">
              {' / '}
            </span>
            <Link to={`/${c.path}`} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
              {leaf(c.path)}
            </Link>
          </span>
        ))}
      </nav>
    </header>
  )
}
