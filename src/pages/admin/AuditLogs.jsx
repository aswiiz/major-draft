import { useMemo, useState } from 'react'
import { Download, Lock, ScrollText, Search, ShieldCheck } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import DataTable from '../../components/shared/DataTable'
import Button from '../../components/ui/Button'
import SearchBar from '../../components/shared/SearchBar'
import Modal from '../../components/ui/Modal'
import StatusBadge from '../../components/ui/StatusBadge'
import { EmptyState, SearchEmpty } from '../../components/ui/Feedback'
import { useAsyncData, useDebounced } from '../../hooks'
import { listAuditLogs } from '../../services/adminService'
import { downloadFile, formatDateTime, includesQuery, toCsv } from '../../lib/utils'
import { useToast } from '../../lib/toast'

const SEVERITY_TONE = { high: 'critical', medium: 'warning', low: 'neutral' }

export default function AuditLogs() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listAuditLogs(), [])
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 200)
  const [severity, setSeverity] = useState('')
  const [role, setRole] = useState('')
  const [selected, setSelected] = useState(null)

  const rows = useMemo(
    () =>
      (data || [])
        .filter((entry) => includesQuery(entry, ['id', 'actor', 'action', 'target', 'ip'], debounced))
        .filter((entry) => (severity ? entry.severity === severity : true))
        .filter((entry) => (role ? entry.role === role : true)),
    [data, debounced, severity, role],
  )

  const exportLogs = () => {
    downloadFile(
      'sentinel-trace-audit-logs.csv',
      toCsv(rows, [
        { key: 'id', label: 'Entry' },
        { key: 'at', label: 'Timestamp' },
        { key: 'actor', label: 'Actor' },
        { key: 'role', label: 'Role' },
        { key: 'action', label: 'Action' },
        { key: 'target', label: 'Target' },
        { key: 'ip', label: 'IP' },
        { key: 'severity', label: 'Severity' },
      ]),
      'text/csv;charset=utf-8',
    )
    toast.success('Audit log exported', `${rows.length} entries downloaded.`)
  }

  const columns = [
    {
      key: 'at',
      label: 'Timestamp',
      sortable: true,
      render: (row) => <span className="xs">{formatDateTime(row.at)}</span>,
    },
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (row) => <span className="mono xs strong">{row.action}</span>,
    },
    {
      key: 'target',
      label: 'Target',
      render: (row) => <span className="small">{row.target}</span>,
    },
    {
      key: 'actor',
      label: 'Actor',
      sortable: true,
      render: (row) => (
        <div>
          <span className="small">{row.actor}</span>
          <p className="xs muted">{row.role}</p>
        </div>
      ),
    },
    { key: 'ip', label: 'Source', render: (row) => <span className="mono xs">{row.ip}</span> },
    {
      key: 'severity',
      label: 'Severity',
      sortable: true,
      render: (row) => <span className={`badge badge-${SEVERITY_TONE[row.severity] || 'neutral'}`}>{row.severity}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => <Button size="sm" variant="ghost" onClick={() => setSelected(row)}>Details</Button>,
    },
  ]

  return (
    <>
      <PageHeader
        title="Audit logs"
        description="Append-only record of sensitive actions across the platform."
        actions={<Button variant="default" icon={Download} onClick={exportLogs}>Export CSV</Button>}
      />

      <div className="callout callout-neutral mb-5">
        <Lock aria-hidden="true" />
        <p>
          <strong>Immutable trail.</strong> Entries record the actor, role, action, target, source address
          and time. Logs cannot be edited or deleted from the interface. Retention is controlled by system
          settings.
        </p>
      </div>

      <div className="grid-4 mb-5">
        <div className="statcard">
          <span className="statcard-label">Entries shown</span>
          <span className="statcard-value">{rows.length}</span>
          <span className="statcard-foot">Filtered view</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">High severity</span>
          <span className="statcard-value">{(data || []).filter((entry) => entry.severity === 'high').length}</span>
          <span className="statcard-foot">Sensitive changes</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Administrator actions</span>
          <span className="statcard-value">{(data || []).filter((entry) => entry.role === 'Administrator').length}</span>
          <span className="statcard-foot">Configuration changes</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Officer actions</span>
          <span className="statcard-value">{(data || []).filter((entry) => entry.role === 'Officer').length}</span>
          <span className="statcard-foot">Verifications & updates</span>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search actor, action, target or IP…" label="Search audit logs" id="audit-search" />
          <div className="row gap-2" style={{ marginLeft: 'auto' }}>
            <select className="select" style={{ width: 'auto' }} value={severity} onChange={(event) => setSeverity(event.target.value)} aria-label="Filter severity">
              <option value="">All severities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select className="select" style={{ width: 'auto' }} value={role} onChange={(event) => setRole(event.target.value)} aria-label="Filter role">
              <option value="">All roles</option>
              <option value="Administrator">Administrator</option>
              <option value="Officer">Officer</option>
              <option value="Family">Family</option>
              <option value="System">System</option>
            </select>
            <Button size="sm" variant="ghost" icon={Search} onClick={() => { setQuery(''); setSeverity(''); setRole('') }}>Reset</Button>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          onRetry={reload}
          caption="Audit log entries"
          dense
          emptyState={
            debounced || severity || role ? (
              <SearchEmpty query={debounced || 'filters'} onClear={() => { setQuery(''); setSeverity(''); setRole('') }} />
            ) : (
              <EmptyState icon={ScrollText} title="No audit entries" message="Sensitive actions will be recorded here." />
            )
          }
        />
        <div className="card-foot">
          <span>Showing {rows.length} of {(data || []).length} entries in this session</span>
          <span className="xs row gap-1"><ShieldCheck size={12} aria-hidden="true" /> Tamper-evident in production</span>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Audit entry"
        description={selected?.id}
        footer={<Button variant="default" onClick={() => setSelected(null)}>Close</Button>}
      >
        {selected && (
          <div className="col gap-4">
            <dl className="deflist">
              <dt>Timestamp</dt><dd>{formatDateTime(selected.at)}</dd>
              <dt>Action</dt><dd className="mono">{selected.action}</dd>
              <dt>Target</dt><dd>{selected.target}</dd>
              <dt>Actor</dt><dd>{selected.actor}</dd>
              <dt>Role</dt><dd>{selected.role}</dd>
              <dt>Source IP</dt><dd className="mono">{selected.ip}</dd>
              <dt>Severity</dt><dd><StatusBadge status={selected.severity === 'high' ? 'active' : selected.severity === 'medium' ? 'pending' : 'closed'} label={selected.severity} /></dd>
            </dl>
            <div className="callout callout-neutral">
              <Lock aria-hidden="true" />
              <p className="xs">
                Audit entries are write-once. If a change needs to be reversed, a new entry is created
                documenting the reversal.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
