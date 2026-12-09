import { MapPin } from 'lucide-react'
import Button from '../ui/Button'
import StatusBadge from '../ui/StatusBadge'
import Portrait from './Portrait'
import ConfidenceIndicator from './ConfidenceIndicator'
import { formatDateTime, timeAgo } from '../../lib/utils'

/**
 * AI candidate match card. Reference and candidate are shown side by side
 * with model metadata, so reviewers can judge evidence rather than trust the
 * score. Every card stays "awaiting verification" until a human decides.
 */
export default function DetectionCard({ detection, footer, onOpen, compact = false }) {
  if (!detection) return null
  const { person, camera, caseRef, similarity, status, timestamp, model, modelVersion, quality } = detection
  return (
    <article className="detection-card">
      <div className="detection-compare">
        <div>
          <Portrait seed={person?.id || detection.personId} name={person?.name} />
          <span className="tag">Reference</span>
        </div>
        <div>
          <Portrait seed={`${camera?.id}-${detection.id}`} name={person?.name} />
          <span className="tag">Candidate · {quality}</span>
        </div>
      </div>
      <div className="detection-body">
        <div className="detection-head">
          <div>
            <h3>{person?.name || detection.caseId}</h3>
            <p className="xs muted">
              {caseRef?.id} · {detection.id}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>

        <ConfidenceIndicator value={similarity} />

        <dl className="detection-grid">
          <div>
            <dt>Camera</dt>
            <dd>{camera?.id}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{camera?.area}</dd>
          </div>
          <div>
            <dt>Detected</dt>
            <dd>{formatDateTime(timestamp)}</dd>
          </div>
          <div>
            <dt>Model</dt>
            <dd>{model} {modelVersion}</dd>
          </div>
          {!compact && (
            <>
              <div>
                <dt>Face quality</dt>
                <dd>{quality}</dd>
              </div>
              <div>
                <dt>Age of event</dt>
                <dd>{timeAgo(timestamp)}</dd>
              </div>
            </>
          )}
        </dl>

        {footer ? (
          <div className="row gap-2">{footer}</div>
        ) : (
          <Button size="sm" variant="default" icon={MapPin} onClick={onOpen} to={onOpen ? undefined : undefined}>
            Review candidate
          </Button>
        )}
      </div>
    </article>
  )
}
