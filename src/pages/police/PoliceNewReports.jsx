import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCheck, Inbox, ShieldCheck, UserPlus } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import DataTable from '../../components/shared/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Field, Select, Textarea } from '../../components/ui/Form'
import { EmptyState } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { assignCase, listCases, listOfficers } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { formatDateTime, timeAgo, titleCase } from '../../lib/utils'

export default function PoliceNewReports() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listCases(), [])
  const { data: officers } = useAsyncData(() => listOfficers(), [])
  const [triaged, setTriaged] = useState([])
  const [target, setTarget] = useState(null)
  const [officerId, setOfficerId] = useState('')
  const [priority, setPriority] = useState('high')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const rows = useMemo(
    () =>
      (data || [])
        .filter((item) => item.status !== 'resolved')
        .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)),
    [data],
  )
  const pending = rows.filter((item) => !triaged.includes(item.id))

  const submit = async () => {
    if (!officerId) {
      toast.error('Select an officer to assign')
      return
    }
    setSaving(true)
    try {
      const officer = (officers || []).find((item) => item.id === officerId)
      await assignCase({ caseId: target.id, officerId, note })
      setTriaged((current) => [...current, target.id])
      toast.success('Report triaged', `${target.id} assigned to ${officer?.rank} ${officer?.name} · ${priority} priority.`)
      setTarget(null)
      setOfficerId('')
      setNote('')
      reload()
    } catch (err) {
      toast.error('Triage failed', err.message)
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    {
      key: 'id',
      label: 'Report',
      sortable: true,
      render: (row) => (
        <div>
          <Link to={`/police/cases/${row.id}`} className="strong" style={{ color: 'var(--text)' }}>{row.person?.name}</Link>
          <p className="xs muted mono">{row.id} · {row.complaintNo}</p>
        </div>
      ),
    },
    {
      key: 'reportedAt',
      label: 'Submitted',
      sortable: true,
      render: (row) => (
        <div>
          <span className="small">{formatDateTime(row.reportedAt)}</span>
          <p className="xs muted">{timeAgo(row.reportedAt)}</p>
        </div>
      ),
    },
    { key: 'lastSeenArea', label: 'Area', sortable: true, render: (row) => <span className="small">{row.lastSeenArea}</span> },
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
    { key: 'status', label: 'Status', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'officerId',
      label: 'Assignment',
      render: (row) =>
        triaged.includes(row.id) ? (
          <span className="badge badge-success"><CheckCheck size={11} aria-hidden="true" /> Triaged</span>
        ) : row.officer ? (
          <span className="small">{row.officer.rank} {row.officer.name}</span>
        ) : (
          <span className="badge badge-warning">Unassigned</span>
        ),
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <div className="table-actions">
          <Button size="sm" variant="ghost" to={`/police/cases/${row.id}`}>Open</Button>
          <Button
            size="sm"
            variant="primary"
            icon={UserPlus}
            onClick={() => {
              setTarget(row)
              setOfficerId(row.officerId || '')
              setPriority(row.priority || 'high')
            }}
          >
            Triage
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="New reports"
        description="Incoming family submissions awaiting assignment and priority review."
        actions={<Button to="/police/cases" variant="default" icon={Inbox}>All cases</Button>}
      />

      <div className="grid-4 mb-5">
        <StatCard label="Awaiting triage" value={pending.length} icon={Inbox} tone="warning" foot="Unassigned or new" />
        <StatCard label="Triaged this session" value={triaged.length} icon={CheckCheck} tone="success" foot="Assignment recorded" />
        <StatCard label="High priority" value={rows.filter((item) => ['high', 'critical'].includes(item.priority)).length} icon={ShieldCheck} tone="critical" foot="Needs senior review" />
        <StatCard label="Officers available" value={(officers || []).filter((officer) => officer.status === 'on_duty').length} icon={UserPlus} tone="info" foot="On duty now" />
      </div>

      <div className="callout callout-neutral mb-5">
        <ShieldCheck aria-hidden="true" />
        <p>
          <strong>Triage checklist.</strong> Verify the complainant’s identity, confirm the last-seen
          area maps to your station, check for an existing case on the same person, then assign an officer
          and set priority. Assignment decisions are audited.
        </p>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Submission queue</h2>
            <p className="card-sub">Newest first · demo data</p>
          </div>
          <span className="badge badge-info">{pending.length} pending</span>
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          onRetry={reload}
          caption="New family submissions"
          emptyState={<EmptyState icon={Inbox} title="No new reports" message="New submissions from families will appear here for triage." />}
        />
      </div>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Triage report"
        description={target ? `${target.id} · ${target.person?.name} · reported ${formatDateTime(target.reportedAt)}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setTarget(null)}>Cancel</Button>
            <Button variant="primary" icon={UserPlus} onClick={submit} disabled={saving}>
              {saving ? 'Assigning…' : 'Assign and triage'}
            </Button>
          </>
        }
      >
        <div className="col gap-4">
          <dl className="deflist">
            <dt>Last seen</dt><dd>{target?.lastSeenLocation}</dd>
            <dt>Area</dt><dd>{target?.lastSeenArea}</dd>
            <dt>Reporter</dt><dd>{target?.reporterName} ({target?.reporterRelation})</dd>
            <dt>FIR</dt><dd className="mono">{target?.complaintNo}</dd>
          </dl>
          <Field label="Assign officer" htmlFor="triage-officer" required>
            <Select id="triage-officer" value={officerId} onChange={(event) => setOfficerId(event.target.value)}>
              <option value="">Select an officer</option>
              {(officers || []).map((officer) => (
                <option key={officer.id} value={officer.id}>
                  {officer.rank} {officer.name} · {officer.stationId} · {officer.activeCases} active
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="triage-priority" required>
            <Select id="triage-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="critical">Critical — immediate risk</option>
              <option value="high">High — child or vulnerable adult</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </Field>
          <Field label="Triage note" htmlFor="triage-note" hint="Optional but recommended; visible in the case history.">
            <Textarea id="triage-note" rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Why this priority, and what the officer should check first" />
          </Field>
        </div>
      </Modal>
    </>
  )
}
