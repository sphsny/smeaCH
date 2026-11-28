import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { breadcrumb, leaf } from '../data/categories'
import { formatLabel } from '../data/formats'
import { BODY_MAX, addPost, getThread, useDb } from '../lib/store'
import { anonToken, posterId } from '../lib/identity'
import { relativeTime } from '../lib/rank'
import { thumbnail } from '../lib/thumb'
import { PostBody } from '../components/PostBody'

export function Thread({ boardPath, threadId }: { boardPath: string; threadId: number }) {
  const db = useDb()
  const found = getThread(db, threadId)
  const boxRef = useRef<HTMLTextAreaElement>(null)
  const [body, setBody] = useState('')
  const [zoom, setZoom] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!found) {
    return (
      <div className="page notfound">
        <h1>Thread not found</h1>
        <Link className="btn" to={`/${boardPath}`}>
          Back to /{boardPath}
        </Link>
      </div>
    )
  }

  const { thread, posts } = found
  const crumbs = breadcrumb(thread.boardPath)

  /** Clicking a post number drops a quote into the reply box. */
  function quote(postNumber: number) {
    setBody((prev) => (prev.endsWith('\n') || prev === '' ? prev : prev + '\n') + `>>${postNumber}\n`)
    const el = boxRef.current
    if (el) {
      el.focus()
      requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length))
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      addPost(thread.id, body)
      setBody('')
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post.')
    }
  }

  return (
    <div className="page thread">
      <div className="pathbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">/</Link>
          {crumbs.map((c, i) => (
            <span key={c.path}>
              <Link to={`/${c.path}`}>{leaf(c.path)}</Link>
              {i < crumbs.length - 1 && <span className="sep">/</span>}
            </span>
          ))}
          <span className="sep">/</span>
          <span className="crumb-current">t/{thread.id}</span>
        </nav>
      </div>

      <article className="thread-head">
        {thread.image ? (
          <button
            type="button"
            className={`thread-media thread-image-btn${zoom ? ' is-zoom' : ''}`}
            onClick={() => setZoom((v) => !v)}
            aria-label={zoom ? 'Shrink image' : 'Expand image'}
          >
            <img src={thread.image.url} alt={`Image attached to "${thread.title}"`} />
          </button>
        ) : thread.hasImage ? (
          <div
            className="thread-media thread-image-gen"
            style={{ backgroundImage: thumbnail(thread.id) }}
            aria-hidden="true"
          />
        ) : null}
        <span className={`fmt fmt-${thread.format}`}>[{formatLabel(thread.format)}]</span>
        <h1 className="thread-title">{thread.title}</h1>
        {thread.tags.length > 0 && (
          <ul className="chips">
            {thread.tags.map((t) => (
              <li key={t}>
                <Link className="chip" to={`/${thread.boardPath}?tag=${encodeURIComponent(t)}`}>
                  #{t}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </article>

      <ol className="posts">
        {posts.map((p) => {
          const pid = posterId(thread.id, p.token)
          return (
            <li className={`post${p.isOp ? ' is-op' : ''}`} id={`p${p.id}`} key={p.id}>
              <div className="post-head">
                <button
                  type="button"
                  className="post-no"
                  title="Quote this post"
                  onClick={() => quote(p.id)}
                >
                  No.{p.id}
                </button>
                <span className="poster-id" title="Same ID means same person, in this thread only">
                  {pid}
                </span>
                {p.isOp && <span className="op-badge">OP</span>}
                <time dateTime={new Date(p.createdAt).toISOString()}>{relativeTime(p.createdAt)}</time>
              </div>
              <PostBody text={p.body} />
            </li>
          )
        })}
      </ol>

      <form className="panel form reply" onSubmit={submit}>
        <h2>Reply</h2>
        <label className="field">
          <span className="field-label">
            Your post <em>{body.length}/{BODY_MAX}</em>
          </span>
          <textarea
            ref={boxRef}
            value={body}
            rows={5}
            maxLength={BODY_MAX}
            onChange={(e) => setBody(e.target.value)}
            placeholder={'Click any No. above to quote it.\nStart a line with > for greentext.'}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Post reply
          </button>
          <span className="hint">
            You post as <code>{posterId(thread.id, anonToken())}</code> in this thread
          </span>
        </div>
      </form>
    </div>
  )
}
