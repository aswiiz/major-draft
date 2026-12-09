import { useEffect, useMemo, useState } from 'react'
import { Ban, CheckCircle2, Download, Filter, Users } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import DataTable from '../../components/shared/DataTable'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import SearchBar from '../../components/shared/SearchBar'
import StatusBadge from '../../components/ui/StatusBadge'
import { EmptyState, SearchEmpty } from '../../components/ui/Feedback'
import { useAsyncData, useDebounced } from '../../hooks'
import { listUsers, updateUserStatus } from '../../services/adminService'
import { useToast } from '../../lib/toast'
import { downloadFile, formatDateTime, includesQuery, paginate, sortRows, timeAgo, toCsv, totalPages } from '../../lib/utils'

const PAGE_SIZE = 6

export default function UserManagement() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listUsers(), [])
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 200)
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState({ key: 'joined', direction: 'desc' })
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) setRows(data)
  }, [data])

  const filtered = useMemo(() => {
    let list = rows.filter((user) => includesQuery(user, ['name', 'email', 'phone', 'id'], debounced))
    if (status) list = list.filter((user) => user.status === status)
    return sortRows(list, sort.key, sort.direction)
  }, [rows, debounced, status, sort])

  useEffect(() => setPage(1), [debounced, status, sort])

  const pages = totalPages(filtered.length, PAGE_SIZE)
  const visible = paginate(filtered, page, PAGE_SIZE)

  const toggleStatus = async () => {
    setSaving(true)
    const nextStatus = target.status === 'active' ? 'suspended' : 'active'
    try {
      await updateUserStatus({ userId: target.id, status: nextStatus })
      setRows((current) => current.map((user) => (user.id === target.id ? { ...user, status: nextStatus } : user)))
      toast.success(
        nextStatus === 'active' ? 'Account reactivated' : 'Account suspended',
        `${target.name} · action recorded in the audit log.`,
      )
      setTarget(null)
      reload()
    } catch (err) {
      toast.error('Could not update the account', err.message)
    } finally {
      setSaving(false)
    }
  }

  const exportUsers = () => {
    downloadFile(
      'sentinel-trace-users.csv',
      toCsv(filtered, [
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'status', label: 'Status' },
        { key: 'reports', label: 'Reports' },
        { key: 'joined', label: 'Joined' },
      ]),
      'text/csv;charset=utf-8',
    )
    toast.success('CSV exported', 'User list downloaded for review.')
  }

  const columns = [
    {
      key: 'name',
      label: 'User',
      sortable: true,
      render: (row) => (
        <div>
          <span className="strong" style={{ display: 'block', color: 'var(--text)' }}>{row.name}</span>
          <span className="xs muted mono">{row.id} · {row.email}</span>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone', render: (row) => <span className="small">{row.phone}</span> },
    {
      key: 'reports',
      label: 'Reports',
      sortable: true,
      align: 'center',
      render: (row) => <span className="mono small">{row.reports}</span>,
    },
    {
      key: 'verified',
      label: 'Verification',
      render: (row) =>
        row.verified ? (
          <span className="badge badge-success"><CheckCircle2 size={10} aria-hidden="true" /> Verified</span>
        ) : (
          <span className="badge badge-warning">Pending OTP</span>
        ),
    },
    { key: 'status', label: 'Status', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'joined',
      label: 'Joined',
      sortable: true,
      render: (row) => <span className="small">{formatDateTime(row.joined)}</span>,
    },
    {
      key: 'lastActive',
      label: 'Last active',
      sortable: true,
      render: (row) => <span className="xs muted">{timeAgo(row.lastActive)}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Button
          size="sm"
          variant={row.status === 'suspended' ? 'default' : 'ghost'}
          icon={row.status === 'suspended' ? CheckCircle2 : Ban}
          onClick={() => setTarget(row)}
        >
          {row.status === 'suspended' ? 'Reactivate' : 'Suspend'}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="User management"
        description="Family and reporter accounts. Status changes are permission-controlled and audited."
        actions={<Button variant="default" icon={Download} onClick={exportUsers}>Export CSV</Button>}
      />

      <div className="grid-4 mb-5">
        <StatCard label="Total users" value={rows.length} icon={Users} tone="info" foot="Family accounts" />
        <StatCard label="Active" value={rows.filter((user) => user.status === 'active').length} icon={CheckCircle2} tone="success" foot="Can sign in" />
        <StatCard label="Suspended" value={rows.filter((user) => user.status === 'suspended').length} icon={Ban} tone="critical" foot="Access revoked" />
        <StatCard label="Unverified" value={rows.filter((user) => !user.verified).length} icon={Users} tone="warning" foot="OTP pending" />
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search name, email, phone or ID…" label="Search users" id="admin-user-search" />
          <div className="row gap-2" style={{ marginLeft: 'auto' }}>
            <select className="select" style={{ width: 'auto' }} value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter status">
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
            <Button size="sm" variant="ghost" icon={Filter} onClick={() => { setStatus(''); setQuery('') }}>Reset</Button>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={visible}
          loading={loading}
          error={error}
          onRetry={reload}
          sort={sort}
          onSort={(key) =>
            setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }))
          }
          caption="Family accounts"
          emptyState={
            debounced || status ? (
              <SearchEmpty query={debounced || 'status'} onClear={() => { setQuery(''); setStatus('') }} />
            ) : (
              <EmptyState icon={Users} title="No users registered" message="Family accounts appear here after registration." />
            )
          }
        />
        {!loading && !error && filtered.length > 0 && (
          <Pagination page={page} pages={pages} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} noun="users" />
        )}
      </div>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target?.status === 'active' ? 'Suspend account' : 'Reactivate account'}
        description={target ? `${target.name} · ${target.email}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setTarget(null)}>Cancel</Button>
            <Button variant={target?.status === 'active' ? 'danger' : 'success'} onClick={toggleStatus} disabled={saving}>
              {saving ? 'Saving…' : target?.status === 'active' ? 'Suspend account' : 'Reactivate account'}
            </Button>
          </>
        }
      >
        <div className="col gap-3">
          <p className="small soft">
            {target?.status === 'active'
              ? 'Suspending prevents sign-in immediately and revokes active sessions. Existing case data remains available to the investigating station.'
              : 'Reactivating restores sign-in with the same permissions. The user must verify their contact number if it changed.'}
          </p>
          <div className="callout callout-neutral">
            <ShieldCheckIcon />
            <p className="xs">This action is written to the audit log with your administrator account.</p>
          </div>
        </div>
      </Modal>
    </>
  )
}

function ShieldCheckIcon() {
  return <CheckCircle2 aria-hidden="true" size={16} />
}
