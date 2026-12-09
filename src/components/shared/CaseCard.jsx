import { Eye, MapPin } from 'lucide-react'
import Button from '../ui/Button'
import StatusBadge from '../ui/StatusBadge'
import Portrait from './Portrait'
import { formatDate, timeAgo, titleCase } from '../../lib/utils'

/** Missing-person case card used in both family and police portals. */
export default function CaseCard({ item, to, actions, showProgress = true, compact = false }) {
  if (!item) return null
  const { person, id, status, priority, lastSeenArea, lastSeenLocation, reportedAt, progress, detections } = item
  return (
    <article className="person-card">
      <div className="person-photo" style={compact ? { aspectRatio: '16 / 9' } : undefined}>
        <Portrait seed={person?.id || id} name={person?.name} />
        <div className="status-float">
          <StatusBadge status={status} />
        </div>
        <span className="case-id-float">{id}</span>
      </div>
      <div className="person-body">
        <div className="between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h3>{person?.name || 'Unnamed record'}</h3>
            <p className="xs muted">
              {person?.age} yrs · {person?.gender} · {person?.height}
            </p>
          </div>
          {priority && (
            <span className={`badge ${priority === 'critical' ? 'badge-critical' : priority === 'high' ? 'badge-warning' : 'badge-neutral'}`}>
              {titleCase(priority)}
            </span>
          )}
        </div>

        <div className="row gap-2 small muted" style={{ alignItems: 'flex-start' }}>
          <MapPin size={14} aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
          <span className="truncate">{lastSeenLocation || lastSeenArea}</span>
        </div>
        <p className="xs muted">
          Reported {formatDate(reportedAt)} · {timeAgo(reportedAt)}
        </p>

        {showProgress && (
          <div style={{ marginTop: 4 }}>
            <div className="between xs muted" style={{ marginBottom: 4 }}>
              <span>Investigation progress</span>
              <span>{progress}%</span>
            </div>
            <div className="progress progress-sm">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="row gap-2 xs muted">
          <span>{detections ?? 0} AI candidate{detections === 1 ? '' : 's'}</span>
          <span aria-hidden="true">·</span>
          <span>{item.station?.name?.replace(' Police Station', '') || lastSeenArea}</span>
        </div>

        <div className="person-actions">
          {actions || (
            <Button size="sm" variant="default" icon={Eye} to={to}>
              View case
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
