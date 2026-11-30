import { Link } from 'react-router-dom'
import type { Thread } from '../lib/types'
import { formatLabel } from '../data/formats'
import { relativeTime } from '../lib/rank'
import { thumbnail } from '../lib/thumb'
import { excerpt } from './PostBody'

export function threadUrl(t: Thread) {
  return `/${t.boardPath}/t/${t.id}`
}

/**
 * One catalog tile, imageboard-style: thumbnail, `R: n` stats line, then the
 * subject in bold running straight into the opening post's text. The whole
 * tile is a link; the board and tag links sit above that hit area.
 */
export function ThreadCard({
  thread,
  preview,
  showBoard = false,
}: {
  thread: Thread
  preview: string
  showBoard?: boolean
}) {
  return (
    <article className="tile">
      <Link className="tile-hit" to={threadUrl(thread)}>
        <span className="sr-only">{thread.title}</span>
      </Link>
      {thread.image ? (
        <img
          className="tile-thumb"
          src={thread.image.url}
          alt=""
          loading="lazy"
          decoding="async"
          width={thread.image.width}
          height={thread.image.height}
        />
      ) : thread.hasImage ? (
        <div className="tile-thumb tile-thumb-gen" style={{ backgroundImage: thumbnail(thread.id) }} aria-hidden="true" />
      ) : null}
      <div className="tile-stats">
        <b>R: {thread.replyCount}</b> / {relativeTime(thread.lastReplyAt)}
      </div>
      <div className="tile-meta">
        <span className={`fmt fmt-${thread.format}`}>[{formatLabel(thread.format)}]</span>
        {showBoard && (
          <Link className="tile-board" to={`/${thread.boardPath}`}>
            /{thread.boardPath}/
          </Link>
        )}
      </div>
      <p className="tile-text">
        <strong className="tile-subject">{thread.title}</strong>
        {excerpt(preview)}
      </p>
      {thread.tags.length > 0 && (
        <p className="tile-tags">
          {thread.tags.map((tag) => (
            <Link key={tag} to={`/${thread.boardPath}?tag=${encodeURIComponent(tag)}`}>
              #{tag}
            </Link>
          ))}
        </p>
      )}
    </article>
  )
}
