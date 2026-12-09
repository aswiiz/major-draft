import { useEffect, useState } from 'react'
import { AlertTriangle, Cpu, RefreshCw, Save, ShieldCheck, Sparkles } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import { Field, Input, Select, Switch } from '../../components/ui/Form'
import Modal from '../../components/ui/Modal'
import StatusBadge from '../../components/ui/StatusBadge'
import { Skeleton } from '../../components/ui/Feedback'
import { useAsyncData } from '../../hooks'
import { getSettings, updateAiConfig } from '../../services/adminService'
import { useToast } from '../../lib/toast'
import { formatDateTime } from '../../lib/utils'
import { useAuth } from '../../lib/auth'

export default function AiConfig() {
  const toast = useToast()
  const { profile } = useAuth()
  const { data, loading } = useAsyncData(() => getSettings(), [])
  const [values, setValues] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)

  useEffect(() => {
    if (data) setValues(data)
  }, [data])

  if (loading || !values) {
    return (
      <>
        <PageHeader title="AI model configuration" />
        <div className="card card-pad col gap-3">
          <Skeleton height={30} width="40%" />
          <Skeleton height={200} radius={10} />
        </div>
      </>
    )
  }

  const thresholdPercent = Math.round(values.matchThreshold * 100)

  const save = async () => {
    setSaving(true)
    try {
      await updateAiConfig(values)
      setSaving(false)
      setConfirmOpen(false)
      setLastSaved(new Date().toISOString())
      toast.success('AI configuration saved', 'Change recorded in the audit log. New frames use the updated threshold.')
    } catch (err) {
      setSaving(false)
      toast.error('Could not save configuration', err.message)
    }
  }

  return (
    <>
      <PageHeader
        title="AI model configuration"
        description="Detection models, matching threshold and tracking behaviour. Every change is permission-controlled and audited."
        actions={<Button variant="primary" icon={Save} onClick={() => setConfirmOpen(true)}>Review & save</Button>}
      />

      <div className="grid-2 split-aside align-start mb-5">
        <div className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><Sparkles aria-hidden="true" /> Face detection & recognition</h2>
                <p className="card-sub">Applied to all standard CCTV and PTZ cameras</p>
              </div>
              <StatusBadge status="operational" />
            </div>
            <div className="card-body col gap-4">
              <div className="form-grid">
                <Field label="Face detection model" htmlFor="ai-detector" required>
                  <Select id="ai-detector" value={values.modelVersion} onChange={(event) => setValues({ ...values, modelVersion: event.target.value })}>
                    <option value="v3.2.1">ST-Face Detector v3.2.1 (recommended)</option>
                    <option value="v3.1.4">ST-Face Detector v3.1.4</option>
                    <option value="v2.8.0">ST-Face Detector v2.8.0 (legacy)</option>
                  </Select>
                </Field>
                <Field label="Face recognition model" htmlFor="ai-embed">
                  <Select id="ai-embed" value="ST-Embed" onChange={() => {}}>
                    <option value="ST-Embed">ST-Embed · 512-d cosine</option>
                    <option value="ArcFace-512">ArcFace · 512-d (experimental)</option>
                  </Select>
                </Field>
              </div>

              <Field
                label={`Matching threshold — ${thresholdPercent}% similarity`}
                htmlFor="ai-threshold"
                hint="Candidates below this score are discarded. Lower values surface more leads but increase false matches."
              >
                <input
                  id="ai-threshold"
                  type="range"
                  min="40"
                  max="95"
                  step="1"
                  value={thresholdPercent}
                  onChange={(event) => setValues({ ...values, matchThreshold: Number(event.target.value) / 100 })}
                  style={{ width: '100%', accentColor: 'var(--blue-600)' }}
                />
              </Field>

              <div className="row gap-3 row-wrap">
                {[60, 68, 75, 85].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`chip ${thresholdPercent === preset ? 'active' : ''}`}
                    onClick={() => setValues({ ...values, matchThreshold: preset / 100 })}
                  >
                    {preset}%
                  </button>
                ))}
                <span className="xs muted" style={{ marginLeft: 'auto' }}>
                  Current: {thresholdPercent}% · min face {values.minFacePixels}px
                </span>
              </div>

              <div className="form-grid">
                <Field label="Minimum face width (pixels)" htmlFor="ai-minface" hint="Frames below this are rejected before matching.">
                  <Input
                    id="ai-minface"
                    type="number"
                    min="48"
                    max="256"
                    value={values.minFacePixels}
                    onChange={(event) => setValues({ ...values, minFacePixels: Number(event.target.value) })}
                  />
                </Field>
                <Field label="Model status">
                  <div className="row gap-2" style={{ minHeight: 38 }}>
                    <StatusBadge status="operational" />
                    <span className="xs muted">Inference 42 ms avg</span>
                  </div>
                </Field>
              </div>

              <div className="callout callout-warning">
                <AlertTriangle aria-hidden="true" />
                <p className="xs">
                  Lowering the threshold increases candidate volume and officer review load. Review the
                  false-match rate after any change before keeping it.
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Thermal & tracking</h2>
                <p className="card-sub">Low-light coverage and short-term track continuity</p>
              </div>
            </div>
            <div className="card-body col gap-4">
              <div className="form-grid">
                <Field label="Thermal detection model" htmlFor="ai-thermal">
                  <Select id="ai-thermal" value={values.thermalModel} onChange={(event) => setValues({ ...values, thermalModel: event.target.value })}>
                    <option value="ST-Thermal v1.8">ST-Thermal v1.8 (stable)</option>
                    <option value="ST-Thermal v1.7">ST-Thermal v1.7</option>
                    <option value="ST-Thermal v2.0-beta">ST-Thermal v2.0 (beta)</option>
                  </Select>
                </Field>
                <Field label="Tracking configuration" htmlFor="ai-track">
                  <Select id="ai-track" value={values.trackingModel} onChange={(event) => setValues({ ...values, trackingModel: event.target.value })}>
                    <option value="ST-Track v2.0">ST-Track v2.0 · 6 s window</option>
                    <option value="ST-Track v1.6">ST-Track v1.6 · 4 s window</option>
                    <option value="disabled">Disabled — frame-by-frame only</option>
                  </Select>
                </Field>
                <Field label="Cross-camera re-identification" htmlFor="ai-reid">
                  <Select id="ai-reid" defaultValue="assist">
                    <option value="assist">Assist mode — requires officer confirmation</option>
                    <option value="off">Off</option>
                    <option value="strict">Strict — high threshold only</option>
                  </Select>
                </Field>
                <Field label="Candidate retention" htmlFor="ai-retention">
                  <Select id="ai-retention" defaultValue="72">
                    <option value="24">24 hours</option>
                    <option value="72">72 hours</option>
                    <option value="168">7 days</option>
                  </Select>
                </Field>
              </div>
            </div>
          </div>
        </div>

        <aside className="col gap-4">
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><Cpu aria-hidden="true" /> Deployment status</h2>
                <p className="card-sub">Current engine configuration</p>
              </div>
            </div>
            <div className="card-body col gap-3">
              <dl className="deflist">
                <dt>Detector</dt><dd>ST-Face {values.modelVersion}</dd>
                <dt>Embedding</dt><dd>512-d · cosine</dd>
                <dt>Threshold</dt><dd>{thresholdPercent}%</dd>
                <dt>Min face</dt><dd>{values.minFacePixels} px</dd>
                <dt>Thermal</dt><dd>{values.thermalModel}</dd>
                <dt>Tracking</dt><dd>{values.trackingModel}</dd>
                <dt>Last changed</dt><dd>{lastSaved ? formatDateTime(lastSaved) : '06 Dec 2026, 09:12 pm'}</dd>
                <dt>Changed by</dt><dd>{profile?.name || 'Administrator'}</dd>
              </dl>
              <div className="row gap-2">
                <StatusBadge status="operational" />
                <span className="xs muted">4 GPU workers · 1 region</span>
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <ShieldCheck size={15} aria-hidden="true" /> Governance
            </h3>
            <ul className="col gap-2 mt-3 xs muted" style={{ paddingLeft: 0 }}>
              <li>• Only administrators can change model settings.</li>
              <li>• Every change requires a confirmation step.</li>
              <li>• Previous values are written to the audit log.</li>
              <li>• Threshold changes do not re-score existing candidates.</li>
            </ul>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: 'var(--fs-sm)' }}>Rollback</h3>
            <p className="xs muted mt-2">
              Restore the previous deployment configuration if a change increases false matches.
            </p>
            <Button
              size="sm"
              variant="default"
              icon={RefreshCw}
              className="mt-3"
              onClick={() => toast.info('Rollback staged', 'Previous configuration would be restored after review in production.')}
            >
              Restore previous config
            </Button>
          </div>
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm AI configuration change"
        description="This is a sensitive, audited action that affects every camera."
        footer={
          <>
            <Button variant="default" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={Save} onClick={save} disabled={saving}>
              {saving ? 'Applying…' : 'Apply configuration'}
            </Button>
          </>
        }
      >
        <div className="col gap-3">
          <dl className="deflist">
            <dt>Detector</dt><dd>ST-Face {values.modelVersion}</dd>
            <dt>Threshold</dt><dd>{thresholdPercent}%</dd>
            <dt>Min face size</dt><dd>{values.minFacePixels} px</dd>
            <dt>Thermal</dt><dd>{values.thermalModel}</dd>
            <dt>Tracking</dt><dd>{values.trackingModel}</dd>
          </dl>
          <div className="callout callout-warning">
            <AlertTriangle aria-hidden="true" />
            <p className="xs">
              New camera frames will use this configuration. Existing candidates keep their original
              scores. The change is attributed to {profile?.name} and cannot be deleted from the audit log.
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
