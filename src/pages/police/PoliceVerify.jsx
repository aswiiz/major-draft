import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  Info,
  ShieldX,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Portrait from '../../components/shared/Portrait'
import ConfidenceIndicator from '../../components/shared/ConfidenceIndicator'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import { Field, Textarea } from '../../components/ui/Form'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { listDetections, verifyDetection } from '../../services/detectionService'
import { useToast } from '../../lib/toast'
import { cx, formatDateTime, timeAgo } from '../../lib/utils'

const DECISIONS = [
  { id: 'verified', label: 'Confirm match', icon: CheckCircle2, variant: 'success' },
  { id: 'rejected', label: 'Reject candidate', icon: ShieldX, variant: 'danger' },
  { id: 'needs_evidence', label: 'Request evidence', icon: FileSearch, variant: 'default' },
]

export default function PoliceVerify() {
  const { detectionId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listDetections(), [])
  const [decision, setDecision] = useState('verified')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resolved, setResolved] = useState({})
  const [activeId, setActiveId] = useState(detectionId || null)

  const queue = useMemo(
    () =>
      (data || [])
        .filter((item) => !resolved[item.id])
        .filter((item) => ['pending', 'needs_evidence'].includes(item.status))
        .sort((a, b) => b.similarity - a.similarity),
    [data, resolved],
  )

  useEffect(() => {
    if (detectionId) setActiveId(detectionId)
    else if (!activeId && queue.length) setActiveId(queue[0].id)
  }, [detectionId, queue, activeId])

  const active = (data || []).find((item) => item.id === activeId) || queue[0]
  const noteValid = note.trim().length >= 15

  const submit = async (event) => {
    event.preventDefault()
    if (!active) return
    if (!noteValid) {
      toast.error('Verification note required', 'Write at least 15 characters explaining the decision.')
      return
    }
    setSubmitting(true)
    try {
      await verifyDetection({ id: active.id, decision, note })
      setResolved((current) => ({ ...current, [active.id]: decision }))
      toast.success(
        decision === 'verified' ? 'Match confirmed' : decision === 'rejected' ? 'Candidate rejected' : 'Additional evidence requested',
        `${active.id} · decision recorded against your badge.`,
      )
      setNote('')
      setDecision('verified')
      const next = queue.find((item) => item.id !== active.id)
      setActiveId(next?.id || null)
      if (!next) navigate('/police/verify', { replace: true })
    } catch (err) {
      toast.error('Could not record the decision', err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Verification workspace" />
        <div className="card card-pad col gap-3">
          <Skeleton height={28} width="40%" />
          <Skeleton height={320} radius={10} />
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <PageHeader title="Verification workspace" />
        <div className="card"><ErrorState message={error.message} onRetry={reload} /></div>
      </>
    )
  }

  if (!active) {
    return (
      <>
        <PageHeader title="Verification workspace" description="Human review of AI candidate matches." />
        <div className="card">
          <EmptyState
            icon={ClipboardCheck}
            title="Queue is clear"
            message="There are no candidates awaiting verification. New matches appear here as the detection engine processes camera frames."
            action={<Button variant="primary" to="/police/detections">Open detection center</Button>}
          />
        </div>
      </>
    )
  }

  const isVerified = active.status === 'verified'
  const caseLink = `/police/cases/${active.caseId}`

  return (
    <>
      <PageHeader
        title="Match verification"
        description="Compare the reference with the candidate frame, check the context, then record a decision with a mandatory note."
        actions={
          <>
            <span className="badge badge-warning">{queue.length} in queue</span>
            <Button to="/police/detections" variant="default">Detection center</Button>
          </>
        }
      />

      <div className="verify-grid">
        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Image comparison · {active.id}</h2>
                <p className="card-sub">
                  {active.person?.name} · {active.caseId} · {active.camera?.id}
                </p>
              </div>
              <StatusBadge status={active.status} />
            </div>
            <div className="card-body">
              <div className="compare-stack">
                <div className="compare-panel">
                  <div className="compare-panel-head">
                    <span>Reference photograph</span>
                    <span>{active.person?.caseId}</span>
                  </div>
                  <div className="compare-panel-body">
                    <Portrait seed={active.person?.id} name={active.person?.name} />
                    <span className="tag">Submitted by family</span>
                  </div>
                </div>
                <div className="compare-panel">
                  <div className="compare-panel-head">
                    <span>Candidate frame</span>
                    <span>{formatDateTime(active.timestamp)}</span>
                  </div>
                  <div className="compare-panel-body">
                    <Portrait seed={`${active.cameraId}-${active.id}`} name="Candidate frame" />
                    <span className="tag">{active.camera?.name}</span>
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '32%',
                        top: '22%',
                        width: '36%',
                        height: '38%',
                        border: '1.5px dashed #f59e0b',
                        borderRadius: 4,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <ConfidenceIndicator value={active.similarity} label="AI face similarity" threshold={68} />
              </div>

              <div className="mt-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                {[
                  ['Camera', `${active.camera?.id} · ${active.camera?.name}`],
                  ['Area', active.camera?.area],
                  ['Detected', formatDateTime(active.timestamp)],
                  ['Event age', timeAgo(active.timestamp)],
                  ['Model', `${active.model} ${active.modelVersion}`],
                  ['Face quality', `${active.quality} (${active.qualityScore}/100)`],
                  ['Camera distance', active.distance],
                  ['Face pixels', active.facePixels],
                ].map(([label, value]) => (
                  <div key={label} className="review-block" style={{ padding: 10 }}>
                    <span className="section-label" style={{ fontSize: 10 }}>{label}</span>
                    <p className="small" style={{ marginTop: 2 }}>{value || '—'}</p>
                  </div>
                ))}
              </div>

              <div className="callout callout-warning mt-4">
                <AlertTriangle aria-hidden="true" />
                <p className="xs">
                  Confirm only if the facial structure, age, gender presentation, clothing and scene
                  context all agree. A high similarity score alone is not sufficient evidence.
                </p>
              </div>
            </div>
          </div>

          <form className="card" onSubmit={submit}>
            <div className="card-head">
              <div>
                <h2 className="card-title">Officer decision</h2>
                <p className="card-sub">Stored with your badge number and written to the audit log</p>
              </div>
              <span className="badge badge-neutral">Mandatory note</span>
            </div>
            <div className="card-body col gap-4">
              <div className="col gap-2">
                {DECISIONS.map((option) => {
                  const Icon = option.icon
                  return (
                    <label
                      key={option.id}
                      className={cx('row gap-3')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: `1px solid ${decision === option.id ? 'var(--blue-500)' : 'var(--border)'}`,
                        background: decision === option.id ? 'var(--blue-50)' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="decision"
                        value={option.id}
                        checked={decision === option.id}
                        onChange={() => setDecision(option.id)}
                        style={{ accentColor: 'var(--blue-600)' }}
                      />
                      <Icon size={16} aria-hidden="true" style={{ color: option.id === 'verified' ? 'var(--green-600)' : option.id === 'rejected' ? 'var(--red-600)' : 'var(--text-muted)' }} />
                      <span className="small strong">{option.label}</span>
                    </label>
                  )
                })}
              </div>

              <Field
                label="Verification note"
                htmlFor="verify-note"
                required
                hint={`${note.trim().length}/15 characters minimum. Describe what you compared and why the decision was made.`}
                error={note && !noteValid ? 'Note is too short.' : undefined}
              >
                <Textarea
                  id="verify-note"
                  rows={4}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  error={note && !noteValid ? 'short' : undefined}
                  placeholder="e.g. Same clothing and build; walked east along the platform at 19:38. Face partially turned but the scar is visible."
                />
              </Field>

              <div className="form-nav">
                <Button variant="ghost" type="button" to={caseLink}>Open case file</Button>
                <Button type="submit" variant="primary" icon={ClipboardCheck} disabled={submitting || !noteValid}>
                  {submitting ? 'Recording…' : 'Record decision'}
                </Button>
              </div>
            </div>
          </form>
        </div>

        <aside className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Review queue</h2>
                <p className="card-sub">Priority by similarity</p>
              </div>
            </div>
            <div className="card-body" style={{ padding: 0, maxHeight: 420, overflowY: 'auto' }}>
              {queue.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cx('notif', item.id === active.id && 'unread')}
                  onClick={() => navigate(`/police/verify/${item.id}`)}
                  style={{ width: '100%' }}
                >
                  <span className={`notif-icon ${item.status === 'needs_evidence' ? 'info' : 'warning'}`} style={{ width: 40, height: 48, borderRadius: 6, overflow: 'hidden', padding: 0 }}>
                    <Portrait seed={`${item.cameraId}-${item.id}`} name={item.person?.name} />
                  </span>
                  <span className="notif-body">
                    <strong>{item.person?.name}</strong>
                    <p>{item.camera?.id} · {item.camera?.area}</p>
                    <span className="notif-time">{item.id} · {timeAgo(item.timestamp)}</span>
                  </span>
                  <span className="xs strong mono">{item.similarity}%</span>
                </button>
              ))}
            </div>
            <div className="card-foot">
              <span className="row gap-1 xs"><Clock size={12} aria-hidden="true" /> Candidates expire for review after 72h</span>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <Info size={15} aria-hidden="true" /> Model context
            </h3>
            <dl className="deflist mt-3">
              <dt>Model</dt><dd>{active.model} {active.modelVersion}</dd>
              <dt>Threshold</dt><dd>68% (administrator-set)</dd>
              <dt>Embedding</dt><dd>512-d · cosine similarity</dd>
              <dt>Quality gate</dt><dd>≥ 96 px face width</dd>
            </dl>
            <p className="xs muted mt-3">
              If this candidate looks like a systematic false positive, flag it in the note so model
              performance can be reviewed.
            </p>
          </div>

          {isVerified ? (
            <div className="callout">
              <CheckCircle2 aria-hidden="true" />
              <p className="xs">This candidate has already been verified. Reviewing again will create an audit entry.</p>
            </div>
          ) : (
            <div className="callout callout-neutral">
              <Info aria-hidden="true" />
              <p className="xs">
                Confirming a match notifies the family with authorised location detail and can trigger a
                rescue dispatch. Rejections are never shown to the family.
              </p>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
