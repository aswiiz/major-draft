import { cx, formatDateTime } from '../../lib/utils'

const KIND_MARKER = {
  success: 'success',
  warning: 'warning',
  critical: 'critical',
  info: 'info',
  neutral: '',
}

/** Vertical case/audit timeline. */
export default function Timeline({ items = [], compact = false }) {
  if (!items.length) {
    return <p className="small muted">No activity recorded yet.</p>
  }
  return (
    <ol className="timeline">
      {items.map((item, index) => (
        <li className="timeline-item" key={item.id || `${item.at}-${index}`}>
          <span className={cx('timeline-marker', KIND_MARKER[item.kind] || '')} aria-hidden="true">
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor' }} />
          </span>
          <div className="timeline-body">
            <h4>{item.title}</h4>
            {item.detail && <p>{item.detail}</p>}
            <div className="timeline-time">
              {formatDateTime(item.at)}
              {item.actor && <span> · {item.actor}</span>}
            </div>
            {!compact && item.meta && <p className="xs muted" style={{ marginTop: 2 }}>{item.meta}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
