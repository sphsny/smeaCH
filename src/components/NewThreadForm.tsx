import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEFAULT_FORMAT, FORMATS, type FormatId } from '../data/formats'
import { BODY_MAX, TAGS_MAX, TITLE_MAX, createThread, parseTagInput } from '../lib/store'
import { ACCEPT, attachmentSize, processImage } from '../lib/images'
import type { Attachment } from '../lib/types'

export function NewThreadForm({ boardPath, onClose }: { boardPath: string; onClose: () => void }) {
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [format, setFormat] = useState<FormatId>(DEFAULT_FORMAT)
  const [tagText, setTagText] = useState('')
  const [body, setBody] = useState('')
  const [image, setImage] = useState<Attachment | null>(null)
  const [imageName, setImageName] = useState('')
  const [reading, setReading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tags = parseTagInput(tagText)

  async function pickFile(file: File | undefined) {
    if (!file) return
    setReading(true)
    setError(null)
    try {
      setImage(await processImage(file))
      setImageName(file.name)
    } catch (err) {
      setImage(null)
      setImageName('')
      setError(err instanceof Error ? err.message : 'That image could not be used.')
    } finally {
      setReading(false)
    }
  }

  function clearFile() {
    setImage(null)
    setImageName('')
    if (fileRef.current) fileRef.current.value = ''
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const id = createThread({ boardPath, title, format, tags, body, image })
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

      <div className="field">
        <span className="field-label">Image <em>optional</em></span>
        <div className="upload">
          <input
            ref={fileRef}
            id="thread-image"
            className="upload-input"
            type="file"
            accept={ACCEPT}
            onChange={(e) => void pickFile(e.target.files?.[0])}
          />
          <label className="btn upload-btn" htmlFor="thread-image">
            {reading ? 'Reading…' : image ? 'Choose another' : 'Choose image'}
          </label>
          {image ? (
            <>
              <img className="upload-preview" src={image.url} alt="" />
              <span className="hint upload-meta">
                {imageName} · {image.width}×{image.height} · {attachmentSize(image)}
              </span>
              <button type="button" className="link-btn" onClick={clearFile}>
                Remove
              </button>
            </>
          ) : (
            <span className="hint">PNG, JPEG, WebP or GIF. Resized to fit this browser's storage.</span>
          )}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={reading}>
          Post thread
        </button>
      </div>
    </form>
  )
}
