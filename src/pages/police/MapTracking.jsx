import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Radar, ShieldCheck } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import InteractiveMap from '../../components/shared/InteractiveMap'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import { Field, Input, Select } from '../../components/ui/Form'
import { EmptyState } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { listCases, listStations } from '../../services/caseService'
import { listCameras, listDetections } from '../../services/detectionService'
import { formatDateTime } from '../../lib/utils'

const LAYERS = [
  { id: 'camera', label: 'Cameras', color: '#2563eb' },
  { id: 'last-seen', label: 'Last seen', color: '#f59e0b' },
  { id: 'detection', label: 'Possible detections', color: '#ea580c' },
  { id: 'verified', label: 'Verified sightings', color: '#16a34a' },
  { id: 'station', label: 'Stations', color: '#14243d' },
]

export default function MapTracking() {
  const { data: cases } = useAsyncData(() => listCases(), [])
  const { data: cameras } = useAsyncData(() => listCameras(), [])
  const { data: detections } = useAsyncData(() => listDetections(), [])
  const { data: stations } = useAsyncData(() => listStations(), [])

  const [layers, setLayers] = useState(LAYERS.map((layer) => layer.id))
  const [caseFilter, setCaseFilter] = useState('')
  const [date, setDate] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const markers = useMemo(() => {
    const all = []

    if (layers.includes('camera')) {
      ;(cameras || []).forEach((camera) => {
        all.push({
          id: camera.id,
          lat: camera.lat,
          lng: camera.lng,
          kind: 'camera',
          label: `${camera.id} · ${camera.name}`,
          meta: `${camera.status} · ${camera.area}`,
          detail: { type: 'Camera', status: camera.status, area: camera.area, extra: camera.location },
        })
      })
    }

    ;(cases || [])
      .filter((item) => !caseFilter || item.id === caseFilter)
      .forEach((item) => {
        if (layers.includes('last-seen')) {
          all.push({
            id: `case-${item.id}`,
            lat: item.lat,
            lng: item.lng,
            kind: 'last-seen',
            label: `${item.person?.name} · last seen`,
            meta: `${item.id} · ${formatDateTime(item.lastSeenAt)}`,
            detail: {
              type: 'Last seen',
              status: item.status,
              area: item.lastSeenArea,
              extra: item.lastSeenLocation,
              href: `/police/cases/${item.id}`,
            },
          })
        }
      })

    ;(detections || [])
      .filter((detection) => !caseFilter || detection.caseId === caseFilter)
      .filter((detection) => !date || detection.timestamp.slice(0, 10) === date)
      .forEach((detection) => {
        const kind = detection.status === 'verified' ? 'verified' : 'detection'
        if (!layers.includes(kind)) return
        all.push({
          id: detection.id,
          lat: detection.camera?.lat,
          lng: detection.camera?.lng,
          kind,
          label: `${detection.person?.name} · ${detection.similarity}%`,
          meta: `${detection.camera?.id} · ${formatDateTime(detection.timestamp)}`,
          detail: {
            type: kind === 'verified' ? 'Verified sighting' : 'Possible detection',
            status: detection.status,
            area: detection.camera?.area,
            extra: `${detection.camera?.name} · ${formatDateTime(detection.timestamp)}`,
            href: `/police/verify/${detection.id}`,
          },
        })
      })

    if (layers.includes('station')) {
      ;(stations || []).forEach((station) => {
        all.push({
          id: station.id,
          lat: station.lat,
          lng: station.lng,
          kind: 'station',
          label: station.name,
          meta: `${station.code} · ${station.phone}`,
          detail: { type: 'Police station', status: station.status, area: station.area, extra: station.address },
        })
      })
    }

    return all.filter((marker) => marker.lat != null && marker.lng != null)
  }, [layers, cameras, cases, detections, stations, caseFilter, date])

  const selected = markers.find((marker) => marker.id === selectedId)
  const filteredDetections = (detections || [])
    .filter((detection) => !caseFilter || detection.caseId === caseFilter)
    .filter((detection) => !date || detection.timestamp.slice(0, 10) === date)

  const toggleLayer = (id) =>
    setLayers((current) => (current.includes(id) ? current.filter((layer) => layer !== id) : [...current, id]))

  return (
    <>
      <PageHeader
        title="Map tracking"
        description="Camera coverage, last-seen pins, candidate detections and station locations on one operational map."
        actions={<Button to="/police/cctv" variant="default" icon={Radar}>Camera grid</Button>}
      />

      <div className="card mb-4">
        <div className="toolbar">
          <Field label="" htmlFor="map-case" className="grow">
            <Select id="map-case" value={caseFilter} onChange={(event) => setCaseFilter(event.target.value)}>
              <option value="">All cases</option>
              {(cases || []).map((item) => (
                <option key={item.id} value={item.id}>{item.id} · {item.person?.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="" htmlFor="map-date">
            <Input id="map-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Filter by detection date" />
          </Field>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setCaseFilter('')
              setDate('')
              setLayers(LAYERS.map((layer) => layer.id))
            }}
          >
            Reset filters
          </Button>
          <div className="grow" />
          <span className="xs muted">{markers.length} marker(s)</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '10px 16px', borderTop: '1px solid var(--border)' }}>
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              className={`chip ${layers.includes(layer.id) ? 'active' : ''}`}
              aria-pressed={layers.includes(layer.id)}
              onClick={() => toggleLayer(layer.id)}
            >
              <span className="dot" style={{ background: layer.color }} />
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2 split-aside align-start">
        <div className="card" style={{ overflow: 'hidden' }}>
          <InteractiveMap
            height={520}
            markers={markers}
            theme="dark"
            selectedId={selectedId}
            onMarkerClick={(marker) => setSelectedId(marker.id === selectedId ? null : marker.id)}
            legendItems={LAYERS.map((layer) => ({ kind: layer.id, label: layer.label, color: layer.color }))}
            ariaLabel="Operational tracking map"
          />
          <div className="card-foot">
            <span>Demonstration map · coordinates are synthetic</span>
            <span className="xs">Pan and zoom with the controls</span>
          </div>
        </div>

        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><MapPin aria-hidden="true" /> Selected marker</h2>
                <p className="card-sub">Click any marker on the map</p>
              </div>
            </div>
            <div className="card-body">
              {selected ? (
                <div className="col gap-3">
                  <div>
                    <h3 style={{ fontSize: 'var(--fs-base)' }}>{selected.label}</h3>
                    <p className="xs muted mono">{selected.meta}</p>
                  </div>
                  <dl className="deflist">
                    <dt>Type</dt><dd>{selected.detail.type}</dd>
                    <dt>Status</dt>
                    <dd><StatusBadge status={selected.detail.status} /></dd>
                    <dt>Area</dt><dd>{selected.detail.area}</dd>
                    <dt>Detail</dt><dd>{selected.detail.extra}</dd>
                  </dl>
                  {selected.detail.href && (
                    <Button size="sm" variant="primary" to={selected.detail.href}>Open record</Button>
                  )}
                </div>
              ) : (
                <p className="small muted">
                  Select a camera, last-seen pin, candidate detection or station to inspect its details.
                </p>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><ShieldCheck aria-hidden="true" /> Detections in view</h2>
                <p className="card-sub">{caseFilter ? caseFilter : 'All cases'}{date ? ` · ${date}` : ''}</p>
              </div>
            </div>
            <div className="card-body" style={{ padding: 0, maxHeight: 320, overflowY: 'auto' }}>
              {filteredDetections.length === 0 ? (
                <EmptyState title="No detections for this filter" message="Try a different date or case." />
              ) : (
                filteredDetections.map((detection) => (
                  <Link
                    key={detection.id}
                    to={`/police/verify/${detection.id}`}
                    className="row-item"
                    style={{ color: 'inherit', textDecoration: 'none' }}
                    onClick={() => setSelectedId(detection.id)}
                  >
                    <span className={`notif-icon ${detection.status === 'verified' ? 'success' : 'warning'}`} style={{ width: 28, height: 28 }}>
                      <MapPin size={13} aria-hidden="true" />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <span className="small">{detection.camera?.name}</span>
                      <p className="xs muted">{formatDateTime(detection.timestamp)}</p>
                    </div>
                    <span className="xs mono">{detection.similarity}%</span>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="callout callout-warning">
            <Radar aria-hidden="true" />
            <p className="xs">
              Possible detections are unverified leads. Do not dispatch a team on an unverified marker —
              confirm it in the verification workspace first.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
