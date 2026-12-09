import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Form'
import { DEMO_ACCOUNTS } from '../../data/mockData'
import { portalHome, useAuth } from '../../lib/auth'
import { useToast } from '../../lib/toast'
import { isEmail, minLen } from '../../lib/utils'

const ROLE_COPY = {
  family: {
    title: 'Family sign in',
    subtitle: 'Access your reports, case timeline and verified detection alerts.',
    redirectNote: 'New here? Create a family account to file a report.',
  },
  police: {
    title: 'Police officer sign in',
    subtitle: 'Command-centre access is provisioned by an administrator and linked to your badge number.',
    redirectNote: 'Officer accounts are created by your station administrator.',
  },
  admin: {
    title: 'Administrator sign in',
    subtitle: 'Restricted access to platform configuration, cameras and audit records.',
    redirectNote: 'Administrator accounts require multi-factor verification in production.',
  },
}

export default function LoginPage({ role = 'family' }) {
  const copy = ROLE_COPY[role]
  const demo = DEMO_ACCOUNTS.find((account) => account.role === role)
  const { login, pending } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const update = (key) => (event) => {
    const value = key === 'remember' ? event.target.checked : event.target.value
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setFormError('')
    const next = {}
    if (!isEmail(values.email)) next.email = 'Enter the email address registered to this portal.'
    if (!minLen(values.password, 8)) next.password = 'Password must be at least 8 characters.'
    setErrors(next)
    if (Object.keys(next).length) return

    try {
      const profile = await login({ role, ...values })
      const target = location.state?.from || portalHome(profile.role)
      navigate(target, { replace: true })
    } catch (error) {
      setFormError(error.message || 'Sign in failed. Please try again.')
      toast.error('Sign in failed', error.message)
    }
  }

  const fillDemo = () => {
    setValues({ email: demo.email, password: demo.password, remember: false })
    setErrors({})
    setFormError('')
  }

  return (
    <AuthLayout
      role={role}
      title={copy.title}
      subtitle={copy.subtitle}
      footer={
        role === 'family' ? (
          <>
            <p>
              New to Sentinel Trace? <Link to="/register">Create a family account</Link>
            </p>
            <p className="mt-2">
              Forgot your password? <Link to="/forgot-password">Reset it here</Link>
            </p>
          </>
        ) : (
          <p>{copy.redirectNote}</p>
        )
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && (
          <div className="callout callout-danger" role="alert">
            <AlertCircle aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        <Field label="Work or registered email" htmlFor="login-email" required error={errors.email}>
          <Input
            id="login-email"
            type="email"
            autoComplete="username"
            placeholder={role === 'family' ? 'you@example.com' : `officer@${role}.example.gov`}
            value={values.email}
            onChange={update('email')}
            error={errors.email}
          />
        </Field>

        <Field label="Password" htmlFor="login-password" required error={errors.password}>
          <div className="input-icon" style={{ position: 'relative' }}>
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={values.password}
              onChange={update('password')}
              error={errors.password}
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

        <div className="between">
          <label className="checkbox-row" htmlFor="remember">
            <input id="remember" type="checkbox" checked={values.remember} onChange={update('remember')} />
            <span>Keep me signed in on this device</span>
          </label>
          <Link to="/forgot-password" className="small">Forgot password?</Link>
        </div>

        <Button type="submit" variant="primary" size="lg" icon={ShieldCheck} iconRight={ArrowRight} disabled={pending} block>
          {pending ? 'Verifying…' : `Sign in to ${role === 'admin' ? 'administration' : role === 'police' ? 'command centre' : 'family portal'}`}
        </Button>

        <p className="xs muted center">
          Sessions expire after 45 minutes of inactivity. Credentials are never stored in your browser.
        </p>
      </form>

      <div className="auth-demo">
        <div className="between" style={{ marginBottom: 6 }}>
          <strong style={{ color: 'var(--text-soft)' }}>Demo credentials</strong>
          <button type="button" className="btn-link" onClick={fillDemo} style={{ fontSize: 'var(--fs-xs)' }}>
            Use these
          </button>
        </div>
        <p>
          Email <code>{demo.email}</code>
          <br />
          Password <code>{demo.password}</code>
        </p>
        <p style={{ marginTop: 6 }}>Demo accounts are intentionally public; no real credentials are involved.</p>
      </div>

      <div className="row gap-3 mt-5" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
        <span className="xs muted">Other portals:</span>
        {['family', 'police', 'admin']
          .filter((item) => item !== role)
          .map((item) => (
            <Link key={item} to={`/login/${item}`} className="xs" style={{ textTransform: 'capitalize' }}>
              {item}
            </Link>
          ))}
      </div>
    </AuthLayout>
  )
}
