import { Bell, CheckCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import { EmptyState } from '../ui/Feedback'
import { cx, timeAgo } from '../../lib/utils'

const ICONS = {
  info: Bell,
  success: CheckCheck,
  warning: Bell,
  critical: Bell,
  neutral: Bell,
}

/**
 * Notification list. Clicking a notification marks it read and navigates to
 * the linked page (relative to the portal root passed in `basePath`).
 */
export default function NotificationPanel({ items = [], onMarkAllRead, onSelect, basePath = '', compact = false, emptyMessage }) {
  const navigate = useNavigate()

  if (!items.length) {
    return (
      <EmptyState
        icon={Bell}
        title="You're all caught up"
        message={emptyMessage || 'New case updates and detection alerts will appear here.'}
      />
    )
  }

  const handleClick = (item) => {
    onSelect?.(item)
    if (item.href) navigate(`${basePath}/${item.href}`.replace(/\/+/g, '/'))
  }

  return (
    <div className="col gap-0">
      <div className="between" style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>
        <span className="xs muted">
          {items.filter((item) => !item.read).length} unread of {items.length}
        </span>
        {onMarkAllRead && (
          <Button size="sm" variant="ghost" icon={CheckCheck} onClick={onMarkAllRead}>
            Mark all read
          </Button>
        )}
      </div>
      <div className="notif-list">
        {items.map((item) => {
          const Icon = ICONS[item.kind] || Bell
          return (
            <button
              key={item.id}
              type="button"
              className={cx('notif', !item.read && 'unread')}
              onClick={() => handleClick(item)}
            >
              <span className={cx('notif-icon', item.kind)}>
                <Icon aria-hidden="true" />
              </span>
              <span className="notif-body">
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <span className="notif-time">{timeAgo(item.at)}</span>
              </span>
              {!item.read && <span className="unread-pip" aria-label="Unread" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
