import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, Filter, ShieldCheck, UserPlus } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import SearchBar from '../../components/shared/SearchBar'
import FilterPanel from '../../components/shared/FilterPanel'
import DataTable from '../../components/shared/DataTable'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import Modal from '../../components/ui/Modal'
import { Drawer } from '../../components/ui/Modal'
import { EmptyState, SearchEmpty } from '../../components/ui/Feedback'
import { Field, Select, Textarea } from '../../components/ui/Form'
import { useAsyncData, useDebounced } from '../../hooks'
import { assignCase, listCases, listOfficers } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { formatDate, includesQuery, paginate, sortRows, totalPages, titleCase } from '../../lib/utils'

const PAGE_SIZE = 8

export default function PoliceCases() {
  const [searchParams] = useSearchParams()
  const toast = useToast()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const debounced = useDebounced(query, 200)
  const [filters, setFilters] = useState({ status: '', priority: '', station: '', officer: '' })
  const [sort, setSort] = useState({ key: 'reportedAt', direction: 'desc' })
  const [page, setPage] = useState(1)
  const [filterOpen, setFilterOpen] = useState(false)
  const [assignTarget, setAssignTarget] = useState(null)
  const [assignee, setAssignee] = useState('')
  const [assignmentNote, setAssignmentNote] = useState('')
  const [saving, setSaving] = useState(false)

  const { data, loading, error, reload } = useAsyncData(() => listCases(), [])
  const { data: officers } = useAsyncData(() => listOfficers(), [])

  const rows = useMemo(() => {
    let list = data || []
    list = list.filter((item) =>
      includesQuery(
        { ...item, name: item.person?.name, stationName: item.station?.name, officerName: item.officer?.name },
        ['id', 'name', 'stationName', 'officerName', 'lastSeenArea', 'lastSeenLocation'],
        debounced,
      ),
    )
    if (filters.status) list = list.filter((item) => item.status === filters.status)
    if (filters.priority) list = list.filter((item) => item.priority === filters.priority)
    if (filters.station) list = list.filter((item) => item.stationId === filters.station)
    if (filters.officer) list = list.filter((item) => item.officerId === filters.officer)
    return sortRows(list, sort.key, sort.direction)
  }, [data, debounced, filters, sort])

  useEffect(() => setPage(1), [debounced, filters, sort])

  const pages = totalPages(rows.length, PAGE_SIZE)
  const visible = paginate(rows, page, PAGE_SIZE)
  const activeFilters = Object.values(filters).filter(Boolean).length

  const handleSort = (key) => {
    setSort((current) =>
      current.key === key ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' },
    )
  }

  const submitAssignment = async () => {
    if (!assignee) {
      toast.error('Select an officer before assigning')
      return
    }
    setSaving(true)
    try {
      const officer = (officers || []).find((item) => item.id === assignee)
      await assignCase({ caseId: assignTarget.id, officerId: assignee, note: assignmentNote })
      toast.success('Case reassigned', `${assignTarget.id} is now assigned to ${officer?.rank} ${officer?.name}.`)
      setAssignTarget(null)
      setAssignee('')
      setAssignmentNote('')
      reload()
    } catch (err) {
      toast.error('Assignment failed', err.message)
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    {
      key: 'id',
      label: 'Case / person',
      sortable: true,
      render: (row) => (
        <div className="row gap-2">
          <span className="avatar avatar-sm" style={{ background: 'var(--navy-600)' }}>
            {row.person?.name?.split(' ').map((part) => part[0]).slice(0, 2).join('')}
          </span>
          <div style={{ minWidth: 0 }}>
            <Link to={`/police/cases/${row.id}`} className="strong" style={{ display: 'block', color: 'var(--text)' }}>
              {row.person?.name}
            </Link>
            <span className="xs muted mono">{row.id}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'lastSeenArea',
      label: 'Last seen',
      sortable: true,
      render: (row) => (
        <div>
          <span className="small">{row.lastSeenArea}</span>
          <p className="xs muted">{formatDate(row.lastSeenAt)}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (row) => (
        <span className={`badge ${row.priority === 'critical' ? 'badge-critical' : row.priority === 'high' ? 'badge-warning' : 'badge-neutral'}`}>
          {titleCase(row.priority)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'officerId',
      label: 'Assigned officer',
      sortable: true,
      render: (row) =>
        row.officer ? (
          <div>
            <span className="small">{row.officer.rank} {row.officer.name}</span>
            <p className="xs muted">{row.officer.badge}</p>
          </div>
        ) : (
          <span className="badge badge-warning">Unassigned</span>
        ),
    },
    {
      key: 'detections',
      label: 'Candidates',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span className="mono small">
          {row.verified}/{row.detections}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <div className="table-actions">
          <Button size="sm" variant="ghost" icon={UserPlus} onClick={() => setAssignTarget(row)} aria-label={`Assign ${row.id}`}>
            Assign
          </Button>
          <Button size="sm" variant="default" icon={Eye} to={`/police/cases/${row.id}`} aria-label={`Open ${row.id}`} />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Missing person cases"
        description="Station-scoped records with assignment, investigation status and candidate counts."
        actions={
          <>
            <Button to="/police/reports" variant="default" icon={ShieldCheck}>Incoming reports</Button>
            <Button to="/police/reports" variant="primary">Triage queue</Button>
          </>
        }
      />

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search name, case ID, officer or location…"
            label="Search cases"
            id="cases-search"
          />
          <div className="row gap-2" style={{ marginLeft: 'auto' }}>
            <Button size="sm" variant={activeFilters ? 'primary' : 'default'} icon={Filter} onClick={() => setFilterOpen(true)}>
              Filters{activeFilters ? ` (${activeFilters})` : ''}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setFilters({ status: '', priority: '', station: '', officer: '' })
                setQuery('')
              }}
            >
              Reset
            </Button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, padding: '10px 16px', flexWrap: 'wrap', borderBottom: '1px solid var(--border)' }}>
          {[
            ['', 'All cases'],
            ['active', 'Active'],
            ['investigating', 'Investigating'],
            ['possible_match', 'Possible match'],
            ['resolved', 'Resolved'],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={`chip ${filters.status === value ? 'active' : ''}`}
              aria-pressed={filters.status === value}
              onClick={() => setFilters({ ...filters, status: value })}
            >
              {label}
            </button>
          ))}
        </div>

        <DataTable
          columns={columns}
          rows={visible}
          loading={loading}
          error={error}
          onRetry={reload}
          sort={sort}
          onSort={handleSort}
          caption="Missing person cases"
          emptyState={
            query || activeFilters ? (
              <SearchEmpty query={query || 'filters'} onClear={() => { setQuery(''); setFilters({ status: '', priority: '', station: '', officer: '' }) }} />
            ) : (
              <EmptyState title="No cases found" message="New family submissions appear here after triage." />
            )
          }
        />

        {!loading && !error && rows.length > 0 && (
          <Pagination page={page} pages={pages} total={rows.length} pageSize={PAGE_SIZE} onChange={setPage} noun="cases" />
        )}
      </div>

      <Drawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter cases"
        description="Combine status, priority, station and officer"
        footer={<Button variant="primary" block onClick={() => setFilterOpen(false)}>Apply filters</Button>}
      >
        <div style={{ padding: 20 }}>
          <FilterPanel
            fields={[
              {
                key: 'status',
                label: 'Status',
                type: 'select',
                options: [
                  { value: 'active', label: 'Active search' },
                  { value: 'investigating', label: 'Investigating' },
                  { value: 'possible_match', label: 'Possible match' },
                  { value: 'resolved', label: 'Resolved' },
                ],
                placeholder: 'All statuses',
              },
              {
                key: 'priority',
                label: 'Priority',
                type: 'select',
                options: [
                  { value: 'critical', label: 'Critical' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ],
                placeholder: 'All priorities',
              },
              {
                key: 'station',
                label: 'Station',
                type: 'select',
                options: (data || [])
                  .map((item) => item.station)
                  .filter(Boolean)
                  .filter((station, index, list) => list.findIndex((entry) => entry.id === station.id) === index)
                  .map((station) => ({ value: station.id, label: station.name })),
                placeholder: 'All stations',
              },
              {
                key: 'officer',
                label: 'Officer',
                type: 'select',
                options: (officers || []).map((officer) => ({ value: officer.id, label: `${officer.rank} ${officer.name}` })),
                placeholder: 'All officers',
              },
            ]}
            values={filters}
            onChange={setFilters}
            onReset={() => setFilters({ status: '', priority: '', station: '', officer: '' })}
          />
        </div>
      </Drawer>

      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign investigating officer"
        description={assignTarget ? `${assignTarget.id} · ${assignTarget.person?.name}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setAssignTarget(null)}>Cancel</Button>
            <Button variant="primary" icon={UserPlus} onClick={submitAssignment} disabled={saving}>
              {saving ? 'Assigning…' : 'Assign case'}
            </Button>
          </>
        }
      >
        <div className="col gap-4">
          <Field label="Officer" htmlFor="assign-officer" required>
            <Select id="assign-officer" value={assignee} onChange={(event) => setAssignee(event.target.value)}>
              <option value="">Select an officer</option>
              {(officers || []).map((officer) => (
                <option key={officer.id} value={officer.id}>
                  {officer.rank} {officer.name} · {officer.badge} · {officer.activeCases} active cases
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Assignment note" htmlFor="assign-note" hint="Recorded in the case history and audit log.">
            <Textarea
              id="assign-note"
              rows={3}
              value={assignmentNote}
              onChange={(event) => setAssignmentNote(event.target.value)}
              placeholder="Reason for reassignment or instructions for the officer"
            />
          </Field>
          <div className="callout callout-neutral">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">
              Assignment changes are permission-controlled and attributed to your officer account in the
              audit trail.
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
