import { Link } from 'react-router-dom'
import type { Thread } from '../lib/types'
import { formatLabel } from '../data/formats'
import { getBoard } from '../data/categories'
import { relativeTime } from '../lib/rank'
import { thumbnail } from '../lib/thumb'
import { excerpt } from './PostBody'

export function threadUrl(t: Thread) {
  return `/${t.boardPath}/t/${t.id}`
}

export function ThreadCard({
  thread,
  preview,
  showBoard = false,
}: {
  thread: Thread
  preview: string
  showBoard?: boolean
}) {
  const board = getBoard(thread.boardPath)
  return (
    <article className="card">
      <Link className="card-hit" to={threadUrl(thread)}>
        <span className="sr-only">{thread.title}</span>
      </Link>
      {thread.image ? (
        <img
          className="card-thumb"
          src={thread.image.url}
          alt=""
          loading="lazy"
          decoding="async"
          /* Known up front, so masonry does not reflow when the image arrives. */
          style={{ aspectRatio: `${thread.image.width} / ${thread.image.height}` }}
        />
      ) : thread.hasImage ? (
        <div className="card-thumb card-thumb-gen" style={{ backgroundImage: thumbnail(thread.id) }} aria-hidden="true" />
      ) : null}
      <div className="card-main">
        <div className="card-top">
          <span className={`fmt fmt-${thread.format}`}>[{formatLabel(thread.format)}]</span>
          {showBoard && board && (
            <Link className="card-board" to={`/${thread.boardPath}`}>
              /{thread.boardPath}
            </Link>
          )}
        </div>
        <h3 className="card-title">{thread.title}</h3>
        <p className="card-text">{excerpt(preview)}</p>
        {thread.tags.length > 0 && (
          <ul className="chips">
            {thread.tags.map((tag) => (
              <li key={tag}>
                <Link className="chip" to={`/${thread.boardPath}?tag=${encodeURIComponent(tag)}`}>
                  #{tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="card-meta">
          <span>{thread.replyCount} {thread.replyCount === 1 ? 'reply' : 'replies'}</span>
          <span aria-hidden="true">·</span>
          <span>{relativeTime(thread.lastReplyAt)}</span>
        </div>
      </div>
    </article>
  )
}
