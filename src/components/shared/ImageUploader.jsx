import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2, UploadCloud, UserRound } from 'lucide-react'
import Button from '../ui/Button'
import Portrait from './Portrait'
import { cx } from '../../lib/utils'

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Photograph uploader with local preview.
 *
 * Files are never uploaded from the demo build; the preview is a local object
 * URL and the file object is returned for the future multipart POST to
 * /api/cases/{id}/photo/. Production must validate type and virus-scan server
 * side as well.
 */
export default function ImageUploader({ value, onChange, onClear, error, nameForSample = 'Demo photo' }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState('')

  useEffect(
    () => () => {
      if (value?.preview) URL.revokeObjectURL(value.preview)
    },
    [value?.preview],
  )

  const acceptFile = (file) => {
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      setLocalError('Use a JPG, PNG or WebP image.')
      return
    }
    if (file.size > MAX_BYTES) {
      setLocalError('That image is larger than 5 MB. Compress it and try again.')
      return
    }
    setLocalError('')
    const preview = URL.createObjectURL(file)
    onChange({ file, preview, name: file.name, size: file.size, source: 'upload' })
  }

  const useSample = () => {
    setLocalError('')
    onChange({ file: null, preview: null, name: nameForSample, source: 'sample' })
  }

  const message = localError || error

  if (value) {
    return (
      <div className="col gap-3">
        <div className="upload-preview">
          <div className="upload-preview-thumb">
            {value.preview ? (
              <img src={value.preview} alt="Uploaded photograph preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Portrait seed={`sample-${nameForSample}`} name={nameForSample} />
            )}
          </div>
          <div className="upload-preview-meta">
            <strong className="small">{value.name}</strong>
            <span className="xs muted">
              {value.source === 'sample'
                ? 'Illustrated demo portrait — no real photograph used'
                : `${(value.size / 1024).toFixed(0)} KB · local preview only`}
            </span>
            <span className="xs muted">Stored with case-level access control once submitted.</span>
            <div className="row gap-2" style={{ marginTop: 4 }}>
              <Button size="sm" variant="default" icon={ImagePlus} onClick={() => inputRef.current?.click()}>
                Replace
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon={Trash2}
                onClick={() => {
                  onClear?.()
                  setLocalError('')
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          className="sr-only"
          id="person-photo-input"
          onChange={(event) => acceptFile(event.target.files?.[0])}
        />
        {message && <span className="error-text">{message}</span>}
      </div>
    )
  }

  return (
    <div className="col gap-2">
      <div
        className={cx('uploader', dragging && 'dragging')}
        role="button"
        tabIndex={0}
        aria-label="Upload a recent photograph"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          acceptFile(event.dataTransfer.files?.[0])
        }}
      >
        <span className="uploader-icon"><UploadCloud size={20} aria-hidden="true" /></span>
        <h3>Upload a recent, clear photograph</h3>
        <p>Drag and drop or click to browse · JPG, PNG or WebP · max 5 MB</p>
        <p className="xs" style={{ marginTop: 6 }}>A front-facing photo from the last 6 months gives the best AI matching quality.</p>
      </div>

      <div className="row gap-2" style={{ justifyContent: 'center' }}>
        <span className="xs muted">No photograph available?</span>
        <Button size="sm" variant="ghost" icon={UserRound} onClick={useSample}>
          Use demo portrait
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        className="sr-only"
        id="person-photo-input"
        onChange={(event) => acceptFile(event.target.files?.[0])}
      />
      {message && <span className="error-text">{message}</span>}
    </div>
  )
}
