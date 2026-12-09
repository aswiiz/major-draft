import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, pages, total, pageSize, onChange, noun = 'records' }) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const windowStart = Math.max(1, Math.min(page - 1, pages - 2))
  const windowPages = Array.from({ length: Math.min(3, pages) }, (_, index) => windowStart + index).filter(
    (value) => value <= pages,
  )

  return (
    <div className="pagination">
      <span className="small">
        Showing <strong>{from}–{to}</strong> of <strong>{total}</strong> {noun}
      </span>
      <div className="pagination-controls">
        <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft size={14} aria-hidden="true" />
        </button>
        {windowPages.map((value) => (
          <button
            key={value}
            type="button"
            aria-current={value === page ? 'page' : undefined}
            onClick={() => onChange(value)}
          >
            {value}
          </button>
        ))}
        <button type="button" onClick={() => onChange(page + 1)} disabled={page >= pages} aria-label="Next page">
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
