import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FilePlus2, Filter, FileText } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import CaseCard from '../../components/shared/CaseCard'
import SearchBar from '../../components/shared/SearchBar'
import FilterPanel from '../../components/shared/FilterPanel'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import { CardSkeleton, EmptyState, ErrorState, SearchEmpty } from '../../components/ui/Feedback'
import { Drawer } from '../../components/ui/Modal'
import { useAsyncData, useDebounced } from '../../hooks'
import { listCases } from '../../services/caseService'
import { includesQuery, paginate, totalPages } from '../../lib/utils'

const REPORTER_ID = 'USR-1042'
const PAGE_SIZE = 6

const STATUS_FILTERS = [
  { value: 'active', label: 'Active search' },
  { value: 'investigating', label: 'Investigating' },
  { value: 'possible_match', label: 'Possible match' },
  { value: 'resolved', label: 'Resolved' },
]

export default function MyReports() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const debouncedQuery = useDebounced(query, 200)
  const [filters, setFilters] = useState({ status: '', area: '', sort: 'newest' })
  const [page, setPage] = useState(1)
  const [filterOpen, setFilterOpen] = useState(false)

  const { data, loading, error, reload } = useAsyncData(() => listCases({ reporterId: REPORTER_ID }), [])

  const rows = useMemo(() => {
    let list = data || []
    list = list.filter((item) =>
      includesQuery({ ...item, name: item.person?.name }, ['id', 'name', 'lastSeenLocation', 'lastSeenArea'], debouncedQuery),
    )
    if (filters.status) list = list.filter((item) => item.status === filters.status)
    if (filters.area) list = list.filter((item) => item.lastSeenArea === filters.area)
    const sorters = {
      newest: (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt),
      oldest: (a, b) => new Date(a.reportedAt) - new Date(b.reportedAt),
      name: (a, b) => (a.person?.name || '').localeCompare(b.person?.name || ''),
    }
    return [...list].sort(sorters[filters.sort] || sorters.newest)
  }, [data, debouncedQuery, filters])

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, filters])

  const pages = totalPages(rows.length, PAGE_SIZE)
  const visible = paginate(rows, page, PAGE_SIZE)
  const areas = [...new Set((data || []).map((item) => item.lastSeenArea))]

  const resetFilters = () => {
    setFilters({ status: '', area: '', sort: 'newest' })
    setQuery('')
    setFilterOpen(false)
  }

  const activeFilterCount = [filters.status, filters.area].filter(Boolean).length

  return (
    <>
      <PageHeader
        title="My reports"
        description="Every missing person report you have filed, with current status and investigation progress."
        actions={<Button to="/family/reports/new" variant="primary" icon={FilePlus2}>New report</Button>}
      />

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search by name, case ID or location…"
            label="Search my reports"
            id="reports-search"
          />
          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={filters.sort}
            onChange={(event) => setFilters({ ...filters, sort: event.target.value })}
            aria-label="Sort reports"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name (A–Z)</option>
          </select>
          <Button
            size="sm"
            variant={activeFilterCount ? 'primary' : 'default'}
            icon={Filter}
            onClick={() => setFilterOpen(true)}
            className="mobile-only"
          >
            Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
          </Button>
          <div className="grow" />
          <span className="xs muted">{rows.length} report{rows.length === 1 ? '' : 's'}</span>
          <Button size="sm" variant="ghost" onClick={resetFilters}>Reset</Button>
        </div>

        <div className="card-body">
          {loading ? (
            <CardSkeleton count={3} />
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : rows.length === 0 ? (
            query || activeFilterCount ? (
              <SearchEmpty query={query || 'filters'} onClear={resetFilters} />
            ) : (
              <div className="empty-state-card">
                <EmptyState
                  icon={FileText}
                  title="No reports yet"
                  message="Reports you file will appear here with their case ID, photograph and investigation status."
                  action={<Button to="/family/reports/new" size="sm" variant="primary" icon={FilePlus2}>File your first report</Button>}
                />
              </div>
            )
          ) : (
            <div className="grid-auto-lg">
              {visible.map((item) => (
                <CaseCard key={item.id} item={item} to={`/family/reports/${item.id}`} />
              ))}
            </div>
          )}
        </div>

        {!loading && !error && rows.length > 0 && (
          <Pagination page={page} pages={pages} total={rows.length} pageSize={PAGE_SIZE} onChange={setPage} noun="reports" />
        )}
      </div>

      <div className="row gap-3 mt-4 row-wrap">
        <span className="xs muted">Filters:</span>
        {STATUS_FILTERS.map((status) => (
          <button
            key={status.value}
            type="button"
            className={`chip ${filters.status === status.value ? 'active' : ''}`}
            aria-pressed={filters.status === status.value}
            onClick={() => setFilters({ ...filters, status: filters.status === status.value ? '' : status.value })}
          >
            {status.label}
          </button>
        ))}
      </div>

      <Drawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter reports"
        description="Narrow by status and last-seen area"
        footer={
          <div className="row gap-2">
            <Button variant="ghost" onClick={resetFilters} className="grow">Reset all</Button>
            <Button variant="primary" onClick={() => setFilterOpen(false)} className="grow">Apply filters</Button>
          </div>
        }
      >
        <div style={{ padding: 20 }}>
          <FilterPanel
            fields={[
              { key: 'status', label: 'Case status', type: 'select', options: STATUS_FILTERS, placeholder: 'All statuses' },
              { key: 'area', label: 'Last-seen area', type: 'select', options: areas, placeholder: 'All areas' },
            ]}
            values={filters}
            onChange={setFilters}
          />
        </div>
      </Drawer>
    </>
  )
}
