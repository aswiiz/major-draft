import { useMemo, useState } from 'react'
import { Camera, Cctv, ShieldAlert, ThermometerSun, Video, Wifi, WifiOff } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import CameraCard, { CameraFeed } from '../../components/shared/CameraCard'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import { Drawer } from '../../components/ui/Modal'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { Segmented } from '../../components/ui/Tabs'
import { useAsyncData } from '../../hooks'
import { listCameras, listDetections, requestCameraStream } from '../../services/detectionService'
import { listStations } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { formatDateTime, timeAgo } from '../../lib/utils'

export default function PoliceCctv() {
  const toast = useToast()
  const { data: cameras, loading, error, reload } = useAsyncData(() => listCameras(), [])
  const { data: detections } = useAsyncData(() => listDetections(), [])
  const { data: stations } = useAsyncData(() => listStations(), [])
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [station, setStation] = useState('')
  const [selected, setSelected] = useState(null)
  const [requesting, setRequesting] = useState(false)

  const rows = useMemo(() => {
    let list = cameras || []
    if (type !== 'all') list = list.filter((camera) => camera.type === type)
    if (status !== 'all') list = list.filter((camera) => camera.status === status)
    if (station) list = list.filter((camera) => camera.stationId === station)
    return list
  }, [cameras, type, status, station])

  const selectedEvents = (detections || []).filter((detection) => detection.cameraId === selected?.id)
  const online = (cameras || []).filter((camera) => camera.status === 'online').length

  const requestStream = async () => {
    setRequesting(true)
    try {
      const result = await requestCameraStream(selected.id)
      toast.info('Stream access requested', result.reason)
    } catch (err) {
      toast.error('Stream request failed', err.message)
    } finally {
      setRequesting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Live CCTV monitoring"
        description="Authorised station-linked cameras. The grid below is a simulation — no live video is transmitted in this build."
        actions={
          <span className="badge badge-warning">
            <Video size={12} aria-hidden="true" /> Simulated feeds
          </span>
        }
      />

      <div className="callout callout-warning mb-5">
        <ShieldAlert aria-hidden="true" />
        <div>
          <strong className="small">Demonstration monitoring grid</strong>
          <p className="xs" style={{ marginTop: 2 }}>
            Every tile is artwork, clearly tagged DEMO. Stream URLs and camera credentials are never sent
            to the browser; in production a per-view, time-limited stream token would be issued after an
            access check. Detections shown here are synthetic sample records.
          </p>
        </div>
      </div>

      <div className="card mb-4">
        <div className="toolbar">
          <Segmented
            ariaLabel="Camera category"
            value={type}
            onChange={setType}
            options={[
              { value: 'all', label: `All (${(cameras || []).length})` },
              { value: 'cctv', label: 'CCTV' },
              { value: 'ptz', label: 'PTZ' },
              { value: 'thermal', label: 'Thermal' },
            ]}
          />
          <select className="select" style={{ width: 'auto', minWidth: 150 }} value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="maintenance">Maintenance</option>
          </select>
          <select className="select" style={{ width: 'auto', minWidth: 180 }} value={station} onChange={(event) => setStation(event.target.value)} aria-label="Filter by station">
            <option value="">All stations</option>
            {(stations || []).map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <div className="grow" />
          <span className="xs muted">
            <Wifi size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 4 }} />
            {online} online · {(cameras || []).length - online} offline/maintenance
          </span>
        </div>
      </div>

      {loading ? (
        <div className="cctv-grid">
          {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} height={190} radius={8} />)}
        </div>
      ) : error ? (
        <div className="card"><ErrorState message={error.message} onRetry={reload} /></div>
      ) : rows.length === 0 ? (
        <div className="card">
          <EmptyState icon={Cctv} title="No cameras match these filters" message="Change the category, status or station to see other cameras." action={<Button size="sm" onClick={() => { setType('all'); setStatus('all'); setStation('') }}>Reset filters</Button>} />
        </div>
      ) : (
        <div className="cctv-grid">
          {rows.map((camera) => (
            <CameraCard
              key={camera.id}
              camera={camera}
              onOpen={setSelected}
              selected={selected?.id === camera.id}
              detectionCount={(detections || []).filter((detection) => detection.cameraId === camera.id && detection.status === 'pending').length}
            />
          ))}
        </div>
      )}

      <div className="grid-3 mt-5">
        <div className="card card-pad">
          <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}><Camera size={15} aria-hidden="true" /> CCTV coverage</h3>
          <p className="xs muted mt-2">Standard fixed and PTZ cameras at markets, transit hubs and public roads.</p>
          <p className="small strong mt-2">{(cameras || []).filter((camera) => camera.type === 'cctv').length} fixed · {(cameras || []).filter((camera) => camera.type === 'ptz').length} PTZ</p>
        </div>
        <div className="card card-pad">
          <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}><ThermometerSun size={15} aria-hidden="true" /> Thermal coverage</h3>
          <p className="xs muted mt-2">Low-light detection for riverside, dock and industrial areas.</p>
          <p className="small strong mt-2">{(cameras || []).filter((camera) => camera.type === 'thermal').length} thermal units</p>
        </div>
        <div className="card card-pad">
          <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}><WifiOff size={15} aria-hidden="true" /> Attention needed</h3>
          <p className="xs muted mt-2">Cameras without frames for more than 15 minutes are flagged for maintenance.</p>
          <p className="small strong mt-2">{(cameras || []).filter((camera) => camera.status !== 'online').length} unit(s) offline</p>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.id} · ${selected.name}` : ''}
        description={selected ? `${selected.type.toUpperCase()} · ${selected.area}` : ''}
      >
        {selected && (
          <div style={{ padding: 20 }} className="col gap-4">
            <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ position: 'relative', aspectRatio: '16 / 9', background: '#0a1220' }}>
                <CameraFeed variant={selected.feedVariant} thermal={selected.type === 'thermal'} seed={selected.id} />
                <span style={{ position: 'absolute', top: 8, left: 8 }} className="camera-label">{selected.id} · DEMO</span>
              </div>
            </div>

            <div className="row gap-2 row-wrap">
              <StatusBadge status={selected.status} />
              <span className="badge badge-neutral">{selected.type.toUpperCase()}</span>
              <span className="badge badge-neutral">{selected.resolution}</span>
              <span className="badge badge-neutral">{selected.fps} fps</span>
            </div>

            <dl className="deflist">
              <dt>Location</dt><dd>{selected.location}</dd>
              <dt>GPS</dt><dd className="mono">{selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</dd>
              <dt>Assigned station</dt><dd>{stations?.find((item) => item.id === selected.stationId)?.name}</dd>
              <dt>Stream protocol</dt><dd>{selected.protocol} · credentials server-side</dd>
              <dt>Model</dt><dd>{selected.model}</dd>
              <dt>Detections (24h)</dt><dd>{selected.detections24h}</dd>
              <dt>Last frame</dt><dd>{formatDateTime(selected.lastFrame)} ({timeAgo(selected.lastFrame)})</dd>
            </dl>

            <Button variant="primary" icon={Video} onClick={requestStream} disabled={requesting || selected.status !== 'online'} block>
              {requesting ? 'Requesting access…' : 'Request live stream access'}
            </Button>
            <p className="xs muted">
              Access is logged against your badge. Stream credentials are never displayed in this
              interface.
            </p>

            <div>
              <h3 className="section-label">Detection event history</h3>
              {selectedEvents.length === 0 ? (
                <p className="small muted mt-2">No candidate detections recorded for this camera in the demo dataset.</p>
              ) : (
                <div className="col gap-2 mt-2">
                  {selectedEvents.map((detection) => (
                    <div className="row-item" key={detection.id} style={{ padding: '8px 0' }}>
                      <span className="statcard-icon warning" style={{ width: 28, height: 28 }}><Camera size={13} aria-hidden="true" /></span>
                      <div>
                        <span className="small">{detection.person?.name} · {detection.similarity}%</span>
                        <p className="xs muted">{formatDateTime(detection.timestamp)} · {detection.caseId}</p>
                      </div>
                      <StatusBadge status={detection.status} showIcon={false} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}
