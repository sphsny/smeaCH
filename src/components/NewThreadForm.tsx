import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FORMATS, type FormatId } from '../data/formats'
import { BODY_MAX, TAGS_MAX, TITLE_MAX, createThread, parseTagInput } from '../lib/store'

export function NewThreadForm({ boardPath, onClose }: { boardPath: string; onClose: () => void }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [format, setFormat] = useState<FormatId>('discussion')
  const [tagText, setTagText] = useState('')
  const [body, setBody] = useState('')
  const [hasImage, setHasImage] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tags = parseTagInput(tagText)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const id = createThread({ boardPath, title, format, tags, body, hasImage })
      navigate(`/${boardPath}/t/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <div className="form-head">
        <h2>New thread in /{boardPath}</h2>
        <button type="button" className="link-btn" onClick={onClose}>
          Cancel
        </button>
      </div>

      <label className="field">
        <span className="field-label">
          Title <em>{title.length}/{TITLE_MAX}</em>
        </span>
        <input
          value={title}
          maxLength={TITLE_MAX}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Say the thing in one line"
          autoFocus
        />
      </label>

      <fieldset className="field">
        <legend className="field-label">Format</legend>
        <div className="radio-row">
          {FORMATS.map((f) => (
            <label key={f.id} className={`fmt-pick${format === f.id ? ' is-on' : ''}`} title={f.hint}>
              <input
                type="radio"
                name="format"
                value={f.id}
                checked={format === f.id}
                onChange={() => setFormat(f.id)}
              />
              {f.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="field">
        <span className="field-label">
          Tags <em>{tags.length}/{TAGS_MAX}</em>
        </span>
        <input
          value={tagText}
          onChange={(e) => setTagText(e.target.value)}
          placeholder="comma separated, e.g. revision, past-papers"
        />
        {tags.length > 0 && (
          <ul className="chips">
            {tags.map((t) => (
              <li key={t}>
                <span className="chip">#{t}</span>
              </li>
            ))}
          </ul>
        )}
      </label>

      <label className="field">
        <span className="field-label">
          Body <em>{body.length}/{BODY_MAX}</em>
        </span>
        <textarea
          value={body}
          maxLength={BODY_MAX}
          rows={7}
          onChange={(e) => setBody(e.target.value)}
          placeholder={'Start a line with > for greentext.\nUse >>1234 to quote a post.'}
        />
      </label>

      <label className="check">
        <input type="checkbox" checked={hasImage} onChange={(e) => setHasImage(e.target.checked)} />
        Attach an image <em>(prototype: generates a placeholder)</em>
      </label>

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Post thread
        </button>
      </div>
    </form>
  )
}
