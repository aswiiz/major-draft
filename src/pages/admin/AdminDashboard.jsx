import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Building2,
  Camera,
  CameraOff,
  Cpu,
  Database,
  FolderSearch,
  Gauge,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { CasesByMonthChart, DetectionPerformanceChart } from '../../components/charts/PortalCharts'
import { useAsyncData } from '../../hooks'
import { listAuditLogs, listCameras, listServices, listUsers } from '../../services/adminService'
import { listCases, listOfficers, listStations } from '../../services/caseService'
import { CASES_BY_MONTH, DETECTION_PERFORMANCE } from '../../data/mockData'
import { formatDateTime, timeAgo } from '../../lib/utils'

export default function AdminDashboard() {
  const { data: users, loading, error, reload } = useAsyncData(() => listUsers(), [])
  const { data: cameras } = useAsyncData(() => listCameras(), [])
  const { data: services } = useAsyncData(() => listServices(), [])
  const { data: audit } = useAsyncData(() => listAuditLogs(), [])
  const { data: officers } = useAsyncData(() => listOfficers(), [])
  const { data: stations } = useAsyncData(() => listStations(), [])
  const { data: cases } = useAsyncData(() => listCases(), [])

  const online = (cameras || []).filter((camera) => camera.status === 'online').length
  const offline = (cameras || []).length - online
  const activeCases = (cases || []).filter((item) => item.status !== 'resolved').length
  const aiService = (services || []).find((service) => service.id === 'ai-engine')
  const apiService = (services || []).find((service) => service.id === 'api')
  const dbService = (services || []).find((service) => service.id === 'db')

  return (
    <>
      <PageHeader
        title="Administrator dashboard"
        description="Platform health, accounts and infrastructure at a glance. Sensitive changes are permission-checked and audited."
        actions={
          <>
            <Button to="/admin/cameras" variant="default" icon={Camera}>Camera registry</Button>
            <Button to="/admin/ai-config" variant="primary" icon={Cpu}>AI configuration</Button>
          </>
        }
      />

      {error && <div className="card mb-5"><ErrorState message={error.message} onRetry={reload} /></div>}

      <div className="grid-4 mb-4">
        <StatCard label="Registered users" value={loading ? '—' : (users || []).length} icon={Users} tone="info" foot="Family accounts" />
        <StatCard label="Police officers" value={(officers || []).length} icon={ShieldCheck} tone="info" foot={`${(officers || []).filter((officer) => officer.status === 'on_duty').length} on duty`} />
        <StatCard label="Police stations" value={(stations || []).length} icon={Building2} tone="neutral" foot="Operational units" />
        <StatCard label="Active cases" value={activeCases} icon={FolderSearch} tone="warning" foot="Across all stations" />
      </div>

      <div className="grid-4 mb-5">
        <StatCard label="Total cameras" value={(cameras || []).length} icon={Camera} tone="info" foot="Registered devices" />
        <StatCard label="Cameras online" value={online} icon={Camera} tone="success" foot={`${offline} offline`} />
        <StatCard label="Cameras offline" value={offline} icon={CameraOff} tone={offline ? 'critical' : 'neutral'} foot={offline ? 'Needs maintenance' : 'All healthy'} />
        <StatCard
          label="AI matching threshold"
          value="68%"
          icon={Cpu}
          tone="warning"
          foot="Configurable · audited"
        />
      </div>

      <div className="grid-2 mb-5">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Activity aria-hidden="true" /> Case volume</h2>
              <p className="card-sub">Rolling 12 months · platform-wide</p>
            </div>
            <Button to="/admin/analytics" size="sm" variant="ghost" iconRight={ArrowRight}>Analytics</Button>
          </div>
          <div className="card-body">{loading ? <Skeleton height={220} radius={10} /> : <CasesByMonthChart data={CASES_BY_MONTH} height={220} />}</div>
        </div>
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Gauge aria-hidden="true" /> Detection quality</h2>
              <p className="card-sub">Candidates, verified matches and false matches</p>
            </div>
          </div>
          <div className="card-body">{loading ? <Skeleton height={220} radius={10} /> : <DetectionPerformanceChart data={DETECTION_PERFORMANCE} height={220} />}</div>
        </div>
      </div>

      <div className="grid-2 split-aside align-start">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Server aria-hidden="true" /> System health</h2>
              <p className="card-sub">Services, data stores and processing pipeline</p>
            </div>
            <Button to="/admin/monitoring" size="sm" variant="ghost">Monitoring</Button>
          </div>
          <div className="card-body">
            <div className="col gap-1">
              {(services || []).map((service) => (
                <div className="status-row" key={service.id}>
                  <span className="status-icon"><Server size={14} aria-hidden="true" /></span>
                  <div className="status-name">
                    <strong>{service.name}</strong>
                    <span>{service.detail}</span>
                  </div>
                  <span className="xs muted nowrap">{service.metric}</span>
                  <StatusBadge status={service.status} />
                </div>
              ))}
              {!services && <Skeleton height={180} radius={8} />}
            </div>
          </div>
        </div>

        <div className="col gap-4">
          <div className="card card-pad">
            <div className="between" style={{ marginBottom: 12 }}>
              <h2 className="card-title">Critical platform checks</h2>
            </div>
            <div className="col gap-3">
              <div className="between">
                <span className="row gap-2 small"><Cpu size={15} aria-hidden="true" /> AI processing</span>
                <StatusBadge status={aiService?.status || 'operational'} />
              </div>
              <div className="between">
                <span className="row gap-2 small"><Activity size={15} aria-hidden="true" /> API health</span>
                <StatusBadge status={apiService?.status || 'operational'} />
              </div>
              <div className="between">
                <span className="row gap-2 small"><Database size={15} aria-hidden="true" /> Database</span>
                <StatusBadge status={dbService?.status || 'operational'} />
              </div>
              <div className="between">
                <span className="row gap-2 small"><Camera size={15} aria-hidden="true" /> Stream relay</span>
                <StatusBadge status={offline ? 'degraded' : 'operational'} />
              </div>
            </div>
            <div className="divider" />
            <div className="row gap-2 xs muted">
              <span className="dot dot-live" style={{ background: 'var(--green-600)' }} />
              Last checked {timeAgo(new Date().toISOString())} · demo metrics
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Recent sensitive actions</h2>
                <p className="card-sub">Audit trail — newest first</p>
              </div>
              <Button to="/admin/audit" size="sm" variant="ghost">All logs</Button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {(audit || []).slice(0, 4).map((entry) => (
                <div className="row-item" key={entry.id}>
                  <span className={`notif-icon ${entry.severity === 'high' ? 'critical' : entry.severity === 'medium' ? 'warning' : 'info'}`} style={{ width: 28, height: 28 }}>
                    <ShieldCheck size={13} aria-hidden="true" />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <span className="small mono">{entry.action}</span>
                    <p className="xs muted truncate">{entry.target}</p>
                    <p className="xs muted">{entry.actor} · {formatDateTime(entry.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-5">
        <div className="card-head">
          <div>
            <h2 className="card-title">Administration shortcuts</h2>
            <p className="card-sub">Frequent configuration tasks</p>
          </div>
        </div>
        <div className="card-body">
          <div className="quick-actions">
            <Link to="/admin/users" className="quick-action"><Users aria-hidden="true" /> User management<span>Accounts and access status</span></Link>
            <Link to="/admin/officers" className="quick-action"><ShieldCheck aria-hidden="true" /> Police officers<span>Badges and station assignment</span></Link>
            <Link to="/admin/stations" className="quick-action"><Building2 aria-hidden="true" /> Police stations<span>Coverage and commanders</span></Link>
            <Link to="/admin/cameras" className="quick-action"><Camera aria-hidden="true" /> Camera management<span>Streams, GPS and health</span></Link>
            <Link to="/admin/monitoring" className="quick-action"><Activity aria-hidden="true" /> System monitoring<span>Services and queues</span></Link>
            <Link to="/admin/settings" className="quick-action"><ShieldCheck aria-hidden="true" /> System settings<span>Retention and session policy</span></Link>
          </div>
        </div>
      </div>
    </>
  )
}
