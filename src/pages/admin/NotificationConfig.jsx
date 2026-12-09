import { useState } from 'react'
import { Bell, Mail, MessageSquare, Send, Smartphone, Wifi } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import { Field, Input, Select, Switch, Textarea } from '../../components/ui/Form'
import Modal from '../../components/ui/Modal'
import DataTable from '../../components/shared/DataTable'
import StatusBadge from '../../components/ui/StatusBadge'
import { useToast } from '../../lib/toast'
import { formatDateTime } from '../../lib/utils'

const TEMPLATES = [
  { id: 'TPL-01', name: 'Candidate match under review', channel: 'in-app', audience: 'Family', updated: '2026-12-06T10:12:00+05:30' },
  { id: 'TPL-02', name: 'Detection verified by police', channel: 'sms + in-app', audience: 'Family', updated: '2026-12-06T10:14:00+05:30' },
  { id: 'TPL-03', name: 'Case assigned to officer', channel: 'in-app', audience: 'Officer', updated: '2026-11-29T16:40:00+05:30' },
  { id: 'TPL-04', name: 'Camera offline alert', channel: 'email', audience: 'Administrator', updated: '2026-11-24T09:05:00+05:30' },
  { id: 'TPL-05', name: 'High-priority verification request', channel: 'push + in-app', audience: 'Officer', updated: '2026-12-02T21:30:00+05:30' },
  { id: 'TPL-06', name: 'Weekly platform digest', channel: 'email', audience: 'Administrator', updated: '2026-11-18T12:00:00+05:30' },
]

