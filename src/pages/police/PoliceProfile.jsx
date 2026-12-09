import { Link, useNavigate } from 'react-router-dom'
import { BadgeCheck, Building2, LogOut, Mail, Phone, ShieldCheck, Siren } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Avatar from '../../components/shared/Avatar'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import { useAsyncData } from '../../hooks'
import { listCases, listOfficers } from '../../services/caseService'
import { useAuth } from '../../lib/auth'
import { useToast } from '../../lib/toast'
import { formatDate, formatDateTime } from '../../lib/utils'

const PERMISSIONS = [
  ['View station-scoped cases', true],
  ['Verify or reject AI candidates', true],
  ['Dispatch rescue operations', true],
  ['Access camera registry', 'read'],
  ['Change AI thresholds', false],
  ['Manage user accounts', false],
  ['Export case data', true],
  ['View audit logs', false],
]

export default function PoliceProfile() {
  const { profile, logout, expiresAt } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: officers } = useAsyncData(() => listOfficers(), [])
  const { data: cases } = useAsyncData(() => listCases(), [])

  const officer = (officers || []).find((item) => item.id === profile?.userId) || (officers || [])[0]
  const assigned = (cases || []).filter((item) => item.officerId === officer?.id && item.status !== 'resolved')

  return (
    <>
      <PageHeader
        title="Officer profile"
        description="Your badge, station assignment, permissions and active caseload."
        actions={
          <Button
            variant="default"
            icon={LogOut}
            onClick={async () => {
              await logout('logout')
              navigate('/login/police', { replace: true })
            }}
          >
            Sign out
          </Button>
        }
      />

      <div className="grid-2 split-aside-reverse align-start mb-5">
        <div className="card card-pad center">
          <Avatar name={officer?.name || profile?.name} size="xl" tone="#1d4ed8" className="avatar-ring" />
          <h2 style={{ fontSize: 'var(--fs-lg)', marginTop: 12 }}>{officer?.rank} {officer?.name}</h2>
          <p className="xs muted mono">Badge {officer?.badge}</p>
          <div className="row gap-2 mt-2" style={{ justifyContent: 'center' }}>
            <StatusBadge status={officer?.status || 'on_duty'} />
            <span className="badge badge-info"><BadgeCheck size={11} aria-hidden="true" /> Verified officer</span>
          </div>

          <div className="col gap-2 mt-5" style={{ textAlign: 'left' }}>
            <span className="row gap-2 small muted"><Building2 size={14} aria-hidden="true" /> Central City Police Station</span>
            <span className="row gap-2 small muted"><Mail size={14} aria-hidden="true" /> {officer?.email}</span>
            <span className="row gap-2 small muted"><Phone size={14} aria-hidden="true" /> {officer?.phone}</span>
            <span className="row gap-2 small muted"><ShieldCheck size={14} aria-hidden="true" /> Session expires {expiresAt ? formatDateTime(new Date(expiresAt).toISOString()) : '—'}</span>
          </div>

          <div className="grid-2 mt-5" style={{ gap: 10 }}>
            <div className="review-block" style={{ padding: 10 }}>
              <span className="section-label" style={{ fontSize: 10 }}>Active cases</span>
              <p className="statcard-value" style={{ fontSize: 'var(--fs-2xl)' }}>{assigned.length}</p>
            </div>
            <div className="review-block" style={{ padding: 10 }}>
              <span className="section-label" style={{ fontSize: 10 }}>Resolved</span>
              <p className="statcard-value" style={{ fontSize: 'var(--fs-2xl)' }}>{officer?.resolved}</p>
            </div>
          </div>
        </div>

        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Role & permissions</h2>
                <p className="card-sub">Effective permissions for the officer role</p>
              </div>
              <span className="badge badge-neutral">Role: officer</span>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {PERMISSIONS.map(([label, allowed]) => (
                <div className="row-item" key={label}>
                  <span className={`dot`} style={{ background: allowed === true ? 'var(--green-600)' : allowed === 'read' ? 'var(--amber-600)' : 'var(--red-600)' }} />
                  <span className="small">{label}</span>
                  <span className={`badge ${allowed === true ? 'badge-success' : allowed === 'read' ? 'badge-warning' : 'badge-neutral'}`}>
                    {allowed === true ? 'Allowed' : allowed === 'read' ? 'Read only' : 'Not permitted'}
                  </span>
                </div>
              ))}
            </div>
            <div className="card-foot">
              <span>Permission changes require an administrator.</span>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">My active cases</h2>
                <p className="card-sub">Assigned to badge {officer?.badge}</p>
              </div>
              <Button to="/police/cases" size="sm" variant="ghost">All cases</Button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {assigned.length === 0 ? (
                <p className="small muted" style={{ padding: 20 }}>No active cases assigned.</p>
              ) : (
                assigned.map((item) => (
                  <Link key={item.id} to={`/police/cases/${item.id}`} className="row-item" style={{ color: 'inherit', textDecoration: 'none' }}>
                    <span className="notif-icon info" style={{ width: 30, height: 30 }}><Siren size={13} aria-hidden="true" /></span>
                    <div style={{ minWidth: 0 }}>
                      <span className="small">{item.person?.name} · {item.id}</span>
                      <p className="xs muted">{item.lastSeenArea} · reported {formatDate(item.reportedAt)}</p>
                    </div>
                    <StatusBadge status={item.status} showIcon={false} />
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="callout callout-warning">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">
              <strong>Account security.</strong> Never share your badge credentials. Report a lost device to
              the station administrator immediately so the session can be revoked.
            </p>
            <Button
              size="sm"
              variant="ghost"
              className="mt-2"
              onClick={() => toast.success('Session revoked', 'All other devices would be signed out.')}
            >
              Sign out other devices
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
