import { useState } from 'react'
import { Download, Lock, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import { Field, Select, Switch, Textarea } from '../../components/ui/Form'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../lib/toast'
import { downloadFile } from '../../lib/utils'
import { CASES, PERSONS } from '../../data/mockData'

const REPORTER_ID = 'USR-1042'

export default function PrivacySettings() {
  const toast = useToast()
  const [settings, setSettings] = useState({
    contactVisibility: 'police',
    shareWithFamily: false,
    allowPhotoDownload: false,
    locationPrecision: 'area',
    marketing: false,
  })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [reason, setReason] = useState('')

  const dataExport = () => {
    const myCases = CASES.filter((item) => item.reporterId === REPORTER_ID).map((item) => ({
      ...item,
      person: PERSONS.find((person) => person.id === item.personId),
    }))
    downloadFile(
      'sentinel-trace-my-data.json',
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          account: { userId: REPORTER_ID, name: 'Priya Sharma', role: 'family' },
          note: 'Demo export. Camera coordinates and candidate imagery are excluded.',
          cases: myCases.map((item) => ({
            id: item.id,
            status: item.status,
            reportedAt: item.reportedAt,
            lastSeenArea: item.lastSeenArea,
            person: item.person,
            timeline: item.timeline,
          })),
        },
        null,
        2,
      ),
      'application/json',
    )
    toast.success('Export prepared', 'Your demo data bundle has been downloaded.')
  }

  return (
    <>
      <PageHeader
        title="Privacy settings"
        description="Control what is shared, with whom, and how precisely your location data is exposed."
      />

      <div className="grid-2 split-aside align-start">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Lock aria-hidden="true" /> Sharing & visibility</h2>
              <p className="card-sub">Applies to all reports filed from this account</p>
            </div>
          </div>
          <div className="card-body col gap-5">
            <Field
              label="Who can see your contact details"
              htmlFor="visibility"
              hint="Investigating officers always retain access while a case is active."
            >
              <Select
                id="visibility"
                value={settings.contactVisibility}
                onChange={(event) => {
                  setSettings({ ...settings, contactVisibility: event.target.value })
                  toast.success('Visibility updated')
                }}
              >
                <option value="police">Investigating officer only (recommended)</option>
                <option value="station">Assigned police station</option>
                <option value="all">All officers on the case</option>
              </Select>
            </Field>

            <div className="divider" />

            {[
              ['shareWithFamily', 'Share case progress with extended family', 'Allows other verified family accounts linked to this case to view the timeline.'],
              ['allowPhotoDownload', 'Allow photograph download', 'Off by default. Enabling lets the investigating officer download the reference photo for briefings.'],
              ['marketing', 'Product updates', 'Occasional email about new platform features. Never used for case communication.'],
            ].map(([key, title, note]) => (
              <div key={key} className="between" style={{ alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <strong className="small" style={{ fontWeight: 500 }}>{title}</strong>
                  <p className="xs muted" style={{ maxWidth: '48ch' }}>{note}</p>
                </div>
                <Switch
                  id={`privacy-${key}`}
                  checked={settings[key]}
                  onChange={(checked) => {
                    setSettings({ ...settings, [key]: checked })
                    toast.success('Preference saved', `${title} ${checked ? 'enabled' : 'disabled'}.`)
                  }}
                />
              </div>
            ))}

            <div className="divider" />

            <Field
              label="Location precision shown to family users"
              htmlFor="precision"
              hint="Officers always see exact coordinates. This controls what linked family accounts see."
            >
              <Select
                id="precision"
                value={settings.locationPrecision}
                onChange={(event) => {
                  setSettings({ ...settings, locationPrecision: event.target.value })
                  toast.success('Location precision updated')
                }}
              >
                <option value="area">Area only (recommended)</option>
                <option value="street">Street / landmark</option>
                <option value="exact">Exact coordinates</option>
              </Select>
            </Field>

            <div className="callout callout-neutral">
              <ShieldCheck aria-hidden="true" />
              <p className="xs">
                Raw candidate imagery is never available to family accounts regardless of these
                settings. It is restricted to authorised officers.
              </p>
            </div>
          </div>
        </div>

        <div className="col gap-4">
          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <Download size={15} aria-hidden="true" /> Your data
            </h3>
            <p className="xs muted mt-2">
              Download a copy of the reports and timeline entries linked to your account. Camera
              coordinates and candidate images are excluded.
            </p>
            <Button size="sm" variant="default" icon={Download} className="mt-3" onClick={dataExport}>
              Export my data (JSON)
            </Button>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <ShieldAlert size={15} aria-hidden="true" /> Requests
            </h3>
            <p className="xs muted mt-2">
              Correction and deletion requests are reviewed by the data protection officer. Active
              investigations may pause a deletion until the case closes.
            </p>
            <div className="col gap-2 mt-3">
              <Button
                size="sm"
                variant="default"
                onClick={() => toast.success('Correction request logged', 'Reference DR-2026-0142. Response within 7 working days.')}
              >
                Request a correction
              </Button>
              <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                Request account deletion
              </Button>
            </div>
          </div>

          <div className="callout callout-danger">
            <ShieldAlert aria-hidden="true" />
            <p className="xs">
              <strong>Active case protection.</strong> Deleting your account does not delete an open case.
              The station retains case data for the configured retention period.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Request account deletion"
        description="This creates a request for the data protection officer; it does not delete anything immediately."
        footer={
          <>
            <Button variant="default" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              icon={Trash2}
              disabled={reason.trim().length < 10}
              onClick={() => {
                setDeleteOpen(false)
                setReason('')
                toast.success('Deletion request submitted', 'Reference DR-2026-0143. You will be contacted within 30 days.')
              }}
            >
              Submit request
            </Button>
          </>
        }
      >
        <div className="col gap-3">
          <Field label="Reason for the request" htmlFor="delete-reason" required hint="Minimum 10 characters. This is recorded for audit.">
            <Textarea
              id="delete-reason"
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. The case is closed and I no longer need this account."
            />
          </Field>
          <div className="callout callout-warning">
            <ShieldAlert aria-hidden="true" />
            <p className="xs">
              Cases MP-2026-0114 and MP-2026-0118 are still open. Their records will be retained until
              closure even if the account request is approved.
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
