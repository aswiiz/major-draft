import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardCheck,
  Download,
  FileText,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Siren,
  UserPlus,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Timeline from '../../components/shared/Timeline'
import Portrait from '../../components/shared/Portrait'
import InteractiveMap from '../../components/shared/InteractiveMap'
import DetectionCard from '../../components/shared/DetectionCard'
import StatusBadge from '../../components/ui/StatusBadge'
import Tabs from '../../components/ui/Tabs'
import Button from '../../components/ui/Button'
import { Field, Select, Textarea } from '../../components/ui/Form'
import Modal from '../../components/ui/Modal'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { getCase, listOfficers, updateCaseStatus } from '../../services/caseService'
import { listDetections } from '../../services/detectionService'
import { useToast } from '../../lib/toast'
import { downloadFile, formatDateTime, formatDate } from '../../lib/utils'
import { RESCUE_OPS } from '../../data/mockData'

export default function PoliceCaseDetails() {
  const { caseId } = useParams()
  const toast = useToast()
  const [tab, setTab] = useState('overview')
  const [statusOpen, setStatusOpen] = useState(false)
  const [statusValues, setStatusValues] = useState({ status: '', note: '' })
  const [saving, setSaving] = useState(false)

  const { data: item, loading, error, reload } = useAsyncData(() => getCase(caseId), [caseId])
  const { data: detections } = useAsyncData(() => listDetections(), [])
  const { data: officers } = useAsyncData(() => listOfficers(), [])

  if (loading) {
    return (
      <>
        <PageHeader title="Loading case…" />
        <div className="card card-pad col gap-3">
          <Skeleton height={24} width="35%" />
          <Skeleton height={14} width="60%" />
          <Skeleton height={160} radius={10} />
        </div>
      </>
    )
  }

  if (error || !item) {
    return (
      <>
        <PageHeader title="Case unavailable" actions={<Button to="/police/cases" variant="default" icon={ArrowLeft}>Back to cases</Button>} />
        <div className="card">
          <ErrorState
            title={error?.status === 404 ? 'Case not found' : 'Could not load the case'}
            message={error?.status === 404 ? 'The reference does not exist, or it is outside your station scope.' : error?.message}
            onRetry={reload}
          />
        </div>
      </>
    )
  }

  const caseDetections = (detections || []).filter((detection) => detection.caseId === item.id)
  const rescue = RESCUE_OPS.filter((operation) => operation.caseId === item.id)

  const markers = [
    { id: 'last-seen', lat: item.lat, lng: item.lng, kind: 'last-seen', label: item.lastSeenLocation, meta: formatDateTime(item.lastSeenAt) },
    ...(item.station
      ? [{ id: item.station.id, lat: item.station.lat, lng: item.station.lng, kind: 'station', label: item.station.name, meta: item.station.phone }]
      : []),
    ...caseDetections
      .filter((detection) => detection.camera)
      .map((detection) => ({
        id: detection.id,
        lat: detection.camera.lat,
        lng: detection.camera.lng,
        kind: detection.status === 'verified' ? 'verified' : 'detection',
        label: `${detection.camera.name} · ${detection.similarity}%`,
        meta: `${detection.id} · ${detection.status}`,
      })),
  ]

  const saveStatus = async () => {
    if (!statusValues.status) {
      toast.error('Select a new status')
      return
    }
    if (statusValues.note.trim().length < 10) {
      toast.error('A status note of at least 10 characters is required')
      return
    }
    setSaving(true)
    try {
      await updateCaseStatus({ caseId: item.id, ...statusValues })
      toast.success('Case status updated', `${item.id} → ${statusValues.status}`)
      setStatusOpen(false)
      setStatusValues({ status: '', note: '' })
      reload()
    } catch (err) {
      toast.error('Update failed', err.message)
    } finally {
      setSaving(false)
    }
  }

  const exportCase = () => {
    const lines = [
      `CASE FILE ${item.id} — SENTINEL TRACE (DEMO)`,
      '',
      `Person: ${item.person?.name}, ${item.person?.age}, ${item.person?.gender}`,
      `Status: ${item.status} · Priority: ${item.priority}`,
      `Reported: ${formatDateTime(item.reportedAt)} by ${item.reporterName} (${item.reporterRelation})`,
      `Last seen: ${formatDateTime(item.lastSeenAt)} at ${item.lastSeenLocation}, ${item.lastSeenArea}`,
      `Coordinates: ${item.lat}, ${item.lng}`,
      `Station: ${item.station?.name} · Officer: ${item.officer?.rank} ${item.officer?.name} (${item.officer?.badge})`,
      `FIR: ${item.complaintNo}`,
      `Clothing: ${item.person?.clothing}`,
      `Marks: ${item.person?.identifyingMarks}`,
      `Medical: ${item.person?.medicalNotes}`,
      '',
      'CANDIDATES',
      ...caseDetections.map((d) => `- ${d.id} ${d.similarity}% ${d.camera?.id} ${formatDateTime(d.timestamp)} → ${d.status}`),
      '',
      'TIMELINE',
      ...(item.timeline || []).map((event) => `- ${formatDateTime(event.at)} ${event.title}: ${event.detail}`),
    ]
    downloadFile(`case-file-${item.id}.txt`, lines.join('\n'))
    toast.success('Case file exported')
  }

  return (
    <>
      <PageHeader
        title={`${item.person?.name}`}
        description={`${item.id} · ${item.station?.name} · reported ${formatDate(item.reportedAt)}`}
        actions={
          <>
            <Button to="/police/cases" variant="ghost" icon={ArrowLeft}>Back</Button>
            <Button variant="default" icon={Download} onClick={exportCase}>Export file</Button>
            <Button variant="primary" icon={ClipboardCheck} onClick={() => setStatusOpen(true)}>Update status</Button>
          </>
        }
      />

      <div className="case-hero mb-5">
        <div className="case-photo">
          <Portrait seed={item.person?.id} name={item.person?.name} />
        </div>
        <div className="grow">
          <div className="row gap-2 row-wrap">
            <StatusBadge status={item.status} />
            <span className={`badge ${item.priority === 'critical' ? 'badge-critical' : item.priority === 'high' ? 'badge-warning' : 'badge-neutral'}`}>
              {item.priority} priority
            </span>
            <span className="badge badge-neutral mono">{item.id}</span>
            {caseDetections.filter((d) => d.status === 'pending').length > 0 && (
              <span className="badge badge-purple">
                {caseDetections.filter((d) => d.status === 'pending').length} candidate(s) awaiting review
              </span>
            )}
          </div>
          <h2 style={{ fontSize: 'var(--fs-xl)', marginTop: 10 }}>{item.person?.name}</h2>
          <p className="small muted">{item.risk}</p>

          <div className="case-hero-meta">
            <div><span>Age / gender</span><strong>{item.person?.age} yrs · {item.person?.gender}</strong></div>
            <div><span>Last seen</span><strong>{formatDateTime(item.lastSeenAt)}</strong></div>
            <div><span>Area</span><strong>{item.lastSeenArea}</strong></div>
            <div><span>Officer</span><strong>{item.officer?.rank} {item.officer?.name}</strong></div>
            <div><span>Candidates</span><strong>{caseDetections.length}</strong></div>
            <div><span>Verified</span><strong>{caseDetections.filter((d) => d.status === 'verified').length}</strong></div>
          </div>

          <div style={{ marginTop: 14, maxWidth: 460 }}>
            <div className="between xs muted" style={{ marginBottom: 4 }}>
              <span>Investigation progress</span>
              <span>{item.progress}%</span>
            </div>
            <div className="progress"><span style={{ width: `${item.progress}%` }} /></div>
          </div>

          <div className="row gap-2 mt-3" style={{ flexWrap: 'wrap' }}>
            <Button size="sm" variant="default" icon={UserPlus} onClick={() => toast.info('Reassignment', 'Use the case list to assign a different officer.')}>
              Reassign
            </Button>
            <Button size="sm" variant="default" icon={Siren} to="/police/rescue">
              Rescue operations
            </Button>
            <Button size="sm" variant="ghost" icon={PhoneCall} href={`tel:${item.reporterPhone?.replace(/\s/g, '')}`}>
              Call reporter
            </Button>
          </div>
        </div>
      </div>

      <div className="grid-2 split-aside align-start">
        <div className="card">
          <Tabs
            tabs={[
              { id: 'overview', label: 'Overview' },
              { id: 'candidates', label: 'Candidates', count: caseDetections.length },
              { id: 'timeline', label: 'Timeline', count: item.timeline?.length },
              { id: 'reporter', label: 'Reporter' },
            ]}
            value={tab}
            onChange={setTab}
          />
          <div className="card-body">
            {tab === 'overview' && (
              <div className="col gap-5">
                <div>
                  <h3 className="section-label">Circumstances</h3>
                  <p className="small soft mt-2">{item.description}</p>
                </div>
                <div className="grid-2" style={{ gap: 20 }}>
                  <div>
                    <h3 className="section-label">Person</h3>
                    <dl className="deflist mt-3">
                      <dt>Height / weight</dt><dd>{item.person?.height} · {item.person?.weight}</dd>
                      <dt>Complexion</dt><dd>{item.person?.complexion}</dd>
                      <dt>Hair / eyes</dt><dd>{item.person?.hair} · {item.person?.eyes}</dd>
                      <dt>Clothing</dt><dd>{item.person?.clothing}</dd>
                      <dt>Identifying marks</dt><dd>{item.person?.identifyingMarks}</dd>
                      <dt>Languages</dt><dd>{item.person?.languages}</dd>
                      <dt>Medical</dt><dd>{item.person?.medicalNotes}</dd>
                    </dl>
                  </div>
                  <div>
                    <h3 className="section-label">Case</h3>
                    <dl className="deflist mt-3">
                      <dt>Station</dt><dd>{item.station?.name}</dd>
                      <dt>Officer</dt><dd>{item.officer?.rank} {item.officer?.name}</dd>
                      <dt>Badge</dt><dd className="mono">{item.officer?.badge}</dd>
                      <dt>FIR</dt><dd className="mono">{item.complaintNo}</dd>
                      <dt>Complaint date</dt><dd>{formatDate(item.complaintDate)}</dd>
                      <dt>Detections</dt><dd>{item.detections} generated · {item.verified} verified</dd>
                      <dt>Lead</dt><dd>{item.lead}</dd>
                    </dl>
                  </div>
                </div>
                {(item.updates || []).length > 0 && (
                  <div>
                    <h3 className="section-label">Investigation notes</h3>
                    <ul className="col gap-2 mt-2 small muted" style={{ paddingLeft: 16, listStyle: 'disc' }}>
                      {item.updates.map((note) => <li key={note}>{note}</li>)}
                    </ul>
                  </div>
                )}
                {rescue.length > 0 && (
                  <div>
                    <h3 className="section-label">Rescue operations</h3>
                    <div className="col gap-2 mt-2">
                      {rescue.map((operation) => (
                        <div className="row-item" key={operation.id}>
                          <span className="statcard-icon warning"><Siren size={14} aria-hidden="true" /></span>
                          <div>
                            <span className="small">{operation.team}</span>
                            <p className="xs muted">{operation.lead} · {operation.members} members</p>
                          </div>
                          <StatusBadge status={operation.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'candidates' && (
              <div className="col gap-4">
                <div className="callout callout-warning">
                  <ShieldCheck aria-hidden="true" />
                  <p className="xs">
                    Candidates are AI leads. Confirm, reject or request evidence before any location is
                    shared with the family.
                  </p>
                </div>
                {caseDetections.length === 0 ? (
                  <EmptyState title="No candidates generated" message="The engine has not produced a match above threshold for this case." />
                ) : (
                  <div className="grid-2">
                    {caseDetections.map((detection) => (
                      <DetectionCard
                        key={detection.id}
                        detection={detection}
                        compact
                        footer={
                          <Button size="sm" variant="primary" to={`/police/verify/${detection.id}`}>
                            Open in verification
                          </Button>
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'timeline' && <Timeline items={item.timeline || []} />}

            {tab === 'reporter' && (
              <div className="col gap-4">
                <dl className="deflist">
                  <dt>Name</dt><dd>{item.reporterName}</dd>
                  <dt>Relationship</dt><dd>{item.reporterRelation}</dd>
                  <dt>Phone</dt><dd>{item.reporterPhone}</dd>
                  <dt>Email</dt><dd>{item.reporterEmail}</dd>
                  <dt>Complaint</dt><dd className="mono">{item.complaintNo}</dd>
                  <dt>Filed</dt><dd>{formatDate(item.complaintDate)}</dd>
                </dl>
                <div className="callout callout-neutral">
                  <ShieldCheck aria-hidden="true" />
                  <p className="xs">
                    Reporter contact details are restricted to the assigned officer and station supervisor.
                    Every view is logged.
                  </p>
                </div>
                <Button size="sm" variant="default" icon={PhoneCall} href={`tel:${item.reporterPhone?.replace(/\s/g, '')}`}>
                  Call reporter
                </Button>
              </div>
            )}
          </div>
        </div>

        <aside className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><MapPin aria-hidden="true" /> Case geography</h2>
                <p className="card-sub">Exact coordinates · officer view</p>
              </div>
            </div>
            <div style={{ padding: 12 }}>
              <InteractiveMap height={280} markers={markers} theme="dark" />
            </div>
            <div className="card-foot">
              <span className="mono xs">{item.lat.toFixed(5)}, {item.lng.toFixed(5)}</span>
              <Link to="/police/map" className="xs">Full map</Link>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <FileText size={15} aria-hidden="true" /> Complaint record
            </h3>
            <dl className="deflist mt-3">
              <dt>FIR / complaint</dt><dd className="mono">{item.complaintNo}</dd>
              <dt>Registered</dt><dd>{formatDate(item.complaintDate)}</dd>
              <dt>Station</dt><dd>{item.station?.name}</dd>
              <dt>Station phone</dt><dd>{item.station?.phone}</dd>
            </dl>
          </div>

          <div className="callout">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">
              Biometric data on this page is restricted. Do not screenshot or forward candidate imagery
              outside the investigation.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Update investigation status"
        description={`${item.id} · changes are written to the case timeline and audit log.`}
        footer={
          <>
            <Button variant="default" onClick={() => setStatusOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={saveStatus} disabled={saving}>
              {saving ? 'Saving…' : 'Save status'}
            </Button>
          </>
        }
      >
        <div className="col gap-4">
          <Field label="New status" htmlFor="case-status" required>
            <Select
              id="case-status"
              value={statusValues.status}
              onChange={(event) => setStatusValues({ ...statusValues, status: event.target.value })}
            >
              <option value="">Select status</option>
              <option value="active">Active search</option>
              <option value="investigating">Investigating</option>
              <option value="possible_match">Possible match</option>
              <option value="resolved">Resolved</option>
            </Select>
          </Field>
          <Field label="Status note" htmlFor="case-note" required hint="Minimum 10 characters. Visible to the family account.">
            <Textarea
              id="case-note"
              rows={3}
              value={statusValues.note}
              onChange={(event) => setStatusValues({ ...statusValues, note: event.target.value })}
              placeholder="What changed and what happens next?"
            />
          </Field>
          <div className="callout callout-neutral">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">Officers available at this station: {(officers || []).length}. Changes are attributed to your badge.</p>
          </div>
        </div>
      </Modal>
    </>
  )
}
