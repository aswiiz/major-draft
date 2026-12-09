import { useState } from 'react'
import { Activity, AlertTriangle, Database, HardDrive, RefreshCw, Server, Wifi } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { listCameras, listServices } from '../../services/adminService'
import { useToast } from '../../lib/toast'
import { formatDateTime, timeAgo } from '../../lib/utils'

const QUEUES = [
  { name: 'Detection jobs', pending: 14, processed: 2841, latency: '0.8 s' },
  { name: 'Notification dispatch', pending: 0, processed: 942, latency: '0.2 s' },
  { name: 'Evidence uploads', pending: 3, processed: 187, latency: '1.4 s' },
  { name: 'Audit writer', pending: 0, processed: 5610, latency: '18 ms' },
]

export default function SystemMonitoring() {
  const toast = useToast()
  const { data: services, loading, error, reload } = useAsyncData(() => listServices(), [])
  const { data: cameras } = useAsyncData(() => listCameras(), [])
  const [restartTarget, setRestartTarget] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [lastChecked, setLastChecked] = useState(new Date().toISOString())

  const offline =
    (cameras || []).filter((camera) => camera.status !== 'online').map((camera) => `${camera.id} · ${camera.name}`) || []
  const degraded = (services || []).filter((service) => service.status !== 'operational')

  const refresh = async () => {
    setRefreshing(true)
    await reload()
    setLastChecked(new Date().toISOString())
    setRefreshing(false)
    toast.success('Health checks refreshed')
  }

  return (
    <>
      <PageHeader
        title="System monitoring"
        description="Service health, processing queues, camera relay and incident history."
        actions={
          <>
            <Button variant="default" icon={RefreshCw} onClick={refresh} disabled={refreshing}>
              {refreshing ? 'Checking…' : 'Refresh'}
            </Button>
            <Button variant="primary" icon={Activity} to="/admin/audit">Audit trail</Button>
          </>
        }
      />

      <div className="grid-4 mb-5">
        <StatCard label="Platform uptime" value="99.98%" icon={Activity} tone="success" foot="Rolling 30 days" />
        <StatCard label="API p95 latency" value="48 ms" icon={Server} tone="info" foot="Gateway · 12 ms p50" />
        <StatCard label="GPU load" value="62%" icon={Server} tone="warning" foot="4 workers · 42 ms inference" />
        <StatCard label="Evidence storage" value="3.1 TB" icon={HardDrive} tone="neutral" foot="Encrypted · 90-day retention" />
      </div>

      <div className="grid-2 split-aside align-start mb-5">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Server aria-hidden="true" /> Service health</h2>
              <p className="card-sub">Checked {timeAgo(lastChecked)} · demo metrics</p>
            </div>
            <span className={`badge ${degraded.length ? 'badge-warning' : 'badge-success'}`}>{degraded.length ? `${degraded.length} degraded` : 'All operational'}</span>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="col gap-3">
                <Skeleton height={40} radius={6} />
                <Skeleton height={40} radius={6} />
                <Skeleton height={40} radius={6} />
              </div>
            ) : error ? (
              <ErrorState message={error.message} onRetry={reload} />
            ) : (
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
                    <Button size="sm" variant="ghost" onClick={() => setRestartTarget(service)}>Restart</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><Database aria-hidden="true" /> Processing queues</h2>
                <p className="card-sub">Backlog and throughput</p>
              </div>
            </div>
            <div className="card-body col gap-3">
              {QUEUES.map((queue) => (
                <div key={queue.name}>
                  <div className="between small">
                    <span>{queue.name}</span>
                    <span className={`badge ${queue.pending > 10 ? 'badge-warning' : 'badge-success'}`}>{queue.pending} pending</span>
                  </div>
                  <div className="progress progress-sm mt-2">
                    <span style={{ width: `${Math.min(100, queue.pending * 5)}%`, background: queue.pending > 10 ? 'var(--amber-600)' : 'var(--green-600)' }} />
                  </div>
                  <p className="xs muted mt-1">{queue.processed.toLocaleString()} processed · {queue.latency} avg</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><Wifi aria-hidden="true" /> Camera relay</h2>
                <p className="card-sub">Streams not transmitting</p>
              </div>
              <Button size="sm" variant="ghost" to="/admin/cameras">Registry</Button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {offline.length === 0 ? (
                <p className="small muted" style={{ padding: 18 }}>All streams healthy.</p>
              ) : (
                <div className="col gap-2" style={{ padding: '10px 16px' }}>
                  {offline.map((entry) => (
                    <div className="row gap-2 small" key={entry}>
                      <AlertTriangle size={13} aria-hidden="true" style={{ color: 'var(--amber-600)' }} />
                      {entry}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="card-foot">
              <span>{(cameras || []).filter((camera) => camera.status === 'online').length}/{(cameras || []).length} streams online</span>
              <span className="xs">Demo</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Recent incidents</h2>
            <p className="card-sub">Service events and operator acknowledgements</p>
          </div>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {[
            { id: 'INC-221', at: '2026-12-08T03:16:00+05:30', title: 'Camera CAM-042 stopped sending frames', severity: 'medium', status: 'open' },
            { id: 'INC-219', at: '2026-12-07T18:02:00+05:30', title: 'Camera CAM-022 scheduled maintenance', severity: 'low', status: 'planned' },
            { id: 'INC-214', at: '2026-12-05T11:40:00+05:30', title: 'Detection queue backlog exceeded 50 jobs', severity: 'high', status: 'resolved' },
            { id: 'INC-209', at: '2026-12-02T22:05:00+05:30', title: 'Notification dispatcher retried 12 messages', severity: 'low', status: 'resolved' },
          ].map((incident) => (
            <div className="row-item" key={incident.id}>
              <span className={`notif-icon ${incident.severity === 'high' ? 'critical' : incident.severity === 'medium' ? 'warning' : 'info'}`}>
                <AlertTriangle size={13} aria-hidden="true" />
              </span>
              <div>
                <span className="small">{incident.title}</span>
                <p className="xs muted">{incident.id} · {formatDateTime(incident.at)}</p>
              </div>
              <div className="row gap-2">
                <span className="badge badge-neutral">{incident.severity}</span>
                <StatusBadge status={incident.status === 'open' ? 'offline' : incident.status === 'planned' ? 'maintenance' : 'resolved'} label={incident.status} />
                {incident.status !== 'resolved' && (
                  <Button size="sm" variant="ghost" onClick={() => toast.success('Incident acknowledged', 'Assigned to the on-call platform engineer.')}>
                    Acknowledge
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(restartTarget)}
        onClose={() => setRestartTarget(null)}
        title="Restart service"
        description={restartTarget?.name}
        footer={
          <>
            <Button variant="default" onClick={() => setRestartTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              icon={RefreshCw}
              onClick={() => {
                toast.success('Restart requested', `${restartTarget.name} will restart gracefully in production.`)
                setRestartTarget(null)
              }}
            >
              Restart service
            </Button>
          </>
        }
      >
        <div className="col gap-3">
          <p className="small soft">
            A graceful restart drains in-flight work first. Detection jobs pause for roughly 20 seconds and
            camera frames are buffered.
          </p>
          <div className="callout callout-warning">
            <AlertTriangle aria-hidden="true" />
            <p className="xs">This action requires administrator permissions and is written to the audit log.</p>
          </div>
        </div>
      </Modal>
    </>
  )
}