export default function NotificationConfig() {
  const toast = useToast()
  const [channels, setChannels] = useState({ inApp: true, sms: true, email: true, push: false })
  const [rules, setRules] = useState({ candidate: true, verified: true, cameraOffline: true, assignment: true, digest: false })
  const [quiet, setQuiet] = useState({ enabled: true, from: '22:00', to: '07:00' })
  const [editTarget, setEditTarget] = useState(null)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const openTemplate = (template) => {
    setEditTarget(template)
    setSubject(template.name)
    setBody(
      `Template ${template.id}: {person_name} — {case_id}\n\nA {event_type} was recorded at {location} on {timestamp}.\n\nThis message is sent only after human verification where required.`,
    )
  }

  return (
    <>
      <PageHeader
        title="Notification configuration"
        description="Delivery channels, escalation rules and message templates for all portals."
        actions={
          <Button
            variant="primary"
            icon={Send}
            onClick={() => toast.success('Configuration saved', 'Delivery rules updated; test messages can be sent per template.')}
          >
            Save configuration
          </Button>
        }
      />

      <div className="grid-2 split-aside align-start mb-5">
        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><Bell aria-hidden="true" /> Delivery channels</h2>
                <p className="card-sub">Providers are configured server-side</p>
              </div>
            </div>
            <div className="card-body col gap-4">
              {[
                ['inApp', 'In-app notifications', 'Bell menu and notifications pages', Bell],
                ['sms', 'SMS', 'Critical alerts to verified mobile numbers', MessageSquare],
                ['email', 'Email', 'Receipts, digests and administrator alerts', Mail],
                ['push', 'Mobile push', 'Requires a mobile client (not in this build)', Smartphone],
              ].map(([key, title, note, Icon]) => (
                <div key={key} className="between" style={{ alignItems: 'flex-start', gap: 16 }}>
                  <div className="row align-start gap-3">
                    <span className="statcard-icon info" style={{ width: 30, height: 30 }}><Icon size={14} aria-hidden="true" /></span>
                    <div>
                      <strong className="small" style={{ fontWeight: 500 }}>{title}</strong>
                      <p className="xs muted">{note}</p>
                    </div>
                  </div>
                  <div className="row gap-3">
                    <span className={`badge ${key === 'push' ? 'badge-neutral' : 'badge-success'}`}>
                      {key === 'push' ? 'Not configured' : 'Connected'}
                    </span>
                    <Switch
                      id={`channel-${key}`}
                      checked={channels[key]}
                      onChange={(checked) => {
                        setChannels((current) => ({ ...current, [key]: checked }))
                        toast.success(`${title} ${checked ? 'enabled' : 'disabled'}`)
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Message templates</h2>
                <p className="card-sub">Placeholders are substituted at send time</p>
              </div>
            </div>
            <DataTable
              columns={[
                { key: 'id', label: 'ID', render: (row) => <span className="mono xs">{row.id}</span> },
                { key: 'name', label: 'Template' },
                { key: 'channel', label: 'Channel', render: (row) => <span className="badge badge-neutral">{row.channel}</span> },
                { key: 'audience', label: 'Audience' },
                { key: 'updated', label: 'Updated', render: (row) => <span className="xs muted">{formatDateTime(row.updated)}</span> },
                {
                  key: 'actions',
                  label: '',
                  align: 'right',
                  render: (row) => (
                    <div className="table-actions">
                      <Button size="sm" variant="ghost" onClick={() => openTemplate(row)}>Edit</Button>
                      <Button size="sm" variant="ghost" onClick={() => toast.success('Test message queued', `${row.name} · no real message is sent in the demo.`)}>Test</Button>
                    </div>
                  ),
                },
              ]}
              rows={TEMPLATES}
              caption="Notification templates"
            />
          </div>
        </div>

        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Event rules</h2>
                <p className="card-sub">Which events trigger a notification</p>
              </div>
            </div>
            <div className="card-body col gap-3">
              {[
                ['candidate', 'New candidate match', 'Notify officers only — never the family'],
                ['verified', 'Verified detection', 'Notify the reporting family with authorised detail'],
                ['cameraOffline', 'Camera offline', 'Notify administrators and the station'],
                ['assignment', 'Case assignment', 'Notify the assigned officer'],
                ['digest', 'Weekly digest', 'Summary email while a case is open'],
              ].map(([key, title, note]) => (
                <div key={key} className="between" style={{ alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <strong className="small" style={{ fontWeight: 500 }}>{title}</strong>
                    <p className="xs muted">{note}</p>
                  </div>
                  <Switch
                    id={`rule-${key}`}
                    checked={rules[key]}
                    onChange={(checked) => {
                      setRules((current) => ({ ...current, [key]: checked }))
                      toast.success('Rule updated', `${title} ${checked ? 'enabled' : 'disabled'}.`)
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Quiet hours</h2>
                <p className="card-sub">Critical safety alerts always bypass quiet hours</p>
              </div>
            </div>
            <div className="card-body col gap-3">
              <Switch
                id="quiet-hours"
                checked={quiet.enabled}
                onChange={(checked) => setQuiet({ ...quiet, enabled: checked })}
                label={quiet.enabled ? 'Quiet hours enabled' : 'Quiet hours disabled'}
              />
              <div className="form-grid">
                <Field label="From" htmlFor="quiet-from">
                  <Input id="quiet-from" type="time" value={quiet.from} onChange={(event) => setQuiet({ ...quiet, from: event.target.value })} disabled={!quiet.enabled} />
                </Field>
                <Field label="Until" htmlFor="quiet-to">
                  <Input id="quiet-to" type="time" value={quiet.to} onChange={(event) => setQuiet({ ...quiet, to: event.target.value })} disabled={!quiet.enabled} />
                </Field>
              </div>
              <div className="callout callout-neutral">
                <Wifi aria-hidden="true" />
                <p className="xs">
                  Emergency and verification alerts are never delayed by quiet hours. Digest emails are
                  held until the window ends.
                </p>
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <div className="between">
              <div>
                <h3 style={{ fontSize: 'var(--fs-sm)' }}>Delivery health</h3>
                <p className="xs muted">Last 24 hours · demo metrics</p>
              </div>
              <StatusBadge status="operational" />
            </div>
            <div className="col gap-2 mt-3">
              {[
                ['SMS delivery', '99.2%', 99],
                ['Email delivery', '98.6%', 98],
                ['In-app read rate', '84.1%', 84],
              ].map(([label, value, width]) => (
                <div key={label}>
                  <div className="between xs"><span className="muted">{label}</span><span>{value}</span></div>
                  <div className="progress progress-sm mt-1"><span style={{ width: `${width}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit notification template"
        description={editTarget ? `${editTarget.id} · ${editTarget.channel} · ${editTarget.audience}` : ''}
        size="lg"
        footer={
          <>
            <Button variant="default" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                toast.success('Template saved', `${editTarget.id} updated. Changes are audited.`)
                setEditTarget(null)
              }}
            >
              Save template
            </Button>
          </>
        }
      >
        <div className="col gap-4">
          <Field label="Template name" htmlFor="tpl-name" required>
            <Input id="tpl-name" value={subject} onChange={(event) => setSubject(event.target.value)} />
          </Field>
          <Field label="Channel" htmlFor="tpl-channel">
            <Select id="tpl-channel" defaultValue={editTarget?.channel}>
              <option>in-app</option>
              <option>sms + in-app</option>
              <option>email</option>
              <option>push + in-app</option>
            </Select>
          </Field>
          <Field label="Message body" htmlFor="tpl-body" required hint="Available placeholders: {person_name}, {case_id}, {event_type}, {location}, {timestamp}">
            <Textarea id="tpl-body" rows={7} value={body} onChange={(event) => setBody(event.target.value)} />
          </Field>
          <div className="callout callout-warning">
            <Bell aria-hidden="true" />
            <p className="xs">
              Templates must never include camera coordinates, stream URLs or candidate imagery for family
              audiences.
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
