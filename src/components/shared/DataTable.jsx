import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { ErrorState, TableSkeleton } from '../ui/Feedback'
import { cx } from '../../lib/utils'

/**
 * Generic data table.
 * columns: [{ key, label, sortable, render(row), align, width, srLabel }]
 */
export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  loading = false,
  error,
  onRetry,
  sort,
  onSort,
  emptyState,
  caption,
  dense = false,
  className,
}) {
  if (error) {
    return <ErrorState message={error.message} onRetry={onRetry} />
  }
  if (loading) {
    return <TableSkeleton columns={columns.length} />
  }
  if (!rows?.length) {
    return emptyState || null
  }

  return (
    <div className={cx('table-wrap', className)}>
      <table className="data">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key
              return (
                <th
                  key={column.key}
                  scope="col"
                  style={{ width: column.width, textAlign: column.align || 'left' }}
                  aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {column.sortable && onSort ? (
                    <button type="button" onClick={() => onSort(column.key)}>
                      {column.label}
                      {active ? (
                        sort.direction === 'asc' ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />
                      ) : (
                        <ChevronsUpDown size={12} aria-hidden="true" style={{ opacity: 0.45 }} />
                      )}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  style={{
                    textAlign: column.align || 'left',
                    padding: dense ? '8px 12px' : undefined,
                  }}
                >
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
