import { Link } from 'react-router-dom'
import { categories, childBoards, leaf } from '../data/categories'
import { listThreads, opPost, threadCount, useDb } from '../lib/store'
import { ThreadCard } from '../components/ThreadCard'
import { useMasonry } from '../lib/masonry'

/**
 * Directory of categories, then one unsorted list of what is busy right now.
 * No sort controls here by design — picking an order is the board page's job.
 *
 * Three levels show at once: the category is the panel's heading and a link of
 * its own, its boards are the rows, and their sub-boards trail underneath.
 */
export function Home() {
  const db = useDb()
  const active = listThreads(db, { sort: 'hot', limit: 12 })
  const cards = useMasonry<HTMLDivElement>(active.map((t) => t.id).join(','))

  return (
    <div className="page home">
      <section className="panels" aria-label="Categories">
        {categories().map((category) => (
          <section className="panel" key={category.path}>
            <h2 className="panel-title">
              <Link className="panel-link" to={`/${category.path}`}>
                /{category.path}
              </Link>
            </h2>
            <ul className="panel-boards">
              {childBoards(category.path).map((board) => {
                const kids = childBoards(board.path)
                return (
                  <li key={board.path}>
                    <Link className="board-link" to={`/${board.path}`}>
                      <span className="board-path">/{leaf(board.path)}</span>
                      <span className="board-title">{board.title}</span>
                      <span className="board-count">{threadCount(db, board.path)}</span>
                    </Link>
                    {kids.length > 0 && (
                      <ul className="board-kids">
                        {kids.slice(0, 4).map((k) => (
                          <li key={k.path}>
                            <Link to={`/${k.path}`}>/{leaf(k.path)}</Link>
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
        <div className="cards" ref={cards}>
          {active.map((t) => (
            <ThreadCard key={t.id} thread={t} preview={opPost(db, t.id)?.body ?? ''} showBoard />
          ))}
        </div>
      </section>
    </div>
  )
}
