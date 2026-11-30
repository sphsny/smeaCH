import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { childBoards, leaf } from '../data/categories'
import { FORMATS, type FormatId } from '../data/formats'

/**
 * The board page's controls as compact labelled text rows, in place of the
 * old sidebar: neighbouring boards, and the format and tag filters. The sort
 * sits beside the catalog heading instead.
 * Everything is inline text, so it wraps on a phone instead of needing a drawer.
 */
export function BoardOptions({
  boardPath,
  tags,
  activeTags,
  activeFormats,
  onToggleTag,
  onClearTags,
  onToggleFormat,
}: {
  boardPath: string
  tags: { tag: string; count: number }[]
  activeTags: string[]
  activeFormats: FormatId[]
  onToggleTag: (tag: string) => void
  onClearTags: () => void
  onToggleFormat: (format: FormatId) => void
}) {
  // The board's children if it has any, otherwise its siblings.
  const own = childBoards(boardPath)
  const listRoot = own.length ? boardPath : boardPath.split('/').slice(0, -1).join('/')
  const items = own.length ? own : childBoards(listRoot)

  return (
    <div className="opts">
      <div className="opt-row">
        <span className="opt-label">Boards</span>
        <nav className="opt-vals" aria-label="Nearby boards">
          [
          {listRoot !== boardPath && (
            <>
              <Link to={`/${listRoot}`}>../</Link>
              {items.length > 0 && <span className="bl-sep">/</span>}
            </>
          )}
          {items.map((b, i) => (
            <Fragment key={b.path}>
              {i > 0 && <span className="bl-sep">/</span>}
              <Link
                className={b.path === boardPath ? 'is-current' : undefined}
                aria-current={b.path === boardPath ? 'page' : undefined}
                to={`/${b.path}`}
                title={b.title}
              >
                {leaf(b.path)}
              </Link>
            </Fragment>
          ))}
          ]
        </nav>
      </div>

      <div className="opt-row">
        <span className="opt-label">Format</span>
        <ul className="opt-vals" aria-label="Filter by format">
          {FORMATS.map((f) => {
            const on = activeFormats.includes(f.id)
            return (
              <li key={f.id}>
                <button
                  type="button"
                  className={`opt-btn fmt-${f.id}${on ? ' is-on' : ''}`}
                  aria-pressed={on}
                  title={f.hint}
                  onClick={() => onToggleFormat(f.id)}
                >
                  [{f.label}]
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="opt-row">
        <span className="opt-label">Tags</span>
        <ul className="opt-vals" aria-label="Filter by tag">
          {tags.length === 0 && <li className="opt-empty">none yet</li>}
          {tags.map(({ tag, count }) => {
            const on = activeTags.includes(tag)
            return (
              <li key={tag}>
                <button
                  type="button"
                  className={`opt-btn opt-tag${on ? ' is-on' : ''}`}
                  aria-pressed={on}
                  onClick={() => onToggleTag(tag)}
                >
                  #{tag}
                  <span className="opt-count">({count})</span>
                </button>
              </li>
            )
          })}
          {activeTags.length > 0 && (
            <li>
              <button type="button" className="opt-btn" onClick={onClearTags}>
                [clear]
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}
