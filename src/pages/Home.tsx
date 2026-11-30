import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { categories, childBoards, leaf } from '../data/categories'
import { listThreads, opPost, threadCount, useDb } from '../lib/store'
import { ThreadCard } from '../components/ThreadCard'

/**
 * Banner and name, then two boxes: the board directory and a catalog of what
 * is busy right now. No sort controls here by design; that is a board's job.
 *
 * Three levels show at once: the category heads a column, its boards are the
 * rows, and their sub-boards trail underneath in brackets.
 */
export function Home() {
  const db = useDb()
  const active = listThreads(db, { sort: 'hot', limit: 12 })

  return (
    <div className="page home">
      <header className="site-head">
        <img className="logo logo-home" src="/logo.png" alt="" width={640} height={491} />
        <h1 className="site-title">
          <span className="wordmark-base">smea</span>
          <span className="wordmark-accent">ch</span>
        </h1>
      </header>

      <section className="box box-layered" aria-labelledby="boards-title">
        <h2 className="box-title" id="boards-title">
          Boards
        </h2>
        <div className="box-content dir">
          {categories().map((category) => (
            <section className="dir-cat" key={category.path}>
              <h3 className="dir-head">
                <Link to={`/${category.path}`}>/{category.path}/</Link>
                <span className="dir-name"> - {category.title}</span>
              </h3>
              <ul className="dir-list">
                {childBoards(category.path).map((board) => {
                  const kids = childBoards(board.path)
                  return (
                    <li key={board.path}>
                      <Link className="dir-board" to={`/${board.path}`}>
                        /{leaf(board.path)}/
                      </Link>
                      <span className="dir-title"> - {board.title}</span>{' '}
                      <span className="dir-count">({threadCount(db, board.path)})</span>
                      {kids.length > 0 && (
                        <div className="dir-kids">
                          [
                          {kids.map((k, i) => (
                            <Fragment key={k.path}>
                              {i > 0 && <span className="bl-sep">/</span>}
                              <Link to={`/${k.path}`} title={k.title}>
                                {leaf(k.path)}
                              </Link>
                            </Fragment>
                          ))}
                          ]
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className="box" aria-labelledby="active-title">
        <h2 className="box-title" id="active-title">
          Active threads
        </h2>
        <div className="box-content">
          <div className="catalog">
            {active.map((t) => (
              <ThreadCard key={t.id} thread={t} preview={opPost(db, t.id)?.body ?? ''} showBoard />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
