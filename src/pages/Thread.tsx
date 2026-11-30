import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBoard } from '../data/categories'
import { formatLabel } from '../data/formats'
import { BODY_MAX, addPost, getThread, useDb } from '../lib/store'
import { anonToken, posterId } from '../lib/identity'
import { boardDate, relativeTime } from '../lib/rank'
import { thumbnail } from '../lib/thumb'
import type { Post, Thread as ThreadT } from '../lib/types'
import { BoardHeader } from '../components/BoardHeader'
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
        <h1 className="board-title">Thread not found</h1>
        <p>
          [<Link to={`/${boardPath}`}>Return to /{boardPath}/</Link>]
        </p>
      </div>
    )
  }

  const { thread, posts } = found
  const board = getBoard(thread.boardPath)
  const [op, ...replies] = posts
  const myId = posterId(thread.id, anonToken())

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

  const back = `/${thread.boardPath}`

  return (
    <div className="page thread">
      <BoardHeader boardPath={thread.boardPath} title={board?.title ?? thread.boardPath} />

      <div className="mode-bar">Posting mode: Reply</div>
      <div className="postform-outer">
        <form className="postform" onSubmit={submit} aria-label="Reply">
          <table className="post-table">
            <tbody>
              <tr>
                <th>Poster</th>
                <td>
                  <div className="with-submit">
                    <span className="as-id">
                      <span className="name">Anonymous</span> ID: <code>{myId}</code>
                    </span>
                    <button type="submit" className="btn">
                      New Reply
                    </button>
                  </div>
                </td>
              </tr>
              <tr>
                <th>
                  <label htmlFor="reply-body">Comment</label>
                  <small>
                    {body.length}/{BODY_MAX}
                  </small>
                </th>
                <td>
                  <textarea
                    id="reply-body"
                    ref={boxRef}
                    value={body}
                    rows={5}
                    maxLength={BODY_MAX}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={'Click a No. below to quote it.\n>greentext'}
                  />
                </td>
              </tr>
            </tbody>
          </table>
          {error && <p className="error">{error}</p>}
        </form>
      </div>

      <hr />
      <nav className="thread-links" id="top">
        [<Link to={back}>Return</Link>] [<a href="#bottom">Go to bottom</a>]
      </nav>
      <hr />

      <div className="thread-body">
        {op && (
          <div className="post op" id={`p${op.id}`}>
            {thread.image ? (
              <>
                <p className="fileinfo">
                  File: image ({thread.image.width}×{thread.image.height})
                </p>
                <button
                  type="button"
                  className={`op-image${zoom ? ' is-zoom' : ''}`}
                  onClick={() => setZoom((v) => !v)}
                  aria-label={zoom ? 'Shrink image' : 'Expand image'}
                >
                  <img src={thread.image.url} alt={`Image attached to "${thread.title}"`} />
                </button>
              </>
            ) : thread.hasImage ? (
              <div className="op-image op-image-gen" style={{ backgroundImage: thumbnail(thread.id) }} aria-hidden="true" />
            ) : null}
            <Intro post={op} thread={thread} first onQuote={quote} />
            {thread.tags.length > 0 && (
              <p className="post-tags">
                {thread.tags.map((t) => (
                  <Link key={t} to={`/${thread.boardPath}?tag=${encodeURIComponent(t)}`}>
                    #{t}
                  </Link>
                ))}
              </p>
            )}
            <PostBody text={op.body} />
          </div>
        )}

        {replies.map((p) => (
          <div className="reply-row" key={p.id}>
            <div className="post reply" id={`p${p.id}`}>
              <Intro post={p} thread={thread} onQuote={quote} />
              <PostBody text={p.body} />
            </div>
          </div>
        ))}
      </div>

      <hr />
      <nav className="thread-links" id="bottom">
        [<Link to={back}>Return</Link>] [<a href="#top">Go to top</a>]{' '}
        <span className="thread-stat">
          {thread.replyCount} {thread.replyCount === 1 ? 'reply' : 'replies'}
        </span>
      </nav>
    </div>
  )
}

/** `[Format] Subject Anonymous ID: abcd1234 (OP) 29/11/26 (Sun) 14:03 No.4821` */
function Intro({
  post,
  thread,
  first = false,
  onQuote,
}: {
  post: Post
  thread: ThreadT
  /** The opening post carries the thread's format and subject. */
  first?: boolean
  onQuote: (n: number) => void
}) {
  return (
    <p className="intro">
      {first && (
        <>
          <span className={`fmt fmt-${thread.format}`}>[{formatLabel(thread.format)}]</span>{' '}
          <h2 className="subject">{thread.title}</h2>{' '}
        </>
      )}
      <span className="name">Anonymous</span>{' '}
      <span className="poster-id" title="Same ID means same person, in this thread only">
        ID: {posterId(thread.id, post.token)}
      </span>{' '}
      {post.isOp && <span className="op-badge">(OP)</span>}{' '}
      <time dateTime={new Date(post.createdAt).toISOString()} title={relativeTime(post.createdAt)}>
        {boardDate(post.createdAt)}
      </time>{' '}
      <button type="button" className="post-no" title="Quote this post" onClick={() => onQuote(post.id)}>
        No.{post.id}
      </button>
    </p>
  )
}
