import { useEffect, useMemo, useState } from 'react'
import { Camera, CameraOff, Lock, Plus, Settings2, Wifi } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import DataTable from '../../components/shared/DataTable'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import StatusBadge from '../../components/ui/StatusBadge'
import SearchBar from '../../components/shared/SearchBar'
import { Field, Input, Select, Textarea } from '../../components/ui/Form'
import { EmptyState, SearchEmpty } from '../../components/ui/Feedback'
import { useAsyncData, useDebounced } from '../../hooks'
import { listCameras, registerCamera, updateCamera } from '../../services/adminService'
import { listStations } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { formatDateTime, includesQuery, timeAgo } from '../../lib/utils'

const BLANK = {
  name: '',
  type: 'cctv',
  location: '',
  lat: '',
  lng: '',
  stationId: '',
  protocol: 'RTSP',
  resolution: '1080p',
  fps: '25',
  streamPath: '',
}

export default function CameraManagement() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listCameras(), [])
  const { data: stations } = useAsyncData(() => listStations(), [])
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 200)
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (data) setRows(data)
  }, [data])

  const filtered = useMemo(
    () =>
      rows
        .filter((camera) => includesQuery(camera, ['id', 'name', 'location', 'area'], debounced))
        .filter((camera) => (type ? camera.type === type : true))
        .filter((camera) => (status ? camera.status === status : true)),
    [rows, debounced, type, status],
  )

  const addCamera = async () => {
    const next = {}
    if (form.name.trim().length < 3) next.name = 'Enter a camera name.'
    if (!form.location.trim()) next.location = 'Location description is required.'
    if (!form.stationId) next.stationId = 'Assign a station.'
    if (!form.lat || Number.isNaN(Number(form.lat))) next.lat = 'Enter a valid latitude.'
    if (!form.lng || Number.isNaN(Number(form.lng))) next.lng = 'Enter a valid longitude.'
    if (!form.streamPath.trim()) next.streamPath = 'Enter the stream path reference.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    try {
      const created = await registerCamera({
        name: form.name,
        type: form.type,
        location: form.location,
        lat: Number(form.lat),
        lng: Number(form.lng),
        stationId: form.stationId,
        protocol: form.protocol,
        resolution: form.resolution,
        fps: Number(form.fps),
        area: stations?.find((station) => station.id === form.stationId)?.area,
        detections24h: 0,
        model: form.type === 'thermal' ? 'ST-Thermal v1.8' : 'ST-Face v3.2',
        feedVariant: 'road',
      })
      setRows((current) => [{ ...created, status: 'provisioning' }, ...current])
      setAddOpen(false)
      setForm(BLANK)
      toast.success('Camera registered', `${created.id} is provisioning. Stream credentials are stored server-side.`)
    } catch (err) {
      toast.error('Registration failed', err.message)
    } finally {
      setSaving(false)
    }
  }

  const saveCamera = async () => {
    setSaving(true)
    try {
      await updateCamera({ cameraId: selected.id, changes: { name: selected.name, status: selected.status, resolution: selected.resolution } })
      setRows((current) => current.map((camera) => (camera.id === selected.id ? { ...camera, ...selected } : camera)))
      toast.success('Camera updated', 'Configuration change recorded in the audit log.')
      setSelected(null)
    } catch (err) {
      toast.error('Update failed', err.message)
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    {
      key: 'id',
      label: 'Camera',
      sortable: true,
      render: (row) => (
        <div>
          <span className="strong mono" style={{ display: 'block', color: 'var(--text)' }}>{row.id}</span>
          <span className="xs muted">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      sortable: true,
      render: (row) => <span className={`badge ${row.type === 'thermal' ? 'badge-purple' : 'badge-info'}`}>{row.type.toUpperCase()}</span>,
    },
    {
      key: 'location',
      label: 'Location',
      render: (row) => (
        <div>
          <span className="small">{row.location}</span>
          <p className="xs muted mono">{row.lat.toFixed(4)}, {row.lng.toFixed(4)}</p>
        </div>
      ),
    },
    {
      key: 'stationId',
      label: 'Station',
      render: (row) => <span className="small">{stations?.find((station) => station.id === row.stationId)?.code || row.stationId}</span>,
    },
    { key: 'protocol', label: 'Stream', render: (row) => <div><span className="small">{row.protocol}</span><p className="xs muted">{row.resolution} · {row.fps} fps</p></div> },
    { key: 'status', label: 'Status', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'lastFrame',
      label: 'Last frame',
      render: (row) => <span className="xs muted">{timeAgo(row.lastFrame)}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Button size="sm" variant="ghost" icon={Settings2} onClick={() => setSelected({ ...row })}>Configure</Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Camera management"
        description="Register cameras, assign stations and monitor connection health. Stream credentials are never displayed."
        actions={<Button variant="primary" icon={Plus} onClick={() => { setForm(BLANK); setErrors({}); setAddOpen(true) }}>Register camera</Button>}
      />

      <div className="grid-4 mb-5">
        <StatCard label="Total cameras" value={rows.length} icon={Camera} tone="info" foot="Registered devices" />
        <StatCard label="Online" value={rows.filter((camera) => camera.status === 'online').length} icon={Wifi} tone="success" foot="Streaming normally" />
        <StatCard label="Offline" value={rows.filter((camera) => camera.status === 'offline').length} icon={CameraOff} tone="critical" foot="No frames received" />
        <StatCard label="Maintenance" value={rows.filter((camera) => camera.status === 'maintenance').length} icon={Settings2} tone="warning" foot="Scheduled service" />
      </div>

      <div className="callout callout-neutral mb-5">
        <Lock aria-hidden="true" />
        <p>
          <strong>Stream security.</strong> Camera credentials are held in the server-side secret store and
          are never returned by the API or rendered in this interface. Stream access is issued per view,
          time-limited and logged against the requesting officer or administrator.
        </p>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search camera ID, name or location…" label="Search cameras" id="admin-camera-search" />
          <div className="row gap-2" style={{ marginLeft: 'auto' }}>
            <select className="select" style={{ width: 'auto' }} value={type} onChange={(event) => setType(event.target.value)} aria-label="Filter camera type">
              <option value="">All types</option>
              <option value="cctv">CCTV</option>
              <option value="ptz">PTZ</option>
              <option value="thermal">Thermal</option>
            </select>
            <select className="select" style={{ width: 'auto' }} value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter camera status">
              <option value="">All statuses</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="maintenance">Maintenance</option>
            </select>
            <Button size="sm" variant="ghost" onClick={() => { setQuery(''); setType(''); setStatus('') }}>Reset</Button>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          loading={loading}
          error={error}
          onRetry={reload}
          caption="Registered cameras"
          emptyState={
            debounced || type || status ? (
              <SearchEmpty query={debounced || 'filters'} onClear={() => { setQuery(''); setType(''); setStatus('') }} />
            ) : (
              <EmptyState icon={Camera} title="No cameras registered" message="Register a camera to start detection coverage." />
            )
          }
        />
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register camera"
        description="Camera details are validated before the stream is enabled."
        size="lg"
        footer={
          <>
            <Button variant="default" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={Plus} onClick={addCamera} disabled={saving}>
              {saving ? 'Registering…' : 'Register camera'}
            </Button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Camera name" htmlFor="cam-name" required error={errors.name} className="span-2">
            <Input id="cam-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} error={errors.name} placeholder="e.g. Central Market — Gate 3" />
          </Field>
          <Field label="Camera type" htmlFor="cam-type" required>
            <Select id="cam-type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="cctv">CCTV (fixed)</option>
              <option value="ptz">PTZ</option>
              <option value="thermal">Thermal</option>
            </Select>
          </Field>
          <Field label="Assigned station" htmlFor="cam-station" required error={errors.stationId}>
            <Select id="cam-station" value={form.stationId} onChange={(event) => setForm({ ...form, stationId: event.target.value })} error={errors.stationId}>
              <option value="">Select station</option>
              {(stations || []).map((station) => (
                <option key={station.id} value={station.id}>{station.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Location description" htmlFor="cam-location" required error={errors.location} className="span-2">
            <Input id="cam-location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} error={errors.location} placeholder="Street, landmark, gate" />
          </Field>
          <Field label="Latitude" htmlFor="cam-lat" required error={errors.lat}>
            <Input id="cam-lat" value={form.lat} onChange={(event) => setForm({ ...form, lat: event.target.value })} error={errors.lat} placeholder="12.9705" />
          </Field>
          <Field label="Longitude" htmlFor="cam-lng" required error={errors.lng}>
            <Input id="cam-lng" value={form.lng} onChange={(event) => setForm({ ...form, lng: event.target.value })} error={errors.lng} placeholder="77.5961" />
          </Field>
          <Field label="Stream protocol" htmlFor="cam-protocol" required>
            <Select id="cam-protocol" value={form.protocol} onChange={(event) => setForm({ ...form, protocol: event.target.value })}>
              <option>RTSP</option>
              <option>ONVIF</option>
              <option>HLS</option>
            </Select>
          </Field>
          <Field label="Resolution" htmlFor="cam-resolution" required>
            <Select id="cam-resolution" value={form.resolution} onChange={(event) => setForm({ ...form, resolution: event.target.value })}>
              <option>720p</option>
              <option>1080p</option>
              <option>4K</option>
              <option>640p thermal</option>
            </Select>
          </Field>
          <Field label="Frames per second" htmlFor="cam-fps">
            <Input id="cam-fps" type="number" min="5" max="60" value={form.fps} onChange={(event) => setForm({ ...form, fps: event.target.value })} />
          </Field>
          <Field
            label="Stream path reference"
            htmlFor="cam-stream"
            required
            error={errors.streamPath}
            hint="A reference stored server-side — never a password."
          >
            <Input id="cam-stream" value={form.streamPath} onChange={(event) => setForm({ ...form, streamPath: event.target.value })} error={errors.streamPath} placeholder="cameras/central-market-gate3" />
          </Field>
          <Field label="Provisioning note" htmlFor="cam-note" className="span-2">
            <Textarea id="cam-note" rows={2} placeholder="Optional note for the network team" />
          </Field>
          <div className="callout callout-warning span-2">
            <Lock aria-hidden="true" />
            <p className="xs">
              Do not paste camera passwords or stream tokens into this form. Credentials must be entered
              into the server-side secret store by an authorised operator.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Configure camera"
        description={selected ? `${selected.id} · ${selected.name}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setSelected(null)}>Cancel</Button>
            <Button variant="primary" onClick={saveCamera} disabled={saving}>{saving ? 'Saving…' : 'Save configuration'}</Button>
          </>
        }
      >
        {selected && (
          <div className="col gap-4">
            <div className="form-grid">
              <Field label="Camera name" htmlFor="edit-cam-name" className="span-2">
                <Input id="edit-cam-name" value={selected.name} onChange={(event) => setSelected({ ...selected, name: event.target.value })} />
              </Field>
              <Field label="Connection status" htmlFor="edit-cam-status">
                <Select id="edit-cam-status" value={selected.status} onChange={(event) => setSelected({ ...selected, status: event.target.value })}>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="maintenance">Maintenance</option>
                </Select>
              </Field>
              <Field label="Resolution" htmlFor="edit-cam-resolution">
                <Select id="edit-cam-resolution" value={selected.resolution} onChange={(event) => setSelected({ ...selected, resolution: event.target.value })}>
                  <option>720p</option>
                  <option>1080p</option>
                  <option>4K</option>
                  <option>640p thermal</option>
                </Select>
              </Field>
            </div>
            <dl className="deflist">
              <dt>Camera ID</dt><dd className="mono">{selected.id}</dd>
              <dt>Type</dt><dd>{selected.type.toUpperCase()} · {selected.protocol}</dd>
              <dt>Location</dt><dd>{selected.location}</dd>
              <dt>GPS</dt><dd className="mono">{selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</dd>
              <dt>Assigned station</dt><dd>{stations?.find((station) => station.id === selected.stationId)?.name}</dd>
              <dt>Model</dt><dd>{selected.model}</dd>
              <dt>Detections (24h)</dt><dd>{selected.detections24h}</dd>
              <dt>Last frame</dt><dd>{formatDateTime(selected.lastFrame)}</dd>
            </dl>
            <div className="callout callout-neutral">
              <Lock aria-hidden="true" />
              <p className="xs">
                Stream configuration and credentials are managed server-side. This interface cannot read
                or display them.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
