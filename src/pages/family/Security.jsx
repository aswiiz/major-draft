import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, KeyRound, LogOut, MonitorSmartphone, ShieldCheck, Smartphone } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'
import { Field, Input, Switch } from '../../components/ui/Form'
import Modal from '../../components/ui/Modal'
import { useAuth } from '../../lib/auth'
import { useToast } from '../../lib/toast'
import { formatDateTime } from '../../lib/utils'
import { changePassword } from '../../services/authService'

const strengthOf = (password) => {
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  return score
}

export default function FamilySecurity() {
  const { logout, expiresAt } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [twoFactor, setTwoFactor] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)

  const score = strengthOf(values.newPassword)
  const strengthLabel = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'][score]

  const update = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const next = {}
    if (values.currentPassword.length < 8) next.currentPassword = 'Enter your current password.'
    if (values.newPassword.length < 8) next.newPassword = 'Use at least 8 characters.'
    if (values.newPassword === values.currentPassword) next.newPassword = 'Choose a password you have not used before.'
    if (values.confirmPassword !== values.newPassword) next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    try {
      await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword })
      toast.success('Password updated', 'Other sessions would be signed out in a production deployment.')
      setValues({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      setErrors({ currentPassword: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  const signOutAll = async () => {
    await logout('logout')
    navigate('/login/family', { replace: true })
  }

  return (
    <>
      <PageHeader
        title="Account security"
        description="Manage your password, verification and active sessions."
      />

      <div className="grid-2 split-aside align-start">
        <div className="col gap-4">
          <form className="card" onSubmit={submit} noValidate>
            <div className="card-head">
              <div>
                <h2 className="card-title"><KeyRound aria-hidden="true" /> Change password</h2>
                <p className="card-sub">Use a unique password you do not use elsewhere</p>
              </div>
            </div>
            <div className="card-body col gap-4">
              <Field label="Current password" htmlFor="sec-current" required error={errors.currentPassword}>
                <Input id="sec-current" type="password" autoComplete="current-password" value={values.currentPassword} onChange={update('currentPassword')} error={errors.currentPassword} />
              </Field>
              <Field
                label="New password"
                htmlFor="sec-new"
                required
                error={errors.newPassword}
                hint="At least 8 characters. A longer passphrase is stronger than a short complex password."
              >
                <Input id="sec-new" type="password" autoComplete="new-password" value={values.newPassword} onChange={update('newPassword')} error={errors.newPassword} />
              </Field>
              {values.newPassword && (
                <div className="meter-row">
                  <div className="between">
                    <span>Password strength</span>
                    <span className="strong" style={{ color: score >= 4 ? 'var(--green-700)' : score >= 3 ? 'var(--amber-700)' : 'var(--red-700)' }}>
                      {strengthLabel}
                    </span>
                  </div>
                  <div className="progress progress-sm">
                    <span
                      style={{
                        width: `${(score / 5) * 100}%`,
                        background: score >= 4 ? 'var(--green-600)' : score >= 3 ? 'var(--amber-600)' : 'var(--red-600)',
                      }}
                    />
                  </div>
                </div>
              )}
              <Field label="Confirm new password" htmlFor="sec-confirm" required error={errors.confirmPassword}>
                <Input id="sec-confirm" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={update('confirmPassword')} error={errors.confirmPassword} />
              </Field>
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <Button type="submit" variant="primary" icon={ShieldCheck} disabled={submitting}>
                  {submitting ? 'Updating…' : 'Update password'}
                </Button>
              </div>
            </div>
          </form>

          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title"><MonitorSmartphone aria-hidden="true" /> Active sessions</h2>
                <p className="card-sub">Devices currently signed in to this account</p>
              </div>
              <Button size="sm" variant="ghost" icon={LogOut} onClick={() => setConfirmSignOut(true)}>
                Sign out all
              </Button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {[
                { device: 'Chrome · Windows 11', place: 'Central District, IN', current: true, at: Date.now() },
                { device: 'Safari · iPhone 14', place: 'Central District, IN', current: false, at: Date.now() - 1000 * 60 * 60 * 26 },
              ].map((session) => (
                <div className="row-item" key={session.device}>
                  <span className="statcard-icon" style={{ width: 32, height: 32 }}>
                    <Smartphone aria-hidden="true" />
                  </span>
                  <div>
                    <strong className="small">{session.device}</strong>
                    <p className="xs muted">{session.place} · {session.current ? 'Active now' : `Last active ${formatDateTime(new Date(session.at).toISOString())}`}</p>
                  </div>
                  {session.current ? (
                    <span className="badge badge-success">This device</span>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toast.success('Session revoked', 'The device will be signed out at its next request.')}
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <div className="card-foot">
              <span>Session expires {expiresAt ? formatDateTime(new Date(expiresAt).toISOString()) : '—'}</span>
              <span className="xs">45-minute idle limit</span>
            </div>
          </div>
        </div>

        <div className="col gap-4">
          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <ShieldCheck size={15} aria-hidden="true" /> Two-step verification
            </h3>
            <p className="xs muted mt-2">
              Require a one-time code from your registered mobile when signing in from a new device.
            </p>
            <div className="mt-3">
              <Switch
                id="two-factor"
                checked={twoFactor}
                onChange={(checked) => {
                  setTwoFactor(checked)
                  toast.info(checked ? 'Two-step verification enabled' : 'Two-step verification disabled', 'Demo build — no code is sent.')
                }}
                label={twoFactor ? 'Enabled for this account' : 'Currently disabled'}
              />
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: 'var(--fs-sm)' }}>Verified contact</h3>
            <p className="small mt-2">+91 98450 11223</p>
            <span className="badge badge-success mt-2">Verified via OTP</span>
            <p className="xs muted mt-3">
              Changing your number requires re-verification with a one-time code.
            </p>
            <Button to="/verify-otp" size="sm" variant="default" className="mt-3" block>
              Re-verify number
            </Button>
          </div>

          <div className="callout callout-warning">
            <AlertTriangle aria-hidden="true" />
            <p className="xs">
              <strong>Never share a verification code.</strong> Police officers will never ask for your
              password or a code by phone.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        title="Sign out of all devices?"
        description="You will need to sign in again on every device, including this one."
        footer={
          <>
            <Button variant="default" onClick={() => setConfirmSignOut(false)}>Cancel</Button>
            <Button variant="danger" icon={LogOut} onClick={signOutAll}>Sign out everywhere</Button>
          </>
        }
      >
        <p className="small soft">
          Any unsaved form content will be lost. Case data is not affected — it remains with the police
          station.
        </p>
      </Modal>
    </>
  )
}
