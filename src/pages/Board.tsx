import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { breadcrumb, getBoard, leaf } from '../data/categories'
import { FORMATS, type FormatId } from '../data/formats'
import { listThreads, opPost, tagsInBoard, useDb } from '../lib/store'
import type { Sort } from '../lib/types'
import { Sidebar } from '../components/Sidebar'
import { ThreadCard } from '../components/ThreadCard'
import { NewThreadForm } from '../components/NewThreadForm'
import { useMasonry } from '../lib/masonry'

/**
 * Filters live in the query string (`?fmt=`, `?tag=`, `?sort=`) so a filtered
 * view can be linked and survives a reload.
 */
export function Board({ boardPath }: { boardPath: string }) {
  const db = useDb()
  const [params, setParams] = useSearchParams()
  const [composing, setComposing] = useState(false)

  const board = getBoard(boardPath)
  const crumbs = breadcrumb(boardPath)

  const activeFormats = params.getAll('fmt') as FormatId[]
  const activeTags = params.getAll('tag')
  const sort = (params.get('sort') as Sort) ?? 'hot'

  const tags = useMemo(() => tagsInBoard(db, boardPath), [db, boardPath])
  const threads = useMemo(
    () => listThreads(db, { board: boardPath, formats: activeFormats, tags: activeTags, sort }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, boardPath, params.toString()],
  )

  const cards = useMasonry<HTMLDivElement>(threads.map((t) => t.id).join(','))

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
        <h1>/{boardPath}</h1>
        <p>No such board.</p>
        <Link className="btn" to="/">
          Back to all boards
        </Link>
      </div>
    )
  }

  return (
    <div className="page board">
      <div className="pathbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">/</Link>
          {crumbs.map((c, i) => (
            <span key={c.path}>
              <Link to={`/${c.path}`} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
                {leaf(c.path)}
              </Link>
              {i < crumbs.length - 1 && <span className="sep">/</span>}
            </span>
          ))}
        </nav>
      </div>

      <div className="board-grid">
        <button
          type="button"
          className="drawer-toggle"
          aria-expanded={params.get('nav') === '1'}
          onClick={() => toggleParam('nav', '1')}
        >
          {params.get('nav') === '1' ? 'Hide' : 'Browse'} sub-boards &amp; tags
        </button>

        <div className={`sidebar-wrap${params.get('nav') === '1' ? ' is-open' : ''}`}>
          <Sidebar
            boardPath={boardPath}
            tags={tags}
            activeTags={activeTags}
            onToggleTag={(t) => toggleParam('tag', t)}
            onClearTags={clearTags}
          />
        </div>

        <div className="board-main">
          <div className="controls">
            <ul className="format-filter" aria-label="Filter by format">
              {FORMATS.map((f) => {
                const on = activeFormats.includes(f.id)
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      className={`fmt-btn fmt-${f.id}${on ? ' is-on' : ''}`}
                      aria-pressed={on}
                      title={f.hint}
                      onClick={() => toggleParam('fmt', f.id)}
                    >
                      {f.label}
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="controls-right">
              <div className="sort" role="group" aria-label="Sort threads">
                {(['hot', 'recent'] as Sort[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`sort-btn${sort === s ? ' is-on' : ''}`}
                    aria-pressed={sort === s}
                    onClick={() => setSort(s)}
                  >
                    {s === 'hot' ? 'Hot' : 'Recent'}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn-primary new-btn" onClick={() => setComposing((v) => !v)}>
                <span aria-hidden="true">+</span> New
              </button>
            </div>
          </div>

          {composing && <NewThreadForm boardPath={boardPath} onClose={() => setComposing(false)} />}

          <p className="result-count">
            {threads.length} thread{threads.length === 1 ? '' : 's'}
            {activeFormats.length > 0 && ` · ${activeFormats.length} format filter`}
            {activeTags.length > 0 && ` · ${activeTags.map((t) => '#' + t).join(' ')}`}
          </p>

          {threads.length === 0 ? (
            <p className="empty">Nothing matches these filters yet. Start the thread.</p>
          ) : (
            <div className="cards" ref={cards}>
              {threads.map((t) => (
                <ThreadCard
                  key={t.id}
                  thread={t}
                  preview={opPost(db, t.id)?.body ?? ''}
                  showBoard={t.boardPath !== boardPath}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
