import { Fragment } from 'react'

/**
 * Renders post text. React escapes everything by default, so no HTML from a
 * post can ever reach the DOM as markup.
 *
 *  - a line starting with `>` (but not `>>`) is greentext
 *  - `>>N` anywhere becomes a link to that post
 */
export function PostBody({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <div className="post-body">
      {lines.map((line, i) => {
        const isQuote = line.startsWith('>') && !line.startsWith('>>')
        if (line.trim() === '') return <br key={i} />
        return (
          <p key={i} className={isQuote ? 'greentext' : undefined}>
            {renderInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function renderInline(line: string) {
  const parts = line.split(/(>>\d+)/g)
  return parts.map((part, i) => {
    const m = /^>>(\d+)$/.exec(part)
    if (!m) return <Fragment key={i}>{part}</Fragment>
    return (
      <a key={i} className="quotelink" href={`#p${m[1]}`}>
        {part}
      </a>
    )
  })
}

/** First ~N characters of a post, with quote lines stripped, for card previews. */
export function excerpt(text: string, max = 100): string {
  const flat = text
    .split('\n')
    .filter((l) => !l.startsWith('>'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  return flat.length > max ? flat.slice(0, max).trimEnd() + '…' : flat
}
