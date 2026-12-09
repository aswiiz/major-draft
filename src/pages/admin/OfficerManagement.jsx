import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, ShieldCheck, UserCog } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import DataTable from '../../components/shared/DataTable'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import StatusBadge from '../../components/ui/StatusBadge'
import SearchBar from '../../components/shared/SearchBar'
import { Field, Input, Select } from '../../components/ui/Form'
import { EmptyState, SearchEmpty } from '../../components/ui/Feedback'
import { useAsyncData, useDebounced } from '../../hooks'
import { listOfficerDirectory } from '../../services/adminService'
import { listStations } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { includesQuery, isEmail, isPhone } from '../../lib/utils'

const BLANK = { name: '', rank: 'Sub-Inspector', badge: '', stationId: '', phone: '', email: '' }

export default function OfficerManagement() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listOfficerDirectory(), [])
  const { data: stations } = useAsyncData(() => listStations(), [])
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 200)
  const [status, setStatus] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [target, setTarget] = useState(null)

  useEffect(() => {
    if (data) setRows(data)
  }, [data])

  const filtered = useMemo(
    () =>
      rows
        .filter((officer) => includesQuery(officer, ['name', 'badge', 'email', 'phone', 'id'], debounced))
        .filter((officer) => (status ? officer.status === status : true)),
    [rows, debounced, status],
  )

  const stationName = (id) => (stations || []).find((station) => station.id === id)?.name || id

  const addOfficer = async () => {
    const next = {}
    if (form.name.trim().length < 3) next.name = 'Enter the officer’s full name.'
    if (!form.badge.trim()) next.badge = 'Badge number is required.'
    if (!form.stationId) next.stationId = 'Select a station.'
    if (!isPhone(form.phone)) next.phone = 'Enter a valid phone number.'
    if (!isEmail(form.email)) next.email = 'Enter a valid official email.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setRows((current) => [
      {
        id: `OFC-${Math.floor(2100 + Math.random() * 80)}`,
        name: form.name,
        rank: form.rank,
        badge: form.badge,
        stationId: form.stationId,
        phone: form.phone,
        email: form.email,
        status: 'on_duty',
        activeCases: 0,
        resolved: 0,
      },
      ...current,
    ])
    setSaving(false)
    setAddOpen(false)
    setForm(BLANK)
    toast.success('Officer account created', 'Credentials are issued by the station administrator.')
  }

  const columns = [
    {
      key: 'name',
      label: 'Officer',
      sortable: true,
      render: (row) => (
        <div>
          <span className="strong" style={{ display: 'block', color: 'var(--text)' }}>{row.rank} {row.name}</span>
          <span className="xs muted mono">{row.badge} · {row.id}</span>
        </div>
      ),
    },
    { key: 'stationId', label: 'Station', render: (row) => <span className="small">{stationName(row.stationId)}</span> },
    { key: 'phone', label: 'Contact', render: (row) => <div><span className="small">{row.phone}</span><p className="xs muted">{row.email}</p></div> },
    { key: 'activeCases', label: 'Active', sortable: true, align: 'center', render: (row) => <span className="mono small">{row.activeCases}</span> },
    { key: 'resolved', label: 'Resolved', sortable: true, align: 'center', render: (row) => <span className="mono small">{row.resolved}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Button size="sm" variant="ghost" icon={UserCog} onClick={() => setTarget(row)}>Manage</Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Police officer management"
        description="Officer accounts, badges, station assignment and duty status."
        actions={<Button variant="primary" icon={Plus} onClick={() => { setForm(BLANK); setErrors({}); setAddOpen(true) }}>Add officer</Button>}
      />

      <div className="grid-4 mb-5">
        <StatCard label="Total officers" value={rows.length} icon={ShieldCheck} tone="info" foot="All stations" />
        <StatCard label="On duty" value={rows.filter((officer) => officer.status === 'on_duty').length} icon={ShieldCheck} tone="success" foot="Available now" />
        <StatCard label="On leave" value={rows.filter((officer) => officer.status === 'leave').length} icon={ShieldCheck} tone="warning" foot="Temporarily unavailable" />
        <StatCard label="Assigned cases" value={rows.reduce((total, officer) => total + officer.activeCases, 0)} icon={UserCog} tone="neutral" foot="Active workload" />
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by name, badge or station…" label="Search officers" id="officer-search" />
          <select className="select" style={{ width: 'auto' }} value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter duty status">
            <option value="">All duty statuses</option>
            <option value="on_duty">On duty</option>
            <option value="off_duty">Off duty</option>
            <option value="leave">On leave</option>
          </select>
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          loading={loading}
          error={error}
          onRetry={reload}
          caption="Police officers"
          emptyState={
            debounced || status ? (
              <SearchEmpty query={debounced || 'status'} onClear={() => { setQuery(''); setStatus('') }} />
            ) : (
              <EmptyState icon={Search} title="No officer accounts" message="Add an officer to grant command-centre access." />
            )
          }
        />
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add police officer"
        description="Creates a command-centre account bound to a badge number and station."
        footer={
          <>
            <Button variant="default" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={Plus} onClick={addOfficer} disabled={saving}>
              {saving ? 'Creating…' : 'Create account'}
            </Button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Full name" htmlFor="of-name" required error={errors.name} className="span-2">
            <Input id="of-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} error={errors.name} />
          </Field>
          <Field label="Rank" htmlFor="of-rank" required>
            <Select id="of-rank" value={form.rank} onChange={(event) => setForm({ ...form, rank: event.target.value })}>
              <option>Inspector</option>
              <option>Sub-Inspector</option>
              <option>Assistant Sub-Inspector</option>
              <option>Head Constable</option>
            </Select>
          </Field>
          <Field label="Badge number" htmlFor="of-badge" required error={errors.badge}>
            <Input id="of-badge" value={form.badge} onChange={(event) => setForm({ ...form, badge: event.target.value })} error={errors.badge} placeholder="KP-0000" />
          </Field>
          <Field label="Station" htmlFor="of-station" required error={errors.stationId} className="span-2">
            <Select id="of-station" value={form.stationId} onChange={(event) => setForm({ ...form, stationId: event.target.value })} error={errors.stationId}>
              <option value="">Select station</option>
              {(stations || []).map((station) => (
                <option key={station.id} value={station.id}>{station.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Official phone" htmlFor="of-phone" required error={errors.phone}>
            <Input id="of-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} error={errors.phone} placeholder="+91 " />
          </Field>
          <Field label="Official email" htmlFor="of-email" required error={errors.email}>
            <Input id="of-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} error={errors.email} placeholder="officer@police.example.gov" />
          </Field>
          <div className="callout callout-neutral span-2">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">
              Passwords are issued through the station’s onboarding process and never displayed here.
              Account creation is recorded in the audit log.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Manage officer"
        description={target ? `${target.rank} ${target.name} · ${target.badge}` : ''}
        footer={<Button variant="default" onClick={() => setTarget(null)}>Close</Button>}
      >
        {target && (
          <div className="col gap-4">
            <dl className="deflist">
              <dt>Station</dt><dd>{stationName(target.stationId)}</dd>
              <dt>Contact</dt><dd>{target.phone} · {target.email}</dd>
              <dt>Active cases</dt><dd>{target.activeCases}</dd>
              <dt>Resolved cases</dt><dd>{target.resolved}</dd>
              <dt>Duty status</dt><dd><StatusBadge status={target.status} /></dd>
            </dl>
            <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
              <Button
                size="sm"
                variant="default"
                onClick={() => {
                  setRows((current) => current.map((officer) => (officer.id === target.id ? { ...officer, status: officer.status === 'on_duty' ? 'off_duty' : 'on_duty' } : officer)))
                  toast.success('Duty status updated', 'Change recorded in the audit log.')
                  setTarget(null)
                }}
              >
                Toggle duty status
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  toast.info('Password reset link prepared', 'Delivered through the station administrator channel.')
                  setTarget(null)
                }}
              >
                Send password reset
              </Button>
            </div>
            <div className="callout callout-warning">
              <ShieldCheck aria-hidden="true" />
              <p className="xs">Removing an officer account requires reassigning their open cases first.</p>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
