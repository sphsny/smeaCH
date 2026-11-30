import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getBoard } from '../data/categories'
import type { FormatId } from '../data/formats'
import { listThreads, tagsInBoard, useDb } from '../lib/store'
import type { Sort } from '../lib/types'
import { BoardHeader } from '../components/BoardHeader'
import { BoardOptions } from '../components/BoardOptions'
import { ThreadCard } from '../components/ThreadCard'
import { NewThreadForm } from '../components/NewThreadForm'

/** The two orderings, as the pair of buttons beside the catalog heading. */
const SORTS: { id: Sort; label: string }[] = [
  { id: 'hot', label: 'Popular' },
  { id: 'recent', label: 'Last reply' },
]

/**
 * A board is its catalog. Filters live in the query string (`?fmt=`, `?tag=`,
 * `?sort=`) so a filtered view can be linked and survives a reload.
 */
export function Board({ boardPath }: { boardPath: string }) {
  const db = useDb()
  const [params, setParams] = useSearchParams()
  const [composing, setComposing] = useState(false)

  const board = getBoard(boardPath)

  const activeFormats = params.getAll('fmt') as FormatId[]
  const activeTags = params.getAll('tag')
  const sort = (params.get('sort') as Sort) ?? 'hot'

  const tags = useMemo(() => tagsInBoard(db, boardPath), [db, boardPath])
  const threads = useMemo(
    () => listThreads(db, { board: boardPath, formats: activeFormats, tags: activeTags, sort }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, boardPath, params.toString()],
  )

  function toggleParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    const current = next.getAll(key)
    next.delete(key)
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    updated.forEach((v) => next.append(key, v))
    setParams(next, { replace: true })
  }

  function setSort(value: Sort) {
    const next = new URLSearchParams(params)
    next.set('sort', value)
    setParams(next, { replace: true })
  }

  function clearTags() {
    const next = new URLSearchParams(params)
    next.delete('tag')
    setParams(next, { replace: true })
  }

  if (!board) {
    return (
      <div className="page notfound">
        <h1 className="board-title">/{boardPath}/ - 404</h1>
        <p>No such board.</p>
        <p>
          [<Link to="/">Return to all boards</Link>]
        </p>
      </div>
    )
  }

  return (
    <div className="page board">
      <BoardHeader boardPath={boardPath} title={board.title} />

      <div className="post-toggle">
        {composing ? (
          <NewThreadForm boardPath={boardPath} onClose={() => setComposing(false)} />
        ) : (
          <button type="button" className="bracket-btn big-toggle" onClick={() => setComposing(true)}>
            [Start a New Thread]
          </button>
        )}
      </div>

      <hr />

      <BoardOptions
        boardPath={boardPath}
        tags={tags}
        activeTags={activeTags}
        activeFormats={activeFormats}
        onToggleTag={(t) => toggleParam('tag', t)}
        onClearTags={clearTags}
        onToggleFormat={(f) => toggleParam('fmt', f)}
      />

      <hr />

      <div className="catalog-bar">
        <div className="catalog-sort" role="group" aria-label="Sort threads">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`opt-btn${sort === s.id ? ' is-on' : ''}`}
              aria-pressed={sort === s.id}
              onClick={() => setSort(s.id)}
            >
              [{s.label}]
            </button>
          ))}
        </div>
        <h2 className="catalog-head">
          Catalog <span className="catalog-count">({threads.length} thread{threads.length === 1 ? '' : 's'})</span>
        </h2>
      </div>

      {threads.length === 0 ? (
        <p className="empty">Nothing matches these filters yet. Start the thread.</p>
      ) : (
        <div className="catalog">
          {threads.map((t) => (
            <ThreadCard
              key={t.id}
              thread={t}
              showBoard={t.boardPath !== boardPath}
            />
          ))}
        </div>
      )}
    </div>
  )
}
