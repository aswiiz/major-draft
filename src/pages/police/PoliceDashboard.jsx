import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CameraOff,
  CheckCircle2,
  ClipboardCheck,
  FolderSearch,
  Gauge,
  MapPin,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import InteractiveMap from '../../components/shared/InteractiveMap'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import ConfidenceIndicator from '../../components/shared/ConfidenceIndicator'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { CasesByMonthChart, CaseStatusPie } from '../../components/charts/PortalCharts'
import { useAsyncData } from '../../hooks'
import { listCases } from '../../services/caseService'
import { listCameras, listDetections } from '../../services/detectionService'
import { CAMERAS, CASES_BY_MONTH, INVESTIGATION_ACTIVITY, STATIONS } from '../../data/mockData'
import { formatDateTime, timeAgo } from '../../lib/utils'

export default function PoliceDashboard() {
  const { data: cases, loading, error, reload } = useAsyncData(() => listCases(), [])
  const { data: cameras } = useAsyncData(() => listCameras(), [])
  const { data: detections } = useAsyncData(() => listDetections(), [])

  const rows = cases || []
  const active = rows.filter((item) => ['active', 'investigating', 'possible_match'].includes(item.status))
  const resolved = rows.filter((item) => item.status === 'resolved')
  const pending = (detections || []).filter((item) => item.status === 'pending')
  const online = (cameras || []).filter((item) => item.status === 'online')
  const offline = (cameras || []).filter((item) => item.status !== 'online')

  const statusPie = [
    { name: 'Active', value: active.length, color: '#2563eb' },
    { name: 'Possible match', value: rows.filter((item) => item.status === 'possible_match').length, color: '#7c3aed' },
    { name: 'Resolved', value: resolved.length, color: '#16a34a' },
    { name: 'Investigating', value: rows.filter((item) => item.status === 'investigating').length, color: '#f59e0b' },
  ].filter((entry) => entry.value > 0)

  const mapMarkers = [
    ...CAMERAS.slice(0, 8).map((camera) => ({
      id: camera.id,
      lat: camera.lat,
      lng: camera.lng,
      kind: 'camera',
      label: camera.name,
      meta: `${camera.id} · ${camera.status}`,
    })),
    ...rows.slice(0, 5).map((item) => ({
      id: `case-${item.id}`,
      lat: item.lat,
      lng: item.lng,
      kind: 'last-seen',
      label: `${item.person?.name} · ${item.id}`,
      meta: item.lastSeenLocation,
    })),
    ...(detections || [])
      .filter((detection) => detection.camera)
      .slice(0, 4)
      .map((detection) => ({
        id: detection.id,
        lat: detection.camera.lat,
        lng: detection.camera.lng,
        kind: detection.status === 'verified' ? 'verified' : 'detection',
        label: `${detection.person?.name} · ${detection.id}`,
        meta: `${detection.status} · ${detection.similarity}% similar`,
      })),
    ...STATIONS.slice(0, 3).map((station) => ({
      id: station.id,
      lat: station.lat,
      lng: station.lng,
      kind: 'station',
      label: station.name,
      meta: station.phone,
    })),
  ]

  return (
    <>
      <PageHeader
        title="Command centre"
        description="Live operational picture across all stations. AI candidates remain unverified until an officer confirms them."
        actions={
          <>
            <Button to="/police/verify" variant="primary" icon={ClipboardCheck}>
              Verify queue {pending.length ? `(${pending.length})` : ''}
            </Button>
            <Button to="/police/cases" variant="default" icon={FolderSearch}>All cases</Button>
          </>
        }
      />

      {offline.length > 0 && (
        <div className="callout callout-warning mb-5">
          <CameraOff aria-hidden="true" />
          <p className="grow">
            <strong>{offline.length} camera{offline.length > 1 ? 's' : ''} not transmitting</strong> —{' '}
            {offline.map((camera) => camera.id).join(', ')}. Coverage gaps are highlighted on the map.
          </p>
          <Button to="/police/cctv" size="sm" variant="ghost" iconRight={ArrowRight}>Camera grid</Button>
        </div>
      )}

      <div className="grid-4 mb-4">
        <StatCard label="Total cases" value={rows.length || '—'} icon={FolderSearch} tone="info" foot="All stations" />
        <StatCard label="Active cases" value={active.length || '—'} icon={Radar} tone="warning" foot="Search in progress" />
        <StatCard label="Possible matches" value={pending.length} icon={Sparkles} tone="critical" foot="Awaiting verification" />
        <StatCard label="Resolved" value={resolved.length} icon={CheckCircle2} tone="success" foot="This quarter" />
      </div>

      <div className="grid-4 mb-5">
        <StatCard label="Pending verification" value={pending.length} icon={ClipboardCheck} tone="warning" foot="Officer decision required" />
        <StatCard label="Verified today" value="2" icon={ShieldCheck} tone="success" foot="Written notes attached" />
        <StatCard
          label="Cameras online"
          value={`${online.length}/${(cameras || []).length}`}
          icon={Camera}
          tone={offline.length ? 'warning' : 'success'}
          foot={offline.length ? `${offline.length} offline` : 'All streaming'}
        />
        <StatCard label="Avg. response" value="6.4 min" icon={Gauge} tone="info" trend={{ value: '1.2 min', direction: 'down' }} foot="Report → first assignment" />
      </div>

      {error ? (
        <div className="card mb-5"><ErrorState message={error.message} onRetry={reload} /></div>
      ) : (
        <div className="grid-2 split-aside mb-5">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Case volume & resolutions</h2>
                <p className="card-sub">Rolling 12 months · all stations</p>
              </div>
              <span className="badge badge-info">Demo data</span>
            </div>
            <div className="card-body" style={{ paddingTop: 8 }}>
              {loading ? <Skeleton height={240} radius={10} /> : <CasesByMonthChart data={CASES_BY_MONTH} />}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Case status mix</h2>
                <p className="card-sub">Current open and closed cases</p>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 8 }}>
              {loading ? <Skeleton height={220} radius={10} /> : <CaseStatusPie data={statusPie} />}
            </div>
          </div>
        </div>
      )}

      <div className="grid-2 split-aside align-start mb-5">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><MapPin aria-hidden="true" /> Geographic overview</h2>
              <p className="card-sub">Cameras, last-seen pins, candidates and station coverage</p>
            </div>
            <Button to="/police/map" size="sm" variant="ghost" iconRight={ArrowRight}>Open map</Button>
          </div>
          <div style={{ padding: 12 }}>
            <InteractiveMap height={330} markers={mapMarkers} theme="dark" />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Recent detection events</h2>
              <p className="card-sub">Newest candidates first</p>
            </div>
            <Button to="/police/detections" size="sm" variant="ghost">All</Button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {(detections || []).slice(0, 4).map((detection) => (
              <div className="notif" key={detection.id} style={{ cursor: 'default' }}>
                <span className={`notif-icon ${detection.status === 'verified' ? 'success' : detection.status === 'pending' ? 'warning' : 'info'}`}>
                  <Sparkles size={15} aria-hidden="true" />
                </span>
                <span className="notif-body">
                  <strong>{detection.person?.name} · {detection.similarity}%</strong>
                  <p>{detection.camera?.id} · {detection.camera?.area} · {timeAgo(detection.timestamp)}</p>
                  <span className="notif-time mono">{detection.caseId}</span>
                </span>
                <StatusBadge status={detection.status} showIcon={false} />
              </div>
            ))}
          </div>
          <div className="card-foot">
            <span>Model ST-Face v3.2.1 · threshold 68%</span>
            <Link to="/police/verify" className="xs">Review queue</Link>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Camera aria-hidden="true" /> Camera coverage</h2>
              <p className="card-sub">Live status by station</p>
            </div>
            <Button to="/police/cctv" size="sm" variant="ghost">Open grid</Button>
          </div>
          <div className="card-body">
            <div className="col gap-3">
              {CAMERAS.slice(0, 5).map((camera) => (
                <div className="between" key={camera.id} style={{ gap: 12 }}>
                  <div className="row gap-2" style={{ minWidth: 0 }}>
                    <span className={`dot ${camera.status === 'online' ? 'dot-live' : ''}`} style={{ background: camera.status === 'online' ? 'var(--green-600)' : 'var(--red-600)' }} />
                    <div style={{ minWidth: 0 }}>
                      <strong className="small" style={{ display: 'block', fontWeight: 500 }}>{camera.name}</strong>
                      <span className="xs muted mono">{camera.id} · {camera.type}</span>
                    </div>
                  </div>
                  <StatusBadge status={camera.status} />
                </div>
              ))}
            </div>
          </div>
          <div className="card-foot">
            <span>Simulated feeds — no video is transmitted</span>
            <Camera size={14} aria-hidden="true" />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><AlertTriangle aria-hidden="true" /> Investigation activity</h2>
              <p className="card-sub">Latest actions across the team</p>
            </div>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {INVESTIGATION_ACTIVITY.map((event) => (
              <div className="row-item" key={event.at + event.text}>
                <span className={`notif-icon ${event.kind === 'success' ? 'success' : event.kind === 'warning' ? 'warning' : 'info'}`}>
                  <Radar size={14} aria-hidden="true" />
                </span>
                <div>
                  <span className="small">{event.text}</span>
                  <p className="xs muted">{formatDateTime(event.at)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="card-foot">
            <span>All actions are attributed and audited</span>
            <ShieldCheck size={14} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="card mt-5">
        <div className="card-head">
          <div>
            <h2 className="card-title">Priority verification queue</h2>
            <p className="card-sub">Highest similarity and critical-priority cases first</p>
          </div>
          <Button to="/police/verify" size="sm" variant="primary" icon={ClipboardCheck}>Open workspace</Button>
        </div>
        <div className="card-body">
          <div className="grid-3">
            {pending.slice(0, 3).map((detection) => (
              <Link
                to={`/police/verify/${detection.id}`}
                key={detection.id}
                className="card card-pad"
                style={{ color: 'inherit', textDecoration: 'none' }}
              >
                <div className="between">
                  <span className="xs muted mono">{detection.id}</span>
                  <StatusBadge status={detection.status} showIcon={false} />
                </div>
                <h3 style={{ fontSize: 'var(--fs-sm)', margin: '8px 0 4px' }}>{detection.person?.name}</h3>
                <p className="xs muted">{detection.caseId} · {detection.camera?.id}</p>
                <ConfidenceIndicator value={detection.similarity} showBar={false} className="mt-2" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
