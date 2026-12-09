import { AlertTriangle, FolderSearch, RefreshCw, Search } from 'lucide-react'
import { cx } from '../../lib/utils'
import Button from './Button'

export function Skeleton({ width = '100%', height = 14, radius, style }) {
  return <div className="skeleton" style={{ width, height, borderRadius: radius, ...style }} aria-hidden="true" />
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div style={{ padding: 16 }} aria-busy="true" aria-label="Loading records">
      <div style={{ display: 'grid', gap: 12 }}>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 16 }}>
            {Array.from({ length: columns }).map((__, colIndex) => (
              <Skeleton key={colIndex} height={14} width={colIndex === 0 ? '80%' : '60%'} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid-auto-lg">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card" style={{ padding: 16 }}>
          <Skeleton height={160} radius={8} />
          <div className="col gap-2" style={{ marginTop: 12 }}>
            <Skeleton height={16} width="55%" />
            <Skeleton height={12} width="80%" />
            <Skeleton height={12} width="40%" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon: Icon = FolderSearch, title = 'Nothing here yet', message, action, className }) {
  return (
    <div className={cx('empty', className)}>
      <span className="empty-icon"><Icon size={22} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  )
}

export function SearchEmpty({ query, onClear }) {
  return (
    <EmptyState
      icon={Search}
      title="No matches found"
      message={`Nothing matches “${query}”. Try a different name, case ID or filter combination.`}
      action={<Button size="sm" onClick={onClear}>Clear filters</Button>}
    />
  )
}

export function ErrorState({ title = 'Could not load this data', message, onRetry, className }) {
  return (
    <div className={cx('errstate', className)} role="alert">
      <span className="errstate-icon"><AlertTriangle size={22} aria-hidden="true" /></span>
      <h3>{title}</h3>
      <p>{message || 'The request did not complete. Check your connection and try again.'}</p>
      {onRetry && (
        <Button size="sm" icon={RefreshCw} onClick={onRetry}>Try again</Button>
      )}
    </div>
  )
}
