import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEFAULT_FORMAT, FORMATS, type FormatId } from '../data/formats'
import { BODY_MAX, TAGS_MAX, TITLE_MAX, createThread, parseTagInput } from '../lib/store'
import { ACCEPT, attachmentSize, processImage } from '../lib/images'
import type { Attachment } from '../lib/types'

/** The post form, as an imageboard table: label cells on the left, fields on the right. */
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
      clearFile()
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
    <div className="postform-outer">
      <form className="postform" onSubmit={submit} aria-label={`New thread in /${boardPath}/`}>
        <table className="post-table">
          <tbody>
            <tr>
              <th>
                <label htmlFor="nt-subject">Subject</label>
                <small>
                  {title.length}/{TITLE_MAX}
                </small>
              </th>
              <td>
                <div className="with-submit">
                  <input
                    id="nt-subject"
                    type="text"
                    value={title}
                    maxLength={TITLE_MAX}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" className="btn" disabled={reading}>
                    New Thread
                  </button>
                </div>
              </td>
            </tr>
            <tr>
              <th id="nt-format">Format</th>
              <td>
                <div className="radio-row" role="radiogroup" aria-labelledby="nt-format">
                  {FORMATS.map((f) => (
                    <label key={f.id} className={`fmt-pick fmt-${f.id}`} title={f.hint}>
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
              </td>
            </tr>
            <tr>
              <th>
                <label htmlFor="nt-tags">Tags</label>
                <small>
                  {tags.length}/{TAGS_MAX}
                </small>
              </th>
              <td>
                <input
                  id="nt-tags"
                  type="text"
                  value={tagText}
                  onChange={(e) => setTagText(e.target.value)}
                  placeholder="revision, past-papers"
                />
                {tags.length > 0 && <div className="tag-preview">{tags.map((t) => `#${t}`).join(' ')}</div>}
              </td>
            </tr>
            <tr>
              <th>
                <label htmlFor="nt-body">Comment</label>
                <small>
                  {body.length}/{BODY_MAX}
                </small>
              </th>
              <td>
                <textarea
                  id="nt-body"
                  value={body}
                  maxLength={BODY_MAX}
                  rows={6}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={'>greentext\n>>1234 to quote a post'}
                />
              </td>
            </tr>
            <tr>
              <th>
                <label htmlFor="nt-file">File</label>
                <small>optional</small>
              </th>
              <td>
                <input
                  ref={fileRef}
                  id="nt-file"
                  className="file-input"
                  type="file"
                  accept={ACCEPT}
                  onChange={(e) => void pickFile(e.target.files?.[0])}
                />
                {reading && <div className="hint">Reading…</div>}
                {image && (
                  <div className="upload">
                    <img className="upload-preview" src={image.url} alt="" />
                    <span className="hint upload-meta">
                      {imageName} ({image.width}×{image.height}, {attachmentSize(image)})
                    </span>
                    <button type="button" className="link-btn" onClick={clearFile}>
                      [remove]
                    </button>
                  </div>
                )}
              </td>
            </tr>
          </tbody>
        </table>
        <div className="form-foot">
          {error ? <p className="error">{error}</p> : <span className="hint">Images are resized to fit this browser's storage.</span>}
          <button type="button" className="link-btn" onClick={onClose}>
            [cancel]
          </button>
        </div>
      </form>
    </div>
  )
}
