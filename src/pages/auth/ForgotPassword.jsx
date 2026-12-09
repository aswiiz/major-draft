import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowRight, KeyRound, MailCheck } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Form'
import { useToast } from '../../lib/toast'
import { isEmail } from '../../lib/utils'
import { requestPasswordReset } from '../../services/authService'

export default function ForgotPassword() {
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!isEmail(email)) {
      setError('Enter the email address registered to your account.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await requestPasswordReset({ email })
      setSent(true)
      toast.success('Reset instructions prepared', 'In this demo no email is actually sent.')
    } catch (err) {
      setFormError(err.message || 'We could not process that request.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      role="family"
      title={sent ? 'Check your inbox' : 'Reset your password'}
      subtitle={
        sent
          ? 'If an account exists for that address, a reset link has been prepared.'
          : 'Enter the email address registered to your account. We will send a time-limited reset link.'
      }
      backTo="/login/family"
      backLabel="Back to family sign in"
      footer={
        <p>
          Remembered it? <Link to="/login/family">Return to sign in</Link>
        </p>
      }
    >
      {sent ? (
        <div className="col gap-4">
          <div className="callout" role="status">
            <MailCheck aria-hidden="true" />
            <p>
              Reset instructions for <strong>{email}</strong> are ready. The link expires in 30 minutes and
              can only be used once.
            </p>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: 'var(--fs-sm)' }}>Demonstration build</h3>
            <p className="small muted mt-2">
              Email delivery is not connected in this frontend demo. Use the public demo credentials shown
              on the sign-in page, or continue to the verification screen to see the OTP flow.
            </p>
          </div>

          <Button to="/verify-otp" variant="primary" icon={KeyRound} iconRight={ArrowRight} block>
            Continue to verification
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setSent(false)
              setEmail('')
            }}
            block
          >
            Use a different email
          </Button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          {formError && (
            <div className="callout callout-danger" role="alert">
              <AlertCircle aria-hidden="true" />
              <p>{formError}</p>
            </div>
          )}

          <Field
            label="Registered email address"
            htmlFor="reset-email"
            required
            error={error}
            hint="For security we do not confirm whether an address is registered."
          >
            <Input
              id="reset-email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setError('')
              }}
              error={error}
            />
          </Field>

          <Button type="submit" variant="primary" size="lg" icon={KeyRound} disabled={submitting} block>
            {submitting ? 'Preparing reset link…' : 'Send reset link'}
          </Button>

          <p className="xs muted center">
            Police and administrator accounts must contact their station administrator to reset access.
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
