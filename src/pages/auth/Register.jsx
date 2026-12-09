import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, UserPlus } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { Field, Input, Select } from '../../components/ui/Form'
import { useToast } from '../../lib/toast'
import { isEmail, isPhone, minLen, validate } from '../../lib/utils'
import { registerFamily } from '../../services/authService'

const RULES = {
  name: [{ test: (v) => (minLen(v, 3) ? '' : 'Enter your full name as it appears on your ID.') }],
  email: [{ test: (v) => (isEmail(v) ? '' : 'Enter a valid email address.') }],
  phone: [{ test: (v) => (isPhone(v) ? '' : 'Enter a reachable mobile number.') }],
  relation: [{ test: (v) => (v ? '' : 'Select your relationship to the missing person.') }],
  password: [
    { test: (v) => (minLen(v, 8) ? '' : 'Use at least 8 characters.') },
    { test: (v) => (/[A-Z]/.test(v) && /\d/.test(v) ? '' : 'Include one uppercase letter and one number.') },
  ],
  confirm: [{ test: (v, values) => (v === values.password ? '' : 'Passwords do not match.') }],
  consent: [{ test: (v) => (v ? '' : 'You must accept the privacy policy to continue.') }],
}

const INITIAL = {
  name: '',
  email: '',
  phone: '',
  relation: '',
  city: '',
  password: '',
  confirm: '',
  consent: false,
}

export default function Register() {
  const navigate = useNavigate()
  const toast = useToast()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')

  const update = (key) => (event) => {
    const value = key === 'consent' ? event.target.checked : event.target.value
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setFormError('')
    const next = validate(values, RULES)
    setErrors(next)
    if (Object.keys(next).length) {
      toast.error('Some details need attention', 'Review the highlighted fields before continuing.')
      return
    }
    setSubmitting(true)
    try {
      await registerFamily(values)
      toast.success('Account created', 'Enter the verification code sent to your mobile number.')
      navigate('/verify-otp', { state: { email: values.email, phone: values.phone, flow: 'register' } })
    } catch (error) {
      setFormError(error.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      role="family"
      title="Create a family account"
      subtitle="Register once to file reports, follow the investigation timeline and receive verified alerts."
      backTo="/login/family"
      backLabel="Back to family sign in"
      footer={
        <p>
          Already registered? <Link to="/login/family">Sign in instead</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && (
          <div className="callout callout-danger" role="alert">
            <AlertCircle aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        <Field label="Full name" htmlFor="reg-name" required error={errors.name}>
          <Input id="reg-name" value={values.name} onChange={update('name')} error={errors.name} autoComplete="name" placeholder="e.g. Priya Sharma" />
        </Field>

        <div className="form-grid">
          <Field label="Email address" htmlFor="reg-email" required error={errors.email}>
            <Input id="reg-email" type="email" value={values.email} onChange={update('email')} error={errors.email} autoComplete="email" placeholder="you@example.com" />
          </Field>
          <Field label="Mobile number" htmlFor="reg-phone" required error={errors.phone}>
            <Input id="reg-phone" type="tel" value={values.phone} onChange={update('phone')} error={errors.phone} autoComplete="tel" placeholder="+91 98450 00000" />
          </Field>
        </div>

        <div className="form-grid">
          <Field label="Relationship to the person" htmlFor="reg-relation" required error={errors.relation}>
            <Select id="reg-relation" value={values.relation} onChange={update('relation')} error={errors.relation}>
              <option value="">Select relationship</option>
              <option>Parent</option>
              <option>Child</option>
              <option>Sibling</option>
              <option>Spouse</option>
              <option>Relative</option>
              <option>Guardian</option>
              <option>Friend</option>
              <option>Other</option>
            </Select>
          </Field>
          <Field label="City / district" htmlFor="reg-city" hint="Used to route your report to the right station.">
            <Input id="reg-city" value={values.city} onChange={update('city')} autoComplete="address-level2" placeholder="e.g. Central District" />
          </Field>
        </div>

        <div className="form-grid">
          <Field
            label="Password"
            htmlFor="reg-password"
            required
            error={errors.password}
            hint="8+ characters, one uppercase letter and one number."
          >
            <div style={{ position: 'relative' }}>
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={values.password}
                onChange={update('password')}
                error={errors.password}
                autoComplete="new-password"
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="icon-btn"
                style={{ position: 'absolute', right: 2, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32 }}
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>
          <Field label="Confirm password" htmlFor="reg-confirm" required error={errors.confirm}>
            <Input
              id="reg-confirm"
              type="password"
              value={values.confirm}
              onChange={update('confirm')}
              error={errors.confirm}
              autoComplete="new-password"
            />
          </Field>
        </div>

        <label className="checkbox-row" htmlFor="reg-consent">
          <input id="reg-consent" type="checkbox" checked={values.consent} onChange={update('consent')} />
          <span>
            I agree to the <Link to="/terms">terms</Link> and <Link to="/privacy">privacy policy</Link>, and confirm
            I am authorised to report this person missing.
          </span>
        </label>
        {errors.consent && <span className="error-text">{errors.consent}</span>}

        <Button type="submit" variant="primary" size="lg" icon={UserPlus} iconRight={ArrowRight} disabled={submitting} block>
          {submitting ? 'Creating account…' : 'Create account and continue'}
        </Button>

        <div className="callout callout-neutral">
          <AlertCircle aria-hidden="true" />
          <p className="xs">
            Police and administrator accounts cannot be self-registered. They are provisioned by an
            administrator and linked to a badge number and station.
          </p>
        </div>
      </form>
    </AuthLayout>
  )
}
