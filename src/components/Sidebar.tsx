import { Link } from 'react-router-dom'
import { childBoards, getBoard, sidebarRoot } from '../data/categories'

/**
 * Left rail of a board page: sibling/child boards, then the tags present in
 * this board's subtree as filter toggles.
 */
export function Sidebar({
  boardPath,
  tags,
  activeTags,
  onToggleTag,
  onClearTags,
}: {
  boardPath: string
  tags: { tag: string; count: number }[]
  activeTags: string[]
  onToggleTag: (tag: string) => void
  onClearTags: () => void
}) {
  const root = sidebarRoot(boardPath)
  const rootBoard = getBoard(root)
  // Show the children of the current board if it has any, otherwise its siblings.
  const own = childBoards(boardPath)
  const listRoot = own.length ? boardPath : boardPath.split('/').slice(0, -1).join('/')
  const items = own.length ? own : childBoards(listRoot)

  return (
    <aside className="sidebar">
      <nav className="side-block" aria-label="Boards">
        <h2 className="side-head">
          <Link to={`/${root}`}>/{root}</Link>
        </h2>
        {rootBoard && <p className="side-blurb">{rootBoard.blurb}</p>}
        <ul className="side-list">
          {listRoot !== boardPath && (
            <li>
              <Link className="side-link" to={`/${listRoot || ''}`}>
                ../
              </Link>
            </li>
          )}
          {items.map((b) => (
            <li key={b.path}>
              <Link className={`side-link${b.path === boardPath ? ' is-active' : ''}`} to={`/${b.path}`}>
                /{b.path.split('/').pop()}
              </Link>
            </li>
          ))}
          {items.length === 0 && <li className="side-empty">No sub-boards</li>}
        </ul>
      </nav>

      <div className="side-block">
        <h2 className="side-head">Tags</h2>
        {tags.length === 0 && <p className="side-empty">No tags here yet</p>}
        <ul className="side-tags">
          {tags.map(({ tag, count }) => {
            const on = activeTags.includes(tag)
            return (
              <li key={tag}>
                <button
                  type="button"
                  className={`chip chip-btn${on ? ' is-on' : ''}`}
                  aria-pressed={on}
                  onClick={() => onToggleTag(tag)}
                >
                  #{tag}
                  <span className="chip-count">{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {activeTags.length > 0 && (
          <button type="button" className="link-btn" onClick={onClearTags}>
            Clear {activeTags.length} tag filter{activeTags.length === 1 ? '' : 's'}
          </button>
        )}
      </div>
    </aside>
  )
}
