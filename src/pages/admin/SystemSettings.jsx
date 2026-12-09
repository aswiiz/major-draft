import { useEffect, useState } from 'react'
import { AlertTriangle, Download, Lock, Save, ShieldCheck, Trash2 } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Field, Input, Select, Switch, Textarea } from '../../components/ui/Form'
import Modal from '../../components/ui/Modal'
import { Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { getSettings, saveSettings } from '../../services/adminService'
import { useAuth } from '../../lib/auth'
import { useToast } from '../../lib/toast'
import { downloadFile, formatDate } from '../../lib/utils'

export default function SystemSettings() {
  const toast = useToast()
  const { profile } = useAuth()
  const { data, loading } = useAsyncData(() => getSettings(), [])
  const [values, setValues] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [purgeOpen, setPurgeOpen] = useState(false)
  const [purgeText, setPurgeText] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) setValues(data)
  }, [data])

  if (loading || !values) {
    return (
      <>
        <PageHeader title="System settings" />
        <div className="card card-pad col gap-3">
          <Skeleton height={28} width="40%" />
          <Skeleton height={220} radius={10} />
        </div>
      </>
    )
  }

  const save = async () => {
    setSaving(true)
    try {
      await saveSettings(values)
      setSaving(false)
      setConfirmOpen(false)
      toast.success('Settings saved', 'Policy changes are recorded in the audit log.')
    } catch (err) {
      setSaving(false)
      toast.error('Could not save settings', err.message)
    }
  }

  const exportConfig = () => {
    downloadFile('sentinel-trace-system-settings.json', JSON.stringify(values, null, 2), 'application/json')
    toast.success('Configuration exported')
  }

  return (
    <>
      <PageHeader
        title="System settings"
        description="Retention, session policy and access controls. Changes apply platform-wide."
        actions={
          <>
            <Button variant="default" icon={Download} onClick={exportConfig}>Export config</Button>
            <Button variant="primary" icon={Save} onClick={() => setConfirmOpen(true)}>Review & save</Button>
          </>
        }
      />

      <div className="grid-2 split-aside align-start">
        <div className="col gap-4">
          <Card title="Data retention" subtitle="How long evidence and candidate data is kept">
            <div className="form-grid">
              <Field label="Evidence retention (days after closure)" htmlFor="set-retention" hint="Default 90 days. Applies to photographs and candidate frames.">
                <Input
                  id="set-retention"
                  type="number"
                  min="7"
                  max="365"
                  value={values.retentionDays}
                  onChange={(event) => setValues({ ...values, retentionDays: Number(event.target.value) })}
                />
              </Field>
              <Field label="Candidate retention" htmlFor="set-candidate">
                <Select id="set-candidate" defaultValue="72">
                  <option value="24">24 hours</option>
                  <option value="72">72 hours</option>
                  <option value="168">7 days</option>
                </Select>
              </Field>
            </div>
            <div className="divider" />
            <div className="between" style={{ alignItems: 'flex-start', gap: 16 }}>
              <div>
                <strong className="small" style={{ fontWeight: 500 }}>Auto-purge rejected candidates</strong>
                <p className="xs muted" style={{ maxWidth: '52ch' }}>
                  Rejected candidates are deleted once the review window closes unless they are linked to an
                  open investigation.
                </p>
              </div>
              <Switch
                id="auto-purge"
                checked={values.autoPurgeRejected}
                onChange={(checked) => setValues({ ...values, autoPurgeRejected: checked })}
              />
            </div>
          </Card>

          <Card title="Session & access policy" subtitle="Applies to every portal">
            <div className="form-grid">
              <Field label="Idle session timeout (minutes)" htmlFor="set-session" hint="Sessions expire and require re-authentication.">
                <Input
                  id="set-session"
                  type="number"
                  min="10"
                  max="240"
                  value={values.sessionMinutes}
                  onChange={(event) => setValues({ ...values, sessionMinutes: Number(event.target.value) })}
                />
              </Field>
              <Field label="Minimum face size for matching" htmlFor="set-face">
                <Input id="set-face" type="number" min="48" max="256" value={values.minFacePixels} onChange={(event) => setValues({ ...values, minFacePixels: Number(event.target.value) })} />
              </Field>
            </div>
            <div className="divider" />
            <div className="col gap-4">
              <div className="between" style={{ alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <strong className="small" style={{ fontWeight: 500 }}>Require multi-factor authentication</strong>
                  <p className="xs muted">Mandatory for officers and administrators. Recommended for all accounts.</p>
                </div>
                <Switch id="mfa" checked={values.requireMfa} onChange={(checked) => setValues({ ...values, requireMfa: checked })} />
              </div>
              <div className="between" style={{ alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <strong className="small" style={{ fontWeight: 500 }}>Allow family photograph download</strong>
                  <p className="xs muted">Off by default. Enabling lets authorised officers download reference photos for briefings.</p>
                </div>
                <Switch
                  id="photo-download"
                  checked={values.allowFamilyPhotoDownload}
                  onChange={(checked) => setValues({ ...values, allowFamilyPhotoDownload: checked })}
                />
              </div>
              <div className="between" style={{ alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <strong className="small" style={{ fontWeight: 500 }}>SMS notifications</strong>
                  <p className="xs muted">Critical case updates to verified mobile numbers.</p>
                </div>
                <Switch id="sms" checked={values.notifySms} onChange={(checked) => setValues({ ...values, notifySms: checked })} />
              </div>
            </div>
          </Card>

          <div className="card" style={{ borderColor: 'var(--red-100)' }}>
            <div className="card-head" style={{ borderBottomColor: 'var(--red-100)' }}>
              <div>
                <h2 className="card-title" style={{ color: 'var(--red-700)' }}>
                  <AlertTriangle size={16} aria-hidden="true" /> Danger zone
                </h2>
                <p className="card-sub">Destructive maintenance actions</p>
              </div>
            </div>
            <div className="card-body col gap-3">
              <p className="small soft">
                Purging removes rejected candidate frames and their embeddings. Audit entries remain. This
                cannot be undone.
              </p>
              <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                <Button variant="danger" icon={Trash2} onClick={() => { setPurgeText(''); setPurgeOpen(true) }}>
                  Purge rejected candidates
                </Button>
                <Button variant="ghost" onClick={() => toast.info('Session reset scheduled', 'All non-administrator sessions would be revoked.')}>
                  Revoke all officer sessions
                </Button>
              </div>
            </div>
          </div>
        </div>

        <aside className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><ShieldCheck aria-hidden="true" /> System information</h2>
                <p className="card-sub">Deployment metadata</p>
              </div>
            </div>
            <div className="card-body">
              <dl className="deflist">
                <dt>Platform version</dt><dd>Sentinel Trace 1.0.0 (demo)</dd>
                <dt>Frontend</dt><dd>React · Vite</dd>
                <dt>Planned backend</dt><dd>Django REST + Channels</dd>
                <dt>AI models</dt><dd>ST-Face {values.modelVersion} · {values.thermalModel}</dd>
                <dt>Database</dt><dd>PostgreSQL · encrypted at rest</dd>
                <dt>Object storage</dt><dd>Encrypted · 90-day retention</dd>
                <dt>Session policy</dt><dd>{values.sessionMinutes} min idle</dd>
                <dt>Retention</dt><dd>{values.retentionDays} days after closure</dd>
                <dt>Release date</dt><dd>{formatDate('2026-12-08')}</dd>
              </dl>
            </div>
            <div className="card-foot">
              <span>Signed in as {profile?.name}</span>
              <span className="badge badge-success">Administrator</span>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <Lock size={15} aria-hidden="true" /> Change control
            </h3>
            <p className="xs muted mt-2">
              Every save requires confirmation, and the previous and new values are written to the audit
              log with your account and source address.
            </p>
            <Button to="/admin/audit" size="sm" variant="ghost" className="mt-3">View audit logs</Button>
          </div>

          <div className="callout callout-warning">
            <AlertTriangle aria-hidden="true" />
            <p className="xs">
              This build is a frontend demonstration. Settings are validated in the interface but are not
              enforced by a backend.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Apply system settings"
        description="This is an audited, platform-wide change."
        footer={
          <>
            <Button variant="default" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={Save} onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Apply settings'}
            </Button>
          </>
        }
      >
        <div className="col gap-3">
          <dl className="deflist">
            <dt>Evidence retention</dt><dd>{values.retentionDays} days</dd>
            <dt>Idle session timeout</dt><dd>{values.sessionMinutes} minutes</dd>
            <dt>Require MFA</dt><dd>{values.requireMfa ? 'Yes' : 'No'}</dd>
            <dt>Auto-purge rejected</dt><dd>{values.autoPurgeRejected ? 'Enabled' : 'Disabled'}</dd>
            <dt>Family photo download</dt><dd>{values.allowFamilyPhotoDownload ? 'Allowed' : 'Blocked'}</dd>
            <dt>SMS notifications</dt><dd>{values.notifySms ? 'Enabled' : 'Disabled'}</dd>
          </dl>
          <div className="callout callout-neutral">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">Applying these values is attributed to {profile?.name} and recorded with a timestamp.</p>
          </div>
        </div>
      </Modal>

      <Modal
        open={purgeOpen}
        onClose={() => setPurgeOpen(false)}
        title="Purge rejected candidates"
        description="This permanently deletes candidate frames and embeddings marked as rejected."
        footer={
          <>
            <Button variant="default" onClick={() => setPurgeOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              icon={Trash2}
              disabled={purgeText !== 'PURGE'}
              onClick={() => {
                setPurgeOpen(false)
                setPurgeText('')
                toast.success('Purge scheduled', '248 rejected candidate frames would be deleted by the backend worker.')
              }}
            >
              Confirm purge
            </Button>
          </>
        }
      >
        <div className="col gap-3">
          <div className="callout callout-danger">
            <AlertTriangle aria-hidden="true" />
            <p className="xs">This action cannot be undone. Audit records are preserved.</p>
          </div>
          <Field label="Type PURGE to confirm" htmlFor="purge-confirm" required>
            <Textarea id="purge-confirm" rows={1} value={purgeText} onChange={(event) => setPurgeText(event.target.value)} placeholder="PURGE" />
          </Field>
        </div>
      </Modal>
    </>
  )
}
