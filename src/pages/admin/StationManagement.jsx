import { useMemo, useState } from 'react'
import { Building2, MapPin, PhoneCall, Plus, ShieldCheck, Users } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import Modal from '../../components/ui/Modal'
import InteractiveMap from '../../components/shared/InteractiveMap'
import { Field, Input, Select } from '../../components/ui/Form'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import SearchBar from '../../components/shared/SearchBar'
import { useAsyncData, useDebounced } from '../../hooks'
import { listStationDirectory } from '../../services/adminService'
import { listOfficers } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { includesQuery } from '../../lib/utils'

export default function StationManagement() {
  const toast = useToast()
  const { data: stations, loading, error, reload } = useAsyncData(() => listStationDirectory(), [])
  const { data: officers } = useAsyncData(() => listOfficers(), [])
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 200)
  const [selected, setSelected] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', code: '', area: '', phone: '', commander: '' })

  const rows = useMemo(
    () => (stations || []).filter((station) => includesQuery(station, ['name', 'code', 'area', 'commander'], debounced)),
    [stations, debounced],
  )

  const markers = (rows || []).map((station) => ({
    id: station.id,
    lat: station.lat,
    lng: station.lng,
    kind: 'station',
    label: station.name,
    meta: `${station.code} · ${station.openCases} open cases`,
  }))

  const saveStation = async () => {
    if (form.name.trim().length < 4 || !form.code.trim() || !form.area.trim()) {
      toast.error('Complete the required fields', 'Name, code and area are required.')
      return
    }
    setAddOpen(false)
    toast.success('Station added', `${form.name} is now available for case routing and camera assignment.`)
    setForm({ name: '', code: '', area: '', phone: '', commander: '' })
  }

  return (
    <>
      <PageHeader
        title="Police station management"
        description="Stations define case routing, camera assignment and officer scope."
        actions={<Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>Add station</Button>}
      />

      <div className="grid-4 mb-5">
        <div className="statcard">
          <span className="statcard-label">Stations</span>
          <span className="statcard-value">{(stations || []).length}</span>
          <span className="statcard-foot">Operational units</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Officers</span>
          <span className="statcard-value">{(officers || []).length}</span>
          <span className="statcard-foot">Across all stations</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Open cases</span>
          <span className="statcard-value">{(stations || []).reduce((total, station) => total + station.openCases, 0)}</span>
          <span className="statcard-foot">Assigned caseload</span>
        </div>
        <div className="statcard">
          <span className="statcard-label">Limited service</span>
          <span className="statcard-value">{(stations || []).filter((station) => station.status !== 'operational').length}</span>
          <span className="statcard-foot">Coverage warnings</span>
        </div>
      </div>

      <div className="grid-2 split-aside align-start mb-5">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Building2 aria-hidden="true" /> Stations</h2>
              <p className="card-sub">Open a station to edit coverage and command details</p>
            </div>
            <SearchBar value={query} onChange={setQuery} placeholder="Search stations…" label="Search stations" id="station-search" />
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {loading ? (
              <div style={{ padding: 20 }} className="col gap-3">
                <Skeleton height={70} radius={8} />
                <Skeleton height={70} radius={8} />
                <Skeleton height={70} radius={8} />
              </div>
            ) : error ? (
              <ErrorState message={error.message} onRetry={reload} />
            ) : (
              rows.map((station) => (
                <div className="row-item" key={station.id} style={{ alignItems: 'flex-start', padding: '14px 16px' }}>
                  <span className="statcard-icon info" style={{ width: 36, height: 36 }}><Building2 size={16} aria-hidden="true" /></span>
                  <div style={{ minWidth: 0 }}>
                    <div className="row gap-2 row-wrap">
                      <span className="strong" style={{ color: 'var(--text)' }}>{station.name}</span>
                      <span className="badge badge-neutral mono">{station.code}</span>
                      <StatusBadge status={station.status} />
                    </div>
                    <p className="xs muted mt-1">{station.address}</p>
                    <div className="row gap-3 xs muted mt-1" style={{ flexWrap: 'wrap' }}>
                      <span><Users size={11} aria-hidden="true" style={{ display: 'inline', marginRight: 3 }} />{station.officers} officers</span>
                      <span>{station.openCases} open cases</span>
                      <span><PhoneCall size={11} aria-hidden="true" style={{ display: 'inline', marginRight: 3 }} />{station.phone}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setSelected(station)}>Manage</Button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><MapPin aria-hidden="true" /> Station coverage</h2>
              <p className="card-sub">All registered stations</p>
            </div>
          </div>
          <div style={{ padding: 12 }}>
            {loading ? <Skeleton height={330} radius={10} /> : <InteractiveMap height={330} markers={markers} onMarkerClick={(marker) => setSelected(rows.find((station) => station.id === marker.id))} />}
          </div>
          <div className="card-foot">
            <span>{(stations || []).length} stations in the demo dataset</span>
            <span className="xs">Synthetic coordinates</span>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Manage station"
        description={selected ? `${selected.name} · ${selected.code}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setSelected(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                toast.success('Station updated', 'Coverage changes are recorded in the audit log.')
                setSelected(null)
              }}
            >
              Save changes
            </Button>
          </>
        }
      >
        {selected && (
          <div className="col gap-4">
            <div className="form-grid">
              <Field label="Station name" htmlFor="st-name" required>
                <Input id="st-name" defaultValue={selected.name} />
              </Field>
              <Field label="Station code" htmlFor="st-code" required>
                <Input id="st-code" defaultValue={selected.code} />
              </Field>
              <Field label="Commander" htmlFor="st-commander">
                <Input id="st-commander" defaultValue={selected.commander} />
              </Field>
              <Field label="Control room phone" htmlFor="st-phone">
                <Input id="st-phone" defaultValue={selected.phone} />
              </Field>
              <Field label="Service status" htmlFor="st-status" className="span-2">
                <Select id="st-status" defaultValue={selected.status}>
                  <option value="operational">Operational</option>
                  <option value="limited">Limited service</option>
                </Select>
              </Field>
            </div>
            <dl className="deflist">
              <dt>Address</dt><dd>{selected.address}</dd>
              <dt>GPS</dt><dd className="mono">{selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</dd>
              <dt>Officers</dt><dd>{selected.officers}</dd>
              <dt>Open cases</dt><dd>{selected.openCases}</dd>
            </dl>
            <div className="callout callout-neutral">
              <ShieldCheck aria-hidden="true" />
              <p className="xs">Changing a station’s coverage does not reassign existing cases. Case reassignment is handled per case.</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add police station"
        description="New stations become available for case routing immediately."
        footer={
          <>
            <Button variant="default" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={saveStation}>Create station</Button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Station name" htmlFor="new-st-name" required className="span-2">
            <Input id="new-st-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Southfield Police Station" />
          </Field>
          <Field label="Station code" htmlFor="new-st-code" required>
            <Input id="new-st-code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="SFP-06" />
          </Field>
          <Field label="Area / zone" htmlFor="new-st-area" required>
            <Input id="new-st-area" value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} placeholder="Southfield" />
          </Field>
          <Field label="Control room phone" htmlFor="new-st-phone">
            <Input id="new-st-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 80 2200 1600" />
          </Field>
          <Field label="Commander" htmlFor="new-st-commander">
            <Input id="new-st-commander" value={form.commander} onChange={(event) => setForm({ ...form, commander: event.target.value })} placeholder="Officer name" />
          </Field>
        </div>
      </Modal>
    </>
  )
}
