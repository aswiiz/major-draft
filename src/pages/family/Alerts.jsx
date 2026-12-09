import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, Clock, Info, Lock, MapPin, PhoneCall, ShieldCheck } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatusBadge from '../../components/ui/StatusBadge'
import Tabs from '../../components/ui/Tabs'
import Button from '../../components/ui/Button'
import Portrait from '../../components/shared/Portrait'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { listDetections } from '../../services/detectionService'
import { listCases } from '../../services/caseService'
import { formatDateTime, timeAgo } from '../../lib/utils'

const REPORTER_ID = 'USR-1042'

export default function FamilyAlerts() {
  const [tab, setTab] = useState('all')
  const { data: cases } = useAsyncData(() => listCases({ reporterId: REPORTER_ID }), [])
  const { data: detections, loading, error, reload } = useAsyncData(() => listDetections(), [])

  const caseIds = useMemo(() => new Set((cases || []).map((item) => item.id)), [cases])
  const myDetections = (detections || []).filter((detection) => caseIds.has(detection.caseId))

  const filtered = myDetections.filter((detection) => {
    if (tab === 'verified') return detection.status === 'verified'
    if (tab === 'pending') return detection.status === 'pending' || detection.status === 'needs_evidence'
    return true
  })

  const verifiedCount = myDetections.filter((detection) => detection.status === 'verified').length

  return (
    <>
      <PageHeader
        title="Detection alerts"
        description="AI candidate matches linked to your reports. Alerts are possible matches until an officer verifies them."
        actions={<Button to="/family/notifications" variant="default" icon={BellRing}>All notifications</Button>}
      />

      <div className="callout callout-warning mb-5">
        <Info aria-hidden="true" />
        <div>
          <strong className="small">How to read these alerts</strong>
          <p className="xs" style={{ marginTop: 2 }}>
            A candidate match means the AI found a face with a similar embedding on an authorised camera.
            It is a lead, not an identification. Camera locations and imagery stay hidden until an officer
            confirms the match. Never approach a possible sighting yourself — call the investigating
            officer.
          </p>
        </div>
      </div>

      <div className="card">
        <Tabs
          tabs={[
            { id: 'all', label: 'All alerts', count: myDetections.length },
            { id: 'verified', label: 'Verified', count: verifiedCount },
            { id: 'pending', label: 'Under review', count: myDetections.length - verifiedCount },
          ]}
          value={tab}
          onChange={setTab}
        />
        <div className="card-body">
          {loading ? (
            <div className="col gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div className="card card-pad" key={index}>
                  <Skeleton height={18} width="40%" />
                  <Skeleton height={12} width="70%" style={{ marginTop: 8 }} />
                  <Skeleton height={12} width="55%" style={{ marginTop: 6 }} />
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No detection alerts in this view"
              message="The AI search runs continuously against authorised cameras. Alerts appear here when a candidate is queued for review."
            />
          ) : (
            <div className="col gap-4">
              {filtered.map((detection) => {
                const verified = detection.status === 'verified'
                const caseItem = (cases || []).find((item) => item.id === detection.caseId)
                return (
                  <article className={`alert-card ${verified ? 'verified' : ''}`} key={detection.id}>
                    <div className="alert-photo">
                      <Portrait seed={detection.person?.id} name={detection.person?.name} />
                    </div>
                    <div className="alert-body">
                      <div className="between row-wrap">
                        <div className="row gap-2 row-wrap">
                          <StatusBadge status={detection.status} />
                          <span className="xs muted mono">{detection.caseId} · {detection.id}</span>
                        </div>
                        <span className="xs muted">{timeAgo(detection.timestamp)}</span>
                      </div>

                      <h3 style={{ fontSize: 'var(--fs-base)', marginTop: 8 }}>
                        {verified ? 'Verified sighting' : 'Possible match under police review'}
                      </h3>
                      <p className="xs muted">
                        {detection.person?.name} · Similarity {detection.similarity}% ·{' '}
                        {detection.model} {detection.modelVersion}
                      </p>

                      <dl className="deflist mt-3" style={{ fontSize: 'var(--fs-xs)' }}>
                        <dt>Date & time</dt>
                        <dd>{formatDateTime(detection.timestamp)}</dd>
                        <dt>Verification status</dt>
                        <dd>{verified ? `Confirmed by ${detection.reviewer}` : 'Awaiting officer decision'}</dd>
                        <dt>Location</dt>
                        <dd>
                          {verified ? (
                            <>
                              <MapPin size={11} aria-hidden="true" style={{ display: 'inline', marginRight: 3 }} />
                              {detection.camera?.name}, {detection.camera?.area}
                            </>
                          ) : (
                            <span className="row gap-1" style={{ gap: 4 }}>
                              <Lock size={11} aria-hidden="true" />
                              Withheld until verification
                            </span>
                          )}
                        </dd>
                        <dt>Police contact</dt>
                        <dd>
                          {caseItem?.officer ? (
                            <a href={`tel:${caseItem.station?.phone?.replace(/\s/g, '')}`}>
                              {caseItem.officer.rank} {caseItem.officer.name} · {caseItem.station?.phone}
                            </a>
                          ) : (
                            'Central control room · 112'
                          )}
                        </dd>
                      </dl>

                      {verified && detection.notes && (
                        <div className="callout mt-3" style={{ padding: '8px 10px' }}>
                          <ShieldCheck aria-hidden="true" style={{ width: 14, height: 14 }} />
                          <p className="xs"><strong>Officer note:</strong> {detection.notes}</p>
                        </div>
                      )}

                      <div className="row gap-2 mt-3" style={{ flexWrap: 'wrap' }}>
                        <Button
                          size="sm"
                          variant="default"
                          href={`tel:${caseItem?.station?.phone?.replace(/\s/g, '') || '112'}`}
                          icon={PhoneCall}
                        >
                          Call investigating station
                        </Button>
                        <Link to={`/family/reports/${detection.caseId}`} className="btn btn-sm btn-ghost">
                          View case
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
        <div className="card-foot">
          <span className="row gap-2">
            <Clock size={13} aria-hidden="true" />
            Demonstration data — no live camera feed is connected.
          </span>
          <Link to="/family/help">Understanding alerts</Link>
        </div>
      </div>
    </>
  )
}
