import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Download, History, Search } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import DataTable from '../../components/shared/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import SearchBar from '../../components/shared/SearchBar'
import { EmptyState, SearchEmpty } from '../../components/ui/Feedback'
import { useAsyncData, useDebounced } from '../../hooks'
import { listCases } from '../../services/caseService'
import { formatDateTime, includesQuery, downloadFile, toCsv } from '../../lib/utils'
import { AUDIT_LOGS } from '../../data/mockData'

export default function InvestigationHistory() {
  const { data, loading, error, reload } = useAsyncData(() => listCases(), [])
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 200)

  const closed = useMemo(
    () =>
      (data || [])
        .filter((item) => item.status === 'resolved')
        .filter((item) => includesQuery({ ...item, name: item.person?.name }, ['id', 'name', 'complaintNo'], debounced))
        .sort((a, b) => new Date(b.resolvedAt || b.reportedAt) - new Date(a.resolvedAt || a.reportedAt)),
    [data, debounced],
  )

  const timeline = useMemo(() => {
    const events = (data || []).flatMap((item) =>
      (item.timeline || []).map((event) => ({
        ...event,
        id: `${item.id}-${event.at}`,
        caseId: item.id,
        personName: item.person?.name,
      })),
    )
    return events
      .filter((event) => includesQuery({ ...event, caseId: event.caseId }, ['caseId', 'title', 'detail', 'personName'], debounced))
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 12)
  }, [data, debounced])

  const columns = [
    {
      key: 'id',
      label: 'Case',
      sortable: true,
      render: (row) => (
        <div>
          <Link to={`/police/cases/${row.id}`} className="strong" style={{ color: 'var(--text)' }}>{row.person?.name}</Link>
          <p className="xs muted mono">{row.id}</p>
        </div>
      ),
    },
    { key: 'lastSeenArea', label: 'Area', sortable: true, render: (row) => <span className="small">{row.lastSeenArea}</span> },
    { key: 'status', label: 'Outcome', render: () => <StatusBadge status="resolved" /> },
    {
      key: 'resolvedAt',
      label: 'Closed',
      sortable: true,
      render: (row) => <span className="small">{formatDateTime(row.resolvedAt || row.reportedAt)}</span>,
    },
    {
      key: 'officerId',
      label: 'Officer',
      render: (row) => <span className="small">{row.officer?.rank} {row.officer?.name}</span>,
    },
    {
      key: 'resolution',
      label: 'Resolution',
      render: (row) => <span className="small muted">{row.resolution || '—'}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => <Button size="sm" variant="ghost" to={`/police/cases/${row.id}`}>Open</Button>,
    },
  ]

  const exportHistory = () => {
    const rows = (data || []).flatMap((item) =>
      (item.timeline || []).map((event) => ({
        caseId: item.id,
        person: item.person?.name,
        at: event.at,
        title: event.title,
        detail: event.detail,
        actor: event.actor,
      })),
    )
    downloadFile(
      'investigation-history.csv',
      toCsv(rows, [
        { key: 'caseId', label: 'Case' },
        { key: 'person', label: 'Person' },
        { key: 'at', label: 'Timestamp' },
        { key: 'title', label: 'Event' },
        { key: 'detail', label: 'Detail' },
        { key: 'actor', label: 'Actor' },
      ]),
      'text/csv;charset=utf-8',
    )
  }

  return (
    <>
      <PageHeader
        title="Investigation history"
        description="Closed cases, resolutions and the full attributed activity trail."
        actions={<Button variant="default" icon={Download} onClick={exportHistory}>Export history</Button>}
      />

      <div className="grid-4 mb-5">
        <div className="statcard">
          <span className="statcard-label">Closed cases</span>
          <span className="statcard-value">{closed.length}</span>
          <span className="statcard-foot">In the demo dataset</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Recorded events</span>
          <span className="statcard-value">{(data || []).reduce((total, item) => total + (item.timeline?.length || 0), 0)}</span>
          <span className="statcard-foot">Across all cases</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Audit entries</span>
          <span className="statcard-value">{AUDIT_LOGS.length}</span>
          <span className="statcard-foot">Sensitive actions</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Avg. closure</span>
          <span className="statcard-value">2.4 d</span>
          <span className="statcard-foot">Report → resolution</span>
        </div>
      </div>

      <div className="card mb-5">
        <div className="card-head">
          <div>
            <h2 className="card-title"><CheckCircle2 aria-hidden="true" /> Closed cases</h2>
            <p className="card-sub">Resolved records remain available for review</p>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={closed}
          loading={loading}
          error={error}
          onRetry={reload}
          caption="Closed cases"
          emptyState={
            debounced ? (
              <SearchEmpty query={debounced} onClear={() => setQuery('')} />
            ) : (
              <EmptyState title="No closed cases" message="Resolved cases appear here with their outcome." />
            )
          }
        />
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title"><History aria-hidden="true" /> Activity trail</h2>
            <p className="card-sub">Newest events first · attributed to a person or system</p>
          </div>
          <SearchBar value={query} onChange={setQuery} placeholder="Filter events…" label="Filter activity" id="history-search" />
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {timeline.length === 0 ? (
            <EmptyState icon={Search} title="No events match" message="Try another case reference or event name." />
          ) : (
            timeline.map((event) => (
              <div className="row-item" key={event.id}>
                <span className={`notif-icon ${event.kind === 'success' ? 'success' : event.kind === 'warning' ? 'warning' : 'info'}`}>
                  <History size={13} aria-hidden="true" />
                </span>
                <div style={{ minWidth: 0 }}>
                  <span className="small">{event.title} · {event.caseId}</span>
                  <p className="xs muted">{event.detail}</p>
                  <p className="xs muted">{formatDateTime(event.at)} · {event.actor}</p>
                </div>
                <Link to={`/police/cases/${event.caseId}`} className="xs">Open</Link>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}
