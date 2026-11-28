import { Link } from 'react-router-dom'
import { PANELS, getBoard, childBoards } from '../data/categories'
import { listThreads, opPost, threadCount, useDb } from '../lib/store'
import { ThreadCard } from '../components/ThreadCard'

/**
 * Directory of panels, then one unsorted list of what is busy right now.
 * No sort controls here by design — picking an order is the board page's job.
 */
export function Home() {
  const db = useDb()
  const active = listThreads(db, { sort: 'hot', limit: 12 })

  return (
    <div className="page home">
      <section className="panels" aria-label="Categories">
        {PANELS.map((panel) => (
          <section className="panel" key={panel.id}>
            <h2 className="panel-title">{panel.title}</h2>
            <ul className="panel-boards">
              {panel.boards.map((path) => {
                const board = getBoard(path)
                if (!board) return null
                const kids = childBoards(path)
                return (
                  <li key={path}>
                    <Link className="board-link" to={`/${path}`}>
                      <span className="board-path">/{path}</span>
                      <span className="board-title">{board.title}</span>
                      <span className="board-count">{threadCount(db, path)}</span>
                    </Link>
                    {kids.length > 0 && (
                      <ul className="board-kids">
                        {kids.slice(0, 4).map((k) => (
                          <li key={k.path}>
                            <Link to={`/${k.path}`}>/{k.path.split('/').pop()}</Link>
                          </li>
                        ))}
                        {kids.length > 4 && <li className="more">+{kids.length - 4}</li>}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </section>

      <section className="feed" aria-label="Active threads">
        <h2 className="section-head">Active now</h2>
        <div className="cards">
          {active.map((t) => (
            <ThreadCard key={t.id} thread={t} preview={opPost(db, t.id)?.body ?? ''} showBoard />
          ))}
        </div>
      </section>
    </div>
  )
}
