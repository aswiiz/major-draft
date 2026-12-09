import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Download,
  FilePlus2,
  Image as ImageIcon,
  MapPin,
  Send,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import { Field, Input, Select, Textarea } from '../../components/ui/Form'
import ImageUploader from '../../components/shared/ImageUploader'
import LocationPicker from '../../components/shared/LocationPicker'
import Portrait from '../../components/shared/Portrait'
import { useToast } from '../../lib/toast'
import { useAuth } from '../../lib/auth'
import { CAMERAS, STATIONS } from '../../data/mockData'
import { createCase } from '../../services/caseService'
import { downloadFile, formatDateTime, isEmail, isPhone, minLen } from '../../lib/utils'

const STEPS = [
  { id: 1, label: 'Personal details', icon: UserRound },
  { id: 2, label: 'Photograph', icon: ImageIcon },
  { id: 3, label: 'Last seen', icon: MapPin },
  { id: 4, label: 'Reporter & complaint', icon: ClipboardList },
  { id: 5, label: 'Review & submit', icon: CheckCircle2 },
]

const INITIAL = {
  name: '',
  age: '',
  gender: '',
  height: '',
  weight: '',
  complexion: '',
  hair: '',
  eyes: '',
  identifyingMarks: '',
  clothing: '',
  languages: '',
  medicalNotes: '',
  photo: null,
  lastSeen: { date: '', time: '', area: '', landmark: '', lat: null, lng: null, description: '' },
  reporter: { name: '', relation: '', phone: '', email: '' },
  complaint: { hasFir: 'yes', complaintNo: '', station: 'STN-01', complaintDate: '' },
  consent: false,
}

