import { useState } from 'react'
import { Mail, MapPin, Phone, Save, UserRound } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Avatar from '../../components/shared/Avatar'
import Button from '../../components/ui/Button'
import { Field, Input, Select, Switch } from '../../components/ui/Form'
import { useAuth } from '../../lib/auth'
import { useToast } from '../../lib/toast'
import { isEmail, isPhone, minLen, validate } from '../../lib/utils'

const RULES = {
  name: [{ test: (v) => (minLen(v, 3) ? '' : 'Enter your full name.') }],
  email: [{ test: (v) => (isEmail(v) ? '' : 'Enter a valid email address.') }],
  phone: [{ test: (v) => (isPhone(v) ? '' : 'Enter a valid phone number.') }],
  address: [{ test: (v) => (minLen(v, 6) ? '' : 'Enter your city or district.') }],
}

export default function FamilyProfile() {
  const { profile } = useAuth()
  const toast = useToast()
  const [saving, setSaving] = useState(false)
  const [values, setValues] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    relation: 'Mother',
    address: 'Central District, Bengaluru',
    alternate: '',
    language: 'English',
  })
  const [errors, setErrors] = useState({})
  const [prefs, setPrefs] = useState({
    caseUpdates: true,
    detectionAlerts: true,
    sms: true,
    email: true,
    weeklySummary: false,
  })

  const update = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const save = async (event) => {
    event.preventDefault()
    const next = validate(values, RULES)
    setErrors(next)
    if (Object.keys(next).length) {
      toast.error('Check the highlighted fields')
      return
    }
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setSaving(false)
    toast.success('Profile updated', 'Contact changes are visible to your investigating officer.')
  }

  return (
    <>
      <PageHeader
        title="Profile"
        description="Your contact details are shared only with the officer handling your case."
      />

      <div className="grid-2 split-aside align-start">
        <form className="card" onSubmit={save} noValidate>
          <div className="card-head">
            <div>
              <h2 className="card-title"><UserRound aria-hidden="true" /> Personal details</h2>
              <p className="card-sub">Used to contact you about active reports</p>
            </div>
            <span className="badge badge-success">Verified account</span>
          </div>
          <div className="card-body">
            <div className="form-grid">
              <Field label="Full name" htmlFor="prof-name" required error={errors.name}>
                <Input id="prof-name" value={values.name} onChange={update('name')} error={errors.name} autoComplete="name" />
              </Field>
              <Field label="Relationship (primary)" htmlFor="prof-relation">
                <Select id="prof-relation" value={values.relation} onChange={update('relation')}>
                  <option>Mother</option>
                  <option>Father</option>
                  <option>Guardian</option>
                  <option>Sibling</option>
                  <option>Spouse</option>
                  <option>Relative</option>
                  <option>Friend</option>
                </Select>
              </Field>
              <Field label="Email address" htmlFor="prof-email" required error={errors.email}>
                <Input id="prof-email" type="email" value={values.email} onChange={update('email')} error={errors.email} autoComplete="email" />
              </Field>
              <Field label="Mobile number" htmlFor="prof-phone" required error={errors.phone} hint="Officers may call this number at any hour during an active search.">
                <Input id="prof-phone" type="tel" value={values.phone} onChange={update('phone')} error={errors.phone} autoComplete="tel" />
              </Field>
              <Field label="City / district" htmlFor="prof-address" required error={errors.address}>
                <Input id="prof-address" value={values.address} onChange={update('address')} error={errors.address} autoComplete="address-level2" />
              </Field>
              <Field label="Alternate contact" htmlFor="prof-alt" hint="Optional second number">
                <Input id="prof-alt" type="tel" value={values.alternate} onChange={update('alternate')} placeholder="+91 " />
              </Field>
              <Field label="Preferred language" htmlFor="prof-language" className="span-2">
                <Select id="prof-language" value={values.language} onChange={update('language')}>
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Kannada</option>
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Urdu</option>
                </Select>
              </Field>
            </div>

            <div className="form-nav">
              <span className="xs muted">Changes are logged for accountability.</span>
              <Button type="submit" variant="primary" icon={Save} disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </div>
        </form>

        <div className="col gap-4">
          <div className="card card-pad center">
            <Avatar name={values.name} size="xl" className="avatar-ring" />
            <h3 style={{ fontSize: 'var(--fs-md)', marginTop: 12 }}>{values.name}</h3>
            <p className="xs muted">{profile?.userId} · Family account</p>
            <div className="col gap-2 mt-4" style={{ textAlign: 'left' }}>
              <span className="row gap-2 small muted"><Mail size={14} aria-hidden="true" /> {values.email}</span>
              <span className="row gap-2 small muted"><Phone size={14} aria-hidden="true" /> {values.phone}</span>
              <span className="row gap-2 small muted"><MapPin size={14} aria-hidden="true" /> {values.address}</span>
            </div>
            <Button to="/family/security" size="sm" variant="default" className="mt-4" block>
              Account security
            </Button>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">Notification preferences</h2>
                <p className="card-sub">How we reach you about active cases</p>
              </div>
            </div>
            <div className="card-body col gap-3">
              {[
                ['caseUpdates', 'Case status updates', 'Officer notes and status changes'],
                ['detectionAlerts', 'Verified detection alerts', 'Only after an officer confirms a match'],
                ['sms', 'SMS', 'Critical updates to your mobile number'],
                ['email', 'Email', 'Summaries and receipt copies'],
                ['weeklySummary', 'Weekly digest', 'A weekly summary while a case is open'],
              ].map(([key, title, note]) => (
                <div key={key} className="between" style={{ alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <strong className="small" style={{ fontWeight: 500 }}>{title}</strong>
                    <p className="xs muted">{note}</p>
                  </div>
                  <Switch
                    id={`pref-${key}`}
                    checked={prefs[key]}
                    onChange={(checked) => {
                      setPrefs((current) => ({ ...current, [key]: checked }))
                      toast.success('Preference updated', `${title} ${checked ? 'enabled' : 'disabled'}.`)
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
