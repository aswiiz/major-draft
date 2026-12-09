import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  MapPin,
  PhoneCall,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Timeline from '../../components/shared/Timeline'
import Portrait from '../../components/shared/Portrait'
import InteractiveMap from '../../components/shared/InteractiveMap'
import StatusBadge from '../../components/ui/StatusBadge'
import Tabs from '../../components/ui/Tabs'
import Button from '../../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { getCase } from '../../services/caseService'
import { listDetections } from '../../services/detectionService'
import { formatDate, formatDateTime, downloadFile } from '../../lib/utils'

const REPORTER_ID = 'USR-1042'

export default function ReportDetails() {
  const { caseId } = useParams()
  const [tab, setTab] = useState('overview')
  const { data: item, loading, error, reload } = useAsyncData(() => getCase(caseId), [caseId])
  const { data: detections } = useAsyncData(() => listDetections(), [])

  if (loading) {
    return (
      <>
        <PageHeader title="Loading case file…" />
        <div className="card card-pad col gap-3">
          <Skeleton height={22} width="40%" />
          <Skeleton height={14} width="70%" />
          <Skeleton height={140} radius={10} />
        </div>
      </>
    )
  }

  if (error || !item) {
    return (
      <>
        <PageHeader title="Case unavailable" actions={<Button to="/family/reports" variant="default" icon={ArrowLeft}>Back to reports</Button>} />
        <div className="card">
          <ErrorState
            title={error?.status === 404 ? 'Case not found or not authorised' : 'Could not load this case'}
            message={
              error?.status === 404
                ? 'This reference does not exist, or it belongs to another family account. Reports are only visible to the account that filed them.'
                : error?.message
            }
            onRetry={reload}
          />
        </div>
      </>
    )
  }

  /* Family access control: only the reporting account may view this case. */
  if (item.reporterId !== REPORTER_ID) {
    return (
      <>
        <PageHeader title="Access restricted" actions={<Button to="/family/reports" variant="default" icon={ArrowLeft}>Back to reports</Button>} />
        <div className="card">
          <EmptyState
            icon={Lock}
            title="This case belongs to another account"
            message="Case files are scoped to the reporting family. If you believe you should have access, contact the investigating station."
          />
        </div>
      </>
    )
  }

  const caseDetections = (detections || []).filter((detection) => detection.caseId === item.id)
  const pinned = [
    { id: 'last-seen', lat: item.lat, lng: item.lng, kind: 'last-seen', label: item.lastSeenLocation, meta: `Last seen ${formatDate(item.lastSeenAt)}` },
    ...(item.station
      ? [{ id: item.station.id, lat: item.station.lat, lng: item.station.lng, kind: 'station', label: item.station.name, meta: item.station.phone }]
      : []),
    ...caseDetections
      .filter((detection) => detection.status === 'verified' && detection.camera)
      .map((detection) => ({
        id: detection.id,
        lat: detection.camera.lat,
        lng: detection.camera.lng,
        kind: 'verified',
        label: `Verified sighting · ${detection.camera.name}`,
        meta: formatDateTime(detection.timestamp),
      })),
  ]

  const downloadSummary = () => {
    const lines = [
      `SENTINEL TRACE — CASE SUMMARY ${item.id}`,
      'Demo build — not an official police document',
      '',
      `Missing person: ${item.person?.name}, ${item.person?.age} yrs, ${item.person?.gender}`,
      `Status: ${item.status}`,
      `Reported: ${formatDateTime(item.reportedAt)}`,
      `Last seen: ${formatDateTime(item.lastSeenAt)} — ${item.lastSeenLocation} (${item.lastSeenArea})`,
      `Description: ${item.description}`,
      `Station: ${item.station?.name} · ${item.station?.phone}`,
      `Investigating officer: ${item.officer?.rank} ${item.officer?.name} (${item.officer?.badge})`,
      `Complaint: ${item.complaintNo}`,
      '',
      'TIMELINE',
      ...(item.timeline || []).map((event) => `- ${formatDateTime(event.at)} · ${event.title} — ${event.detail}`),
      '',
      `Verified sightings: ${caseDetections.filter((d) => d.status === 'verified').length}`,
      `Candidates under review: ${caseDetections.filter((d) => d.status === 'pending').length}`,
    ]
    downloadFile(`case-${item.id}.txt`, lines.join('\n'))
  }

  return (
    <>
      <PageHeader
        title={`Case ${item.id}`}
        description={`Reported ${formatDate(item.reportedAt)} · ${item.lastSeenArea}`}
        actions={
          <>
            <Button to="/family/reports" variant="ghost" icon={ArrowLeft}>Back</Button>
            <Button variant="default" icon={Download} onClick={downloadSummary}>Download summary</Button>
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
          </div>
          <h2 style={{ fontSize: 'var(--fs-xl)', marginTop: 10 }}>{item.person?.name}</h2>
          <p className="small muted">{item.risk}</p>

          <div className="case-hero-meta">
            <div>
              <span>Age / gender</span>
              <strong>{item.person?.age} yrs · {item.person?.gender}</strong>
            </div>
            <div>
              <span>Last seen</span>
              <strong>{formatDateTime(item.lastSeenAt)}</strong>
            </div>
            <div>
              <span>Area</span>
              <strong>{item.lastSeenArea}</strong>
            </div>
            <div>
              <span>Investigating officer</span>
              <strong>{item.officer ? `${item.officer.rank} ${item.officer.name}` : 'Awaiting assignment'}</strong>
            </div>
            <div>
              <span>Verified sightings</span>
              <strong>{caseDetections.filter((d) => d.status === 'verified').length}</strong>
            </div>
          </div>

          <div style={{ marginTop: 16, maxWidth: 420 }}>
            <div className="between xs muted" style={{ marginBottom: 4 }}>
              <span>Investigation progress</span>
              <span>{item.progress}%</span>
            </div>
            <div className="progress"><span style={{ width: `${item.progress}%` }} /></div>
          </div>
        </div>
      </div>

      <div className="grid-2 split-aside align-start">
        <div className="card">
          <Tabs
            tabs={[
              { id: 'overview', label: 'Overview' },
              { id: 'timeline', label: 'Case timeline', count: item.timeline?.length },
              { id: 'updates', label: 'Detection updates', count: caseDetections.length },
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
                <div>
                  <h3 className="section-label">Report information</h3>
                  <dl className="deflist mt-3">
                    <dt>Case reference</dt>
                    <dd className="mono">{item.id}</dd>
                    <dt>Reported on</dt>
                    <dd>{formatDateTime(item.reportedAt)}</dd>
                    <dt>Last seen</dt>
                    <dd>{formatDateTime(item.lastSeenAt)}</dd>
                    <dt>Last seen location</dt>
                    <dd>{item.lastSeenLocation}</dd>
                    <dt>Area</dt>
                    <dd>{item.lastSeenArea}</dd>
                    <dt>Complaint / FIR</dt>
                    <dd className="mono">{item.complaintNo}</dd>
                    <dt>Police station</dt>
                    <dd>{item.station?.name}</dd>
                    <dt>Status</dt>
                    <dd><StatusBadge status={item.status} /></dd>
                  </dl>
                </div>
                <div>
                  <h3 className="section-label">Person description</h3>
                  <dl className="deflist mt-3">
                    <dt>Height / weight</dt>
                    <dd>{item.person?.height} · {item.person?.weight}</dd>
                    <dt>Complexion</dt>
                    <dd>{item.person?.complexion}</dd>
                    <dt>Hair / eyes</dt>
                    <dd>{item.person?.hair} · {item.person?.eyes}</dd>
                    <dt>Clothing</dt>
                    <dd>{item.person?.clothing}</dd>
                    <dt>Identifying marks</dt>
                    <dd>{item.person?.identifyingMarks}</dd>
                    <dt>Languages</dt>
                    <dd>{item.person?.languages}</dd>
                    <dt>Medical notes</dt>
                    <dd>{item.person?.medicalNotes}</dd>
                  </dl>
                </div>
                {item.resolution && (
                  <div className="callout">
                    <CheckCircle2 aria-hidden="true" />
                    <p><strong>Resolution.</strong> {item.resolution}</p>
                  </div>
                )}
              </div>
            )}

            {tab === 'timeline' && (
              <div className="col gap-4">
                <p className="small muted">
                  This timeline contains investigation activity authorised for family view. Internal
                  working notes and unverified candidate imagery are excluded.
                </p>
                <Timeline items={item.timeline || []} />
              </div>
            )}

            {tab === 'updates' && (
              <div className="col gap-3">
                <p className="small muted">
                  Only verified detections show a location. Pending candidates are listed so you know
                  review is underway, without exposing camera coordinates.
                </p>
                {caseDetections.length === 0 ? (
                  <EmptyState
                    icon={MapPin}
                    title="No detection updates yet"
                    message="The AI search runs continuously. You will be notified if a candidate is verified by an officer."
                  />
                ) : (
                  caseDetections.map((detection) => {
                    const verified = detection.status === 'verified'
                    return (
                      <div className={`alert-card ${verified ? 'verified' : ''}`} key={detection.id}>
                        <div className="alert-photo">
                          <Portrait seed={detection.camera?.id || detection.id} name="Candidate frame" />
                        </div>
                        <div className="alert-body">
                          <div className="row gap-2 row-wrap">
                            <StatusBadge status={detection.status} />
                            <span className="xs muted mono">{detection.id}</span>
                          </div>
                          <p className="small strong mt-2">
                            {verified ? 'Verified sighting' : 'Possible match under review'}
                          </p>
                          <p className="xs muted">
                            {formatDateTime(detection.timestamp)} ·{' '}
                            {verified ? detection.camera?.name : 'Camera location withheld until verification'}
                          </p>
                          <p className="xs muted">
                            Similarity {detection.similarity}% · Model {detection.model} {detection.modelVersion}
                          </p>
                          {!verified && (
                            <p className="xs muted" style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                              <Lock size={11} aria-hidden="true" style={{ marginTop: 3 }} />
                              No location or imagery is shared while a candidate is unverified.
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </div>
        </div>

        <aside className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><MapPin aria-hidden="true" /> Authorised map</h2>
                <p className="card-sub">Last-seen pin, station and verified sightings</p>
              </div>
            </div>
            <div style={{ padding: 12 }}>
              <InteractiveMap
                height={260}
                markers={pinned}
                ariaLabel={`Map for case ${item.id}`}
                legendItems={[
                  { kind: 'last-seen', label: 'Last seen', color: '#f59e0b' },
                  { kind: 'station', label: 'Station', color: '#14243d' },
                  { kind: 'verified', label: 'Verified', color: '#16a34a' },
                ]}
              />
              <p className="xs muted mt-2">
                Coordinates are shown at reduced precision for family accounts.
              </p>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <ShieldCheck size={15} aria-hidden="true" /> Investigating officer
            </h3>
            <p className="strong small mt-3">{item.officer?.rank} {item.officer?.name}</p>
            <p className="xs muted">Badge {item.officer?.badge} · {item.station?.name}</p>
            <a href={`tel:${item.station?.phone?.replace(/\s/g, '')}`} className="btn btn-default btn-sm btn-block mt-3">
              <PhoneCall size={14} aria-hidden="true" />
              Call station {item.station?.phone}
            </a>
            <p className="xs muted mt-2">
              Quote case {item.id}. For emergencies always call 112.
            </p>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <FileText size={15} aria-hidden="true" /> Reporter details
            </h3>
            <dl className="deflist mt-3">
              <dt>Name</dt><dd>{item.reporterName}</dd>
              <dt>Relation</dt><dd>{item.reporterRelation}</dd>
              <dt>Phone</dt><dd>{item.reporterPhone}</dd>
              <dt>Email</dt><dd className="truncate">{item.reporterEmail}</dd>
            </dl>
            <Link to="/family/profile" className="small mt-3" style={{ display: 'inline-block' }}>
              Update contact details
            </Link>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <Building2 size={15} aria-hidden="true" /> Station
            </h3>
            <p className="small soft mt-2">{item.station?.name}</p>
            <p className="xs muted">{item.station?.address}</p>
            <p className="xs muted">{item.station?.phone}</p>
          </div>

          <div className="callout callout-neutral">
            <UserRound aria-hidden="true" />
            <p className="xs">
              Only the reporting account can view this case. Do not share candidate information outside
              the investigation.
            </p>
          </div>
        </aside>
      </div>
    </>
  )
}
