import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, MapPin, Plus, Siren, Users } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Form'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { listRescueOps } from '../../services/adminService'
import { listCases } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { formatDateTime, timeAgo } from '../../lib/utils'

export default function PoliceRescue() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listRescueOps(), [])
  const { data: cases } = useAsyncData(() => listCases(), [])
  const [ops, setOps] = useState([])
  const [dispatchOpen, setDispatchOpen] = useState(false)
  const [completeTarget, setCompleteTarget] = useState(null)
  const [updateTarget, setUpdateTarget] = useState(null)
  const [report, setReport] = useState('')
  const [updateText, setUpdateText] = useState('')
  const [dispatch, setDispatch] = useState({ caseId: '', team: '', lead: '', members: '6', location: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) setOps(data)
  }, [data])

  const activeOps = ops.filter((operation) => operation.status === 'active')
  const dispatching = ops.filter((operation) => operation.status === 'dispatching')
  const completed = ops.filter((operation) => operation.status === 'completed')
  const personnel = activeOps.reduce((total, operation) => total + operation.members, 0)

  const submitDispatch = async () => {
    if (!dispatch.caseId || !dispatch.team.trim() || !dispatch.lead.trim()) {
      toast.error('Complete the dispatch details', 'Case, team name and team lead are required.')
      return
    }
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setOps((current) => [
      {
        id: `OPS-${Math.floor(4420 + Math.random() * 60)}`,
        caseId: dispatch.caseId,
        team: dispatch.team,
        lead: dispatch.lead,
        members: Number(dispatch.members) || 4,
        status: 'dispatching',
        dispatchedAt: new Date().toISOString(),
        location: dispatch.location || 'To be confirmed on arrival',
        updates: [{ at: new Date().toISOString(), text: 'Dispatch authorised. Team assembling.' }],
        completionReport: '',
      },
      ...current,
    ])
    setSaving(false)
    setDispatchOpen(false)
    setDispatch({ caseId: '', team: '', lead: '', members: '6', location: '' })
    toast.success('Rescue team dispatched', 'The operation is visible to the assigned station.')
  }

  const completeOp = async () => {
    if (report.trim().length < 20) {
      toast.error('Completion report required', 'Write at least 20 characters describing the outcome.')
      return
    }
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setOps((current) =>
      current.map((operation) =>
        operation.id === completeTarget.id
          ? {
              ...operation,
              status: 'completed',
              completionReport: report,
              updates: [...operation.updates, { at: new Date().toISOString(), text: 'Operation closed with completion report.' }],
            }
          : operation,
      ),
    )
    setSaving(false)
    setCompleteTarget(null)
    setReport('')
    toast.success('Operation completed', `${completeTarget.id} has been closed.`)
  }

  const addUpdate = async () => {
    if (updateText.trim().length < 8) {
      toast.error('Update is too short', 'Describe what changed in at least 8 characters.')
      return
    }
    setOps((current) =>
      current.map((operation) =>
        operation.id === updateTarget.id
          ? { ...operation, updates: [...operation.updates, { at: new Date().toISOString(), text: updateText }] }
          : operation,
      ),
    )
    setUpdateTarget(null)
    setUpdateText('')
    toast.success('Field update recorded')
  }

  return (
    <>
      <PageHeader
        title="Rescue operations"
        description="Dispatched teams, field updates and completion reports for active searches."
        actions={<Button variant="primary" icon={Plus} onClick={() => setDispatchOpen(true)}>Dispatch team</Button>}
      />

      <div className="grid-4 mb-5">
        <StatCard label="Active operations" value={activeOps.length} icon={Siren} tone="warning" foot="Teams on the ground" />
        <StatCard label="Dispatching" value={dispatching.length} icon={Users} tone="info" foot="Awaiting deployment" />
        <StatCard label="Personnel deployed" value={personnel} icon={Users} tone="info" foot="Across active teams" />
        <StatCard label="Completed" value={completed.length} icon={CheckCircle2} tone="success" foot="Reports filed" />
      </div>

      {loading ? (
        <div className="col gap-4">
          <Skeleton height={180} radius={10} />
          <Skeleton height={180} radius={10} />
        </div>
      ) : error ? (
        <div className="card"><ErrorState message={error.message} onRetry={reload} /></div>
      ) : (
        <div className="col gap-4">
          {ops.map((operation) => {
            const caseItem = (cases || []).find((item) => item.id === operation.caseId)
            return (
              <article className="card" key={operation.id}>
                <div className="card-head">
                  <div>
                    <div className="row gap-2 row-wrap">
                      <h2 className="card-title">{operation.team}</h2>
                      <StatusBadge status={operation.status} />
                    </div>
                    <p className="card-sub">
                      {operation.id} · Case{' '}
                      <Link to={`/police/cases/${operation.caseId}`}>{operation.caseId}</Link>
                      {caseItem ? ` · ${caseItem.person?.name}` : ''}
                    </p>
                  </div>
                  <div className="row gap-2">
                    {operation.status !== 'completed' && (
                      <>
                        <Button
                          size="sm"
                          variant="default"
                          icon={Plus}
                          onClick={() => {
                            setUpdateTarget(operation)
                            setUpdateText('')
                          }}
                        >
                          Add update
                        </Button>
                        <Button
                          size="sm"
                          variant="success"
                          icon={CheckCircle2}
                          onClick={() => {
                            setCompleteTarget(operation)
                            setReport('')
                          }}
                        >
                          Complete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                <div className="card-body">
                  <dl className="deflist" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                    <dt>Team lead</dt><dd>{operation.lead}</dd>
                    <dt>Members</dt><dd>{operation.members}</dd>
                    <dt>Dispatched</dt><dd>{formatDateTime(operation.dispatchedAt)}</dd>
                    <dt>Location</dt>
                    <dd>
                      <MapPin size={11} aria-hidden="true" style={{ display: 'inline', marginRight: 3 }} />
                      {operation.location}
                    </dd>
                  </dl>

                  <div className="mt-4">
                    <h3 className="section-label">Field updates</h3>
                    <ol className="timeline mt-3">
                      {operation.updates.map((update, index) => (
                        <li className="timeline-item" key={`${update.at}-${index}`}>
                          <span className={`timeline-marker ${operation.status === 'completed' && index === operation.updates.length - 1 ? 'success' : 'info'}`} aria-hidden="true">
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor' }} />
                          </span>
                          <div className="timeline-body">
                            <p className="small">{update.text}</p>
                            <span className="timeline-time">{formatDateTime(update.at)} · {timeAgo(update.at)}</span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {operation.completionReport && (
                    <div className="callout callout-neutral mt-4">
                      <CheckCircle2 aria-hidden="true" />
                      <div>
                        <strong className="small">Completion report</strong>
                        <p className="xs mt-1">{operation.completionReport}</p>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        open={dispatchOpen}
        onClose={() => setDispatchOpen(false)}
        title="Dispatch rescue team"
        description="Dispatch is recorded against your badge and shared with the assigned station."
        footer={
          <>
            <Button variant="default" onClick={() => setDispatchOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={Siren} onClick={submitDispatch} disabled={saving}>
              {saving ? 'Dispatching…' : 'Authorise dispatch'}
            </Button>
          </>
        }
      >
        <div className="col gap-4">
          <Field label="Case" htmlFor="dispatch-case" required>
            <Select id="dispatch-case" value={dispatch.caseId} onChange={(event) => setDispatch({ ...dispatch, caseId: event.target.value })}>
              <option value="">Select a case</option>
              {(cases || []).filter((item) => item.status !== 'resolved').map((item) => (
                <option key={item.id} value={item.id}>{item.id} · {item.person?.name} · {item.lastSeenArea}</option>
              ))}
            </Select>
          </Field>
          <div className="form-grid">
            <Field label="Team name" htmlFor="dispatch-team" required>
              <Input id="dispatch-team" value={dispatch.team} onChange={(event) => setDispatch({ ...dispatch, team: event.target.value })} placeholder="e.g. Central Search Unit 3" />
            </Field>
            <Field label="Team lead" htmlFor="dispatch-lead" required>
              <Input id="dispatch-lead" value={dispatch.lead} onChange={(event) => setDispatch({ ...dispatch, lead: event.target.value })} placeholder="Officer name" />
            </Field>
            <Field label="Members" htmlFor="dispatch-members">
              <Input id="dispatch-members" type="number" min="2" max="20" value={dispatch.members} onChange={(event) => setDispatch({ ...dispatch, members: event.target.value })} />
            </Field>
            <Field label="Search area" htmlFor="dispatch-location">
              <Input id="dispatch-location" value={dispatch.location} onChange={(event) => setDispatch({ ...dispatch, location: event.target.value })} placeholder="e.g. Market grid and metro corridor" />
            </Field>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(completeTarget)}
        onClose={() => setCompleteTarget(null)}
        title="Complete rescue operation"
        description={completeTarget ? `${completeTarget.id} · ${completeTarget.team}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setCompleteTarget(null)}>Cancel</Button>
            <Button variant="success" icon={CheckCircle2} onClick={completeOp} disabled={saving}>
              {saving ? 'Saving…' : 'Close operation'}
            </Button>
          </>
        }
      >
        <Field label="Completion report" htmlFor="completion-report" required hint="Minimum 20 characters. Include outcome, location found and handover.">
          <Textarea
            id="completion-report"
            rows={5}
            value={report}
            onChange={(event) => setReport(event.target.value)}
            placeholder="e.g. Subject located safe near the ferry terminal at 19:40 and reunited with family. No medical assistance required."
          />
        </Field>
      </Modal>

      <Modal
        open={Boolean(updateTarget)}
        onClose={() => setUpdateTarget(null)}
        title="Add field update"
        description={updateTarget ? `${updateTarget.id} · ${updateTarget.team}` : ''}
        footer={
          <>
            <Button variant="default" onClick={() => setUpdateTarget(null)}>Cancel</Button>
            <Button variant="primary" onClick={addUpdate}>Record update</Button>
          </>
        }
      >
        <Field label="Update" htmlFor="field-update" required>
          <Textarea
            id="field-update"
            rows={3}
            value={updateText}
            onChange={(event) => setUpdateText(event.target.value)}
            placeholder="What did the team find or do?"
          />
        </Field>
      </Modal>
    </>
  )
}
