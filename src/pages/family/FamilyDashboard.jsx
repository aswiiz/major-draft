import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  FilePlus2,
  FileText,
  LifeBuoy,
  MapPin,
  Radar,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import CaseCard from '../../components/shared/CaseCard'
import Timeline from '../../components/shared/Timeline'
import { CardSkeleton, ErrorState, EmptyState } from '../../components/ui/Feedback'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import { useAuth } from '../../lib/auth'
import { useAsyncData } from '../../hooks'
import { listCases } from '../../services/caseService'
import { listNotifications } from '../../services/notificationService'
import { formatDateTime, timeAgo } from '../../lib/utils'

const REPORTER_ID = 'USR-1042'

export default function FamilyDashboard() {
  const { profile } = useAuth()
  const { data: cases, loading, error, reload } = useAsyncData(() => listCases({ reporterId: REPORTER_ID }), [])
  const { data: notifications } = useAsyncData(() => listNotifications('family'), [])

  const rows = cases || []
  const active = rows.filter((item) => ['active', 'investigating', 'possible_match'].includes(item.status))
  const resolved = rows.filter((item) => item.status === 'resolved')
  const unread = (notifications || []).filter((item) => !item.read).length
  const latest = [...rows].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)).slice(0, 3)
  const verifiedEvents = rows
    .flatMap((item) => (item.timeline || []).map((event) => ({ ...event, caseId: item.id })))
    .filter((event) => event.kind === 'success')
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 4)

  return (
    <>
      <PageHeader
        title={`Welcome back, ${profile?.name?.split(' ')[0] || 'there'}`}
        description="Track your reports, review verified detection updates and keep your contact details current."
        actions={
          <>
            <Button to="/family/reports/new" variant="primary" icon={FilePlus2}>File a new report</Button>
            <Button to="/family/help" variant="default" icon={LifeBuoy}>Get help</Button>
          </>
        }
      />

      {unread > 0 && (
        <div className="callout mb-5" role="status">
          <Bell aria-hidden="true" />
          <p className="grow">
            You have <strong>{unread} unread update{unread > 1 ? 's' : ''}</strong> from the investigating team.
          </p>
          <Button to="/family/notifications" size="sm" variant="ghost" iconRight={ArrowRight}>
            Review
          </Button>
        </div>
      )}

      <div className="grid-4 mb-5">
        <StatCard label="Total reports" value={rows.length || '—'} icon={FileText} tone="info" foot="All time" />
        <StatCard label="Active cases" value={active.length || '—'} icon={Radar} tone="warning" foot="Under investigation" />
        <StatCard label="Resolved" value={resolved.length || '—'} icon={CheckCircle2} tone="success" foot="Person located" />
        <StatCard label="New notifications" value={unread || 0} icon={Bell} tone={unread ? 'critical' : 'neutral'} foot="Unread updates" />
      </div>

      <section className="section">
        <div className="section-head">
          <h2>Quick actions</h2>
        </div>
        <div className="quick-actions">
          <Link to="/family/reports/new" className="quick-action">
            <FilePlus2 aria-hidden="true" />
            File a report
            <span>Structured five-step form</span>
          </Link>
          <Link to="/family/alerts" className="quick-action">
            <Radar aria-hidden="true" />
            Detection alerts
            <span>Possible matches under review</span>
          </Link>
          <Link to="/family/reports" className="quick-action">
            <FileText aria-hidden="true" />
            My reports
            <span>All cases you have filed</span>
          </Link>
          <Link to="/family/profile" className="quick-action">
            <UserRound aria-hidden="true" />
            Update contact details
            <span>Keep phone and email current</span>
          </Link>
        </div>
      </section>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section>
          <div className="section-head">
            <div>
              <h2>Recent reports</h2>
              <p>Newest submissions and their current status</p>
            </div>
            <Button to="/family/reports" size="sm" variant="ghost" iconRight={ArrowRight}>View all</Button>
          </div>

          {loading ? (
            <CardSkeleton count={2} />
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : latest.length === 0 ? (
            <div className="empty-state-card">
              <EmptyState
                icon={FilePlus2}
                title="No reports filed yet"
                message="If someone you know is missing, file a structured report so officers can start a search."
                action={<Button to="/family/reports/new" size="sm" variant="primary" icon={FilePlus2}>File a report</Button>}
              />
            </div>
          ) : (
            <div className="col gap-4">
              {latest.map((item) => (
                <CaseCard key={item.id} item={item} to={`/family/reports/${item.id}`} />
              ))}
            </div>
          )}
        </section>

        <div className="col gap-5">
          <section>
            <div className="section-head">
              <div>
                <h2>Latest case activity</h2>
                <p>Verified updates from the investigating officer</p>
              </div>
            </div>
            <div className="card card-pad">
              {verifiedEvents.length ? (
                <Timeline items={verifiedEvents.map((event) => ({ ...event, title: event.title, detail: event.detail }))} compact />
              ) : (
                <p className="small muted">Activity appears here once the investigating officer posts an update.</p>
              )}
            </div>
          </section>

          <section>
            <div className="section-head">
              <div>
                <h2>Notifications</h2>
                <p>Unread updates</p>
              </div>
              <Button to="/family/notifications" size="sm" variant="ghost">Open</Button>
            </div>
            <div className="card">
              <div className="notif-list">
                {(notifications || []).slice(0, 3).map((item) => (
                  <Link key={item.id} to={`/family/notifications`} className={`notif ${item.read ? '' : 'unread'}`}>
                    <span className={`notif-icon ${item.kind}`}><Bell size={15} aria-hidden="true" /></span>
                    <span className="notif-body">
                      <strong>{item.title}</strong>
                      <p>{item.body}</p>
                      <span className="notif-time">{timeAgo(item.at)}</span>
                    </span>
                    {!item.read && <span className="unread-pip" />}
                  </Link>
                ))}
              </div>
              <div className="card-foot">
                <span>Updates are only sent after police review.</span>
                <ShieldCheck size={15} aria-hidden="true" />
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="section" style={{ marginTop: 24 }}>
        <div className="section-head">
          <div>
            <h2>Case status reference</h2>
            <p>What each status means for your report</p>
          </div>
        </div>
        <div className="card card-pad">
          <div className="col gap-3">
            {[
              ['active', 'A search is running. Officers are actively working this case.'],
              ['investigating', 'Leads are being followed up. Check the case timeline for updates.'],
              ['possible_match', 'An AI candidate is under officer review. No location is shared until verified.'],
              ['resolved', 'The person has been located. The case is closed.'],
            ].map(([status, text]) => (
              <div key={status} className="row align-start gap-3">
                <StatusBadge status={status} />
                <span className="small muted" style={{ paddingTop: 2 }}>{text}</span>
              </div>
            ))}
          </div>
          <div className="divider" />
          <div className="row gap-2 xs muted">
            <CalendarClock size={13} aria-hidden="true" />
            <span>Detections are timestamped at the camera. Verified times are shown in the case timeline.</span>
            <MapPin size={13} aria-hidden="true" style={{ marginLeft: 8 }} />
            <span>Exact camera coordinates are withheld until verification.</span>
          </div>
        </div>
      </section>
    </>
  )
}