export default function NewReport() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile } = useAuth()
  const [step, setStep] = useState(1)
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState(null)

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))
  const updateNested = (group, key, value) =>
    setValues((current) => ({ ...current, [group]: { ...current[group], [key]: value } }))

  const cameraMarkers = useMemo(
    () =>
      CAMERAS.filter((camera) => camera.status === 'online')
        .slice(0, 8)
        .map((camera) => ({
          id: camera.id,
          lat: camera.lat,
          lng: camera.lng,
          kind: 'camera',
          label: camera.name,
          meta: `${camera.id} · ${camera.type.toUpperCase()}`,
        })),
    [],
  )

  const validateStep = (target) => {
    const next = {}
    if (target === 1) {
      if (!minLen(values.name, 3)) next.name = 'Enter the full name of the missing person.'
      if (!values.age || Number(values.age) < 0 || Number(values.age) > 120) next.age = 'Enter a valid age.'
      if (!values.gender) next.gender = 'Select a gender.'
      if (!minLen(values.clothing, 5)) next.clothing = 'Describe what the person was last wearing.'
    }
    if (target === 2 && !values.photo) {
      next.photo = 'A photograph (or a demo portrait) is required for AI matching.'
    }
    if (target === 3) {
      if (!values.lastSeen.date) next.date = 'Select the date the person was last seen.'
      if (!values.lastSeen.time) next.time = 'Select the approximate time.'
      if (!values.lastSeen.area) next.area = 'Choose the area or zone.'
      if (!minLen(values.lastSeen.landmark, 5)) next.landmark = 'Enter a landmark or address.'
      if (values.lastSeen.lat == null) next.location = 'Pin the last-seen location on the map.'
      if (!minLen(values.lastSeen.description, 20)) next.description = 'Describe the circumstances in at least 20 characters.'
    }
    if (target === 4) {
      if (!minLen(values.reporter.name, 3)) next.reporterName = 'Enter your full name.'
      if (!values.reporter.relation) next.relation = 'Select your relationship to the person.'
      if (!isPhone(values.reporter.phone)) next.phone = 'Enter a reachable phone number.'
      if (!isEmail(values.reporter.email)) next.email = 'Enter a valid email address.'
      if (values.complaint.hasFir === 'yes' && !minLen(values.complaint.complaintNo, 4)) {
        next.complaintNo = 'Enter the FIR or complaint number, or select “Not yet registered”.'
      }
    }
    if (target === 5 && !values.consent) {
      next.consent = 'Confirm the declaration before submitting.'
    }
    return next
  }

  const goNext = () => {
    const next = validateStep(step)
    setErrors(next)
    if (Object.keys(next).length) {
      toast.error('Complete the required fields', 'Some details on this step are missing.')
      return
    }
    setStep((current) => Math.min(5, current + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    setErrors({})
    setStep((current) => Math.max(1, current - 1))
  }

  const jumpTo = (target) => {
    if (target < step) {
      setStep(target)
      setErrors({})
    }
  }

  const submit = async () => {
    const next = validateStep(5)
    setErrors(next)
    if (Object.keys(next).length) return
    setSubmitting(true)
    try {
      const payload = {
        person: {
          name: values.name,
          age: Number(values.age),
          gender: values.gender,
          height: values.height,
          weight: values.weight,
          complexion: values.complexion,
          hair: values.hair,
          eyes: values.eyes,
          identifyingMarks: values.identifyingMarks,
          clothing: values.clothing,
          languages: values.languages,
          medicalNotes: values.medicalNotes,
          photoSource: values.photo?.source,
        },
        lastSeen: { ...values.lastSeen, at: `${values.lastSeen.date}T${values.lastSeen.time}` },
        reporter: values.reporter,
        complaint: values.complaint,
        stationId: values.complaint.station,
        submittedBy: profile?.userId,
      }
      const result = await createCase(payload)
      setCreated({ ...result, personName: values.name })
      toast.success(`Report submitted · ${result.id}`, 'The station covering the last-seen area has been notified.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      toast.error('Submission failed', error.message || 'Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const downloadReceipt = () => {
    const lines = [
      'SENTINEL TRACE — MISSING PERSON REPORT RECEIPT',
      'Demo build — not an official police document',
      '',
      `Case ID: ${created.id}`,
      `Submitted: ${formatDateTime(new Date().toISOString())}`,
      `Missing person: ${values.name}, ${values.age} years, ${values.gender}`,
      `Last seen: ${values.lastSeen.date} ${values.lastSeen.time} — ${values.lastSeen.landmark}, ${values.lastSeen.area}`,
      `Coordinates: ${values.lastSeen.lat}, ${values.lastSeen.lng}`,
      `Reporter: ${values.reporter.name} (${values.reporter.relation}) · ${values.reporter.phone}`,
      `Complaint: ${values.complaint.hasFir === 'yes' ? values.complaint.complaintNo : 'Not yet registered'}`,
      `Station: ${STATIONS.find((s) => s.id === values.complaint.station)?.name}`,
      '',
      'Keep this reference. Quote it when contacting the station.',
    ]
    downloadFile(`sentinel-trace-receipt-${created.id}.txt`, lines.join('\n'))
    toast.success('Receipt downloaded')
  }

  if (created) {
    return (
      <>
        <PageHeader title="Report submitted" description="Your report is registered and visible to the station covering the last-seen area." />
        <div className="card" style={{ maxWidth: 760 }}>
          <div className="card-body">
            <div className="empty" style={{ paddingTop: 8 }}>
              <span className="empty-icon" style={{ background: 'var(--green-100)', color: 'var(--green-700)' }}>
                <CheckCircle2 size={24} aria-hidden="true" />
              </span>
              <h3>Report {created.id} filed successfully</h3>
              <p>
                {created.personName || values.name} is now recorded as a missing person. An officer will be
                assigned, and AI candidate matches will be queued for human verification. You will not
                receive unverified imagery or coordinates.
              </p>
            </div>

            <dl className="deflist mt-5">
              <dt>Case reference</dt>
              <dd className="mono">{created.id}</dd>
              <dt>Status</dt>
              <dd>Active search — awaiting officer assignment</dd>
              <dt>Station</dt>
              <dd>{STATIONS.find((station) => station.id === values.complaint.station)?.name}</dd>
              <dt>Last seen</dt>
              <dd>{values.lastSeen.landmark}, {values.lastSeen.area}</dd>
              <dt>Next step</dt>
              <dd>Keep your phone reachable. Check the case timeline for updates.</dd>
            </dl>

            <div className="form-nav">
              <Button variant="default" icon={Download} onClick={downloadReceipt}>Download receipt</Button>
              <div className="row gap-2">
                <Button variant="ghost" to="/family/dashboard">Back to dashboard</Button>
                <Button variant="primary" to="/family/reports" iconRight={ArrowRight}>View my reports</Button>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="File a missing person report"
        description="Five short steps. Required fields are marked; you can move back to edit any completed step."
        actions={<Button to="/family/reports" variant="ghost" icon={ArrowLeft}>Cancel</Button>}
      />

      <div className="stepper" role="list" aria-label="Report steps">
        {STEPS.map((item, index) => {
          const Icon = item.icon
          const state = step === item.id ? 'active' : step > item.id ? 'done' : ''
          return (
            <div key={item.id} style={{ display: 'contents' }}>
              <button
                type="button"
                className={`stepper-item ${state}`}
                onClick={() => jumpTo(item.id)}
                disabled={item.id > step}
                aria-current={step === item.id ? 'step' : undefined}
                role="listitem"
              >
                <span className="num">{step > item.id ? '✓' : item.id}</span>
                <Icon size={14} aria-hidden="true" style={{ opacity: 0.7 }} />
                {item.label}
              </button>
              {index < STEPS.length - 1 && <span className="stepper-line" aria-hidden="true" />}
            </div>
          )
        })}
      </div>

      <div className="grid-2 split-aside align-start">
        <div className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Step {step} of 5 · {STEPS[step - 1].label}</h2>
              <p className="card-sub">
                {step === 1 && 'Identity and physical description used for matching and search briefings.'}
                {step === 2 && 'A clear, recent, front-facing photograph gives the best matching quality.'}
                {step === 3 && 'Pin the exact location. Officers prioritise camera coverage around this point.'}
                {step === 4 && 'Your details and the police complaint reference.'}
                {step === 5 && 'Check every detail before submitting.'}
              </p>
            </div>
            <span className="badge badge-neutral">Draft not saved</span>
          </div>

          <div className="card-body">
            {step === 1 && (
              <div className="form-step">
                <div className="form-grid">
                  <Field label="Full name of missing person" htmlFor="p-name" required error={errors.name} className="span-2">
                    <Input id="p-name" value={values.name} onChange={(e) => update('name', e.target.value)} error={errors.name} placeholder="e.g. Aarav Sharma" />
                  </Field>
                  <Field label="Age" htmlFor="p-age" required error={errors.age}>
                    <Input id="p-age" type="number" min="0" max="120" value={values.age} onChange={(e) => update('age', e.target.value)} error={errors.age} placeholder="Years" />
                  </Field>
                  <Field label="Gender" htmlFor="p-gender" required error={errors.gender}>
                    <Select id="p-gender" value={values.gender} onChange={(e) => update('gender', e.target.value)} error={errors.gender}>
                      <option value="">Select</option>
                      <option>Female</option>
                      <option>Male</option>
                      <option>Other / prefer not to say</option>
                    </Select>
                  </Field>
                  <Field label="Height" htmlFor="p-height" hint="e.g. 118 cm">
                    <Input id="p-height" value={values.height} onChange={(e) => update('height', e.target.value)} placeholder="cm" />
                  </Field>
                  <Field label="Weight" htmlFor="p-weight" hint="Approximate is fine">
                    <Input id="p-weight" value={values.weight} onChange={(e) => update('weight', e.target.value)} placeholder="kg" />
                  </Field>
                  <Field label="Complexion" htmlFor="p-complexion">
                    <Input id="p-complexion" value={values.complexion} onChange={(e) => update('complexion', e.target.value)} placeholder="e.g. fair, wheatish" />
                  </Field>
                  <Field label="Hair" htmlFor="p-hair">
                    <Input id="p-hair" value={values.hair} onChange={(e) => update('hair', e.target.value)} placeholder="e.g. short black" />
                  </Field>
                  <Field label="Eye colour" htmlFor="p-eyes">
                    <Input id="p-eyes" value={values.eyes} onChange={(e) => update('eyes', e.target.value)} placeholder="e.g. brown" />
                  </Field>
                  <Field label="Languages spoken" htmlFor="p-languages">
                    <Input id="p-languages" value={values.languages} onChange={(e) => update('languages', e.target.value)} placeholder="e.g. Hindi, English" />
                  </Field>
                  <Field label="Clothing when last seen" htmlFor="p-clothing" required error={errors.clothing} className="span-2">
                    <Textarea id="p-clothing" rows={2} value={values.clothing} onChange={(e) => update('clothing', e.target.value)} error={errors.clothing} placeholder="Top, bottom, footwear, accessories" />
                  </Field>
                  <Field label="Identifying marks" htmlFor="p-marks" className="span-2" hint="Scars, birthmarks, tattoos, spectacles, jewellery.">
                    <Input id="p-marks" value={values.identifyingMarks} onChange={(e) => update('identifyingMarks', e.target.value)} placeholder="e.g. small scar above left eyebrow" />
                  </Field>
                  <Field label="Medical notes" htmlFor="p-medical" className="span-2" hint="Conditions, medication or cognitive impairments that affect the search.">
                    <Textarea id="p-medical" rows={2} value={values.medicalNotes} onChange={(e) => update('medicalNotes', e.target.value)} placeholder="Only share what responders need to know" />
                  </Field>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="form-step">
                <ImageUploader
                  value={values.photo}
                  onChange={(photo) => update('photo', photo)}
                  onClear={() => update('photo', null)}
                  error={errors.photo}
                  nameForSample={values.name || 'demo photo'}
                />
                <div className="callout callout-neutral">
                  <ShieldCheck aria-hidden="true" />
                  <p>
                    Photographs are treated as sensitive case evidence. They are visible only to the
                    investigating station in a production deployment, and are excluded from any public
                    listing.
                  </p>
                </div>
                <div className="callout callout-warning">
                  <AlertCircle aria-hidden="true" />
                  <p>
                    Avoid group photos, heavy filters or sunglasses. A single clear face is required for
                    matching; the quality gate rejects faces under roughly 96 pixels.
                  </p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="form-step">
                <div className="form-grid">
                  <Field label="Date last seen" htmlFor="ls-date" required error={errors.date}>
                    <Input id="ls-date" type="date" value={values.lastSeen.date} onChange={(e) => updateNested('lastSeen', 'date', e.target.value)} error={errors.date} />
                  </Field>
                  <Field label="Approximate time" htmlFor="ls-time" required error={errors.time}>
                    <Input id="ls-time" type="time" value={values.lastSeen.time} onChange={(e) => updateNested('lastSeen', 'time', e.target.value)} error={errors.time} />
                  </Field>
                </div>
                <LocationPicker
                  value={values.lastSeen}
                  onChange={(next) => update('lastSeen', next)}
                  markers={cameraMarkers}
                  error={errors.location}
                />
                {errors.area && <span className="error-text">{errors.area}</span>}
                {errors.landmark && <span className="error-text">{errors.landmark}</span>}
                <Field
                  label="Circumstances"
                  htmlFor="ls-description"
                  required
                  error={errors.description}
                  hint="What happened immediately before the person went missing? Include direction of travel if known."
                >
                  <Textarea
                    id="ls-description"
                    rows={4}
                    value={values.lastSeen.description}
                    onChange={(e) => updateNested('lastSeen', 'description', e.target.value)}
                    error={errors.description}
                    placeholder="e.g. Left for the park with a friend at 07:30 and did not return home."
                  />
                </Field>
              </div>
            )}

            {step === 4 && (
              <div className="form-step">
                <div className="form-grid">
                  <Field label="Your full name" htmlFor="rep-name" required error={errors.reporterName}>
                    <Input id="rep-name" value={values.reporter.name} onChange={(e) => updateNested('reporter', 'name', e.target.value)} error={errors.reporterName} />
                  </Field>
                  <Field label="Relationship to the person" htmlFor="rep-relation" required error={errors.relation}>
                    <Select id="rep-relation" value={values.reporter.relation} onChange={(e) => updateNested('reporter', 'relation', e.target.value)} error={errors.relation}>
                      <option value="">Select</option>
                      <option>Parent</option>
                      <option>Child</option>
                      <option>Sibling</option>
                      <option>Spouse</option>
                      <option>Guardian</option>
                      <option>Relative</option>
                      <option>Friend</option>
                    </Select>
                  </Field>
                  <Field label="Contact phone" htmlFor="rep-phone" required error={errors.phone} hint="Used by the investigating officer only.">
                    <Input id="rep-phone" type="tel" value={values.reporter.phone} onChange={(e) => updateNested('reporter', 'phone', e.target.value)} error={errors.phone} placeholder="+91 " />
                  </Field>
                  <Field label="Email address" htmlFor="rep-email" required error={errors.email}>
                    <Input id="rep-email" type="email" value={values.reporter.email} onChange={(e) => updateNested('reporter', 'email', e.target.value)} error={errors.email} />
                  </Field>
                </div>

                <hr />
                <h3 style={{ fontSize: 'var(--fs-base)' }}>Police complaint details</h3>
                <div className="form-grid">
                  <Field label="Has an FIR / complaint been registered?" htmlFor="rep-fir" required>
                    <Select id="rep-fir" value={values.complaint.hasFir} onChange={(e) => updateNested('complaint', 'hasFir', e.target.value)}>
                      <option value="yes">Yes, registered</option>
                      <option value="no">Not yet registered</option>
                    </Select>
                  </Field>
                  <Field
                    label="FIR / complaint number"
                    htmlFor="rep-fir-no"
                    required={values.complaint.hasFir === 'yes'}
                    error={errors.complaintNo}
                  >
                    <Input
                      id="rep-fir-no"
                      value={values.complaint.complaintNo}
                      onChange={(e) => updateNested('complaint', 'complaintNo', e.target.value)}
                      error={errors.complaintNo}
                      placeholder="e.g. FIR/CCP/2026/0912"
                      disabled={values.complaint.hasFir !== 'yes'}
                    />
                  </Field>
                  <Field label="Complaint date" htmlFor="rep-fir-date">
                    <Input id="rep-fir-date" type="date" value={values.complaint.complaintDate} onChange={(e) => updateNested('complaint', 'complaintDate', e.target.value)} />
                  </Field>
                  <Field label="Nearest police station" htmlFor="rep-station" required>
                    <Select id="rep-station" value={values.complaint.station} onChange={(e) => updateNested('complaint', 'station', e.target.value)}>
                      {STATIONS.map((station) => (
                        <option key={station.id} value={station.id}>{station.name}</option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <div className="callout callout-neutral">
                  <ClipboardList aria-hidden="true" />
                  <p>
                    If no complaint has been registered yet, submit the report anyway and file one at the
                    station covering the last-seen area. Officers can attach the FIR number later.
                  </p>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="form-step">
                {Object.keys(errors).length > 0 && (
                  <div className="callout callout-danger" role="alert">
                    <AlertCircle aria-hidden="true" />
                    <p>Please confirm the declaration before submitting the report.</p>
                  </div>
                )}

                <div className="review-block">
                  <h4>
                    Missing person
                    <Button size="sm" variant="ghost" onClick={() => setStep(1)}>Edit</Button>
                  </h4>
                  <div className="row align-start gap-4" style={{ flexWrap: 'wrap' }}>
                    <div style={{ width: 84, height: 100, borderRadius: 8, overflow: 'hidden', flex: 'none', border: '1px solid var(--border)' }}>
                      {values.photo?.preview ? (
                        <img src={values.photo.preview} alt="Uploaded preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <Portrait seed={values.name || 'draft'} name={values.name || 'Draft report'} />
                      )}
                    </div>
                    <dl className="deflist grow">
                      <dt>Name</dt>
                      <dd>{values.name || '—'}</dd>
                      <dt>Age / gender</dt>
                      <dd>{values.age || '—'} yrs · {values.gender || '—'}</dd>
                      <dt>Clothing</dt>
                      <dd>{values.clothing || '—'}</dd>
                      <dt>Identifying marks</dt>
                      <dd>{values.identifyingMarks || 'None recorded'}</dd>
                      <dt>Photo</dt>
                      <dd>{values.photo ? (values.photo.source === 'sample' ? 'Demo portrait' : values.photo.name) : 'Not provided'}</dd>
                    </dl>
                  </div>
                </div>

                <div className="review-block">
                  <h4>
                    Last seen
                    <Button size="sm" variant="ghost" onClick={() => setStep(3)}>Edit</Button>
                  </h4>
                  <dl className="deflist">
                    <dt>Date & time</dt>
                    <dd>{values.lastSeen.date || '—'} {values.lastSeen.time}</dd>
                    <dt>Location</dt>
                    <dd>{values.lastSeen.landmark || '—'}, {values.lastSeen.area || '—'}</dd>
                    <dt>Coordinates</dt>
                    <dd className="mono">
                      {values.lastSeen.lat != null ? `${values.lastSeen.lat.toFixed(4)}, ${values.lastSeen.lng.toFixed(4)}` : 'Not pinned'}
                    </dd>
                    <dt>Circumstances</dt>
                    <dd>{values.lastSeen.description || '—'}</dd>
                  </dl>
                </div>

                <div className="review-block">
                  <h4>
                    Reporter & complaint
                    <Button size="sm" variant="ghost" onClick={() => setStep(4)}>Edit</Button>
                  </h4>
                  <dl className="deflist">
                    <dt>Reporter</dt>
                    <dd>{values.reporter.name || '—'} ({values.reporter.relation || '—'})</dd>
                    <dt>Contact</dt>
                    <dd>{values.reporter.phone || '—'} · {values.reporter.email || '—'}</dd>
                    <dt>FIR / complaint</dt>
                    <dd>{values.complaint.hasFir === 'yes' ? values.complaint.complaintNo : 'Not yet registered'}</dd>
                    <dt>Station</dt>
                    <dd>{STATIONS.find((station) => station.id === values.complaint.station)?.name}</dd>
                  </dl>
                </div>

                <label className="checkbox-row" htmlFor="submit-consent">
                  <input
                    id="submit-consent"
                    type="checkbox"
                    checked={values.consent}
                    onChange={(e) => update('consent', e.target.checked)}
                  />
                  <span>
                    I declare that the information provided is true to the best of my knowledge, and I
                    understand that AI candidates remain unverified until an officer confirms them.
                  </span>
                </label>
                {errors.consent && <span className="error-text">{errors.consent}</span>}
              </div>
            )}

            <div className="form-nav">
              <Button variant="default" icon={ArrowLeft} onClick={goBack} disabled={step === 1}>
                Back
              </Button>
              {step < 5 ? (
                <Button variant="primary" iconRight={ArrowRight} onClick={goNext}>
                  Continue
                </Button>
              ) : (
                <Button variant="primary" icon={Send} onClick={submit} disabled={submitting}>
                  {submitting ? 'Submitting report…' : 'Submit report'}
                </Button>
              )}
            </div>
          </div>
        </div>

        <aside className="col gap-4">
          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <ShieldCheck size={15} aria-hidden="true" /> What happens next
            </h3>
            <ol className="col gap-3 mt-3">
              {[
                ['Case registered', 'A reference number is issued immediately.'],
                ['Officer assigned', 'The station covering the last-seen area takes ownership.'],
                ['AI search begins', 'Authorised camera frames are compared with the photo.'],
                ['Candidates verified', 'An officer decides before anything reaches you.'],
              ].map(([title, text], index) => (
                <li key={title} style={{ display: 'flex', gap: 8 }} className="xs">
                  <span className="badge badge-neutral" style={{ height: 18 }}>{index + 1}</span>
                  <span>
                    <strong style={{ display: 'block', color: 'var(--text)' }}>{title}</strong>
                    <span className="muted">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: 'var(--fs-sm)' }}>Data you provide</h3>
            <p className="xs muted mt-2">
              Photographs and precise coordinates are biometric and location-sensitive. They are scoped to
              the case, never published, and retained for the configured period after closure.
            </p>
            <Button to="/privacy" size="sm" variant="ghost" iconRight={ArrowRight} className="mt-2">
              Privacy policy
            </Button>
          </div>

          <div className="callout callout-danger">
            <AlertCircle aria-hidden="true" />
            <p className="xs">
              <strong>This is not an emergency channel.</strong> If someone is in immediate danger, call
              112 now.
            </p>
          </div>
        </aside>
      </div>
    </>
  )
}
