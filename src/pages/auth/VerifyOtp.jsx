import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { useToast } from '../../lib/toast'
import { verifyOtp } from '../../services/authService'

const LENGTH = 6
const RESEND_SECONDS = 30

export default function VerifyOtp() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const email = location.state?.email
  const phone = location.state?.phone

  const [digits, setDigits] = useState(Array(LENGTH).fill(''))
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [seconds, setSeconds] = useState(RESEND_SECONDS)
  const refs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])

  const setDigit = (index, value) => {
    const clean = value.replace(/\D/g, '')
    if (!clean) {
      setDigits((current) => current.map((digit, i) => (i === index ? '' : digit)))
      return
    }
    setDigits((current) => {
      const next = [...current]
      clean.split('').forEach((char, offset) => {
        if (index + offset < LENGTH) next[index + offset] = char
      })
      return next
    })
    const target = Math.min(index + clean.length, LENGTH - 1)
    refs.current[target]?.focus()
  }

  const onKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < LENGTH - 1) refs.current[index + 1]?.focus()
  }

  const submit = async (event) => {
    event.preventDefault()
    const code = digits.join('')
    if (code.length !== LENGTH) {
      setError('Enter all six digits of the verification code.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await verifyOtp({ code })
      toast.success('Contact verified', 'Your account is ready. Please sign in to continue.')
      navigate('/login/family', { replace: true })
    } catch (err) {
      setError(err.message || 'Verification failed. Check the code and try again.')
      setDigits(Array(LENGTH).fill(''))
      refs.current[0]?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      role="family"
      title="Verify your contact number"
      subtitle={`We sent a six-digit code${phone ? ` to ${phone}` : ''}. Enter it below to activate your account.`}
      backTo="/register"
      backLabel="Back to registration"
      footer={
        <p>
          Wrong email or number? <Link to="/register">Start registration again</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {email && (
          <div className="callout callout-neutral">
            <ShieldCheck aria-hidden="true" />
            <p className="xs">
              Verifying account for <strong>{email}</strong>. The code expires in 10 minutes.
            </p>
          </div>
        )}

        {error && (
          <div className="callout callout-danger" role="alert">
            <AlertCircle aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        <fieldset>
          <legend className="label" style={{ marginBottom: 8 }}>Verification code</legend>
          <div className="row gap-2" style={{ justifyContent: 'space-between' }}>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(node) => {
                  refs.current[index] = node
                }}
                className="input"
                style={{ width: 52, height: 56, textAlign: 'center', fontSize: 'var(--fs-xl)', fontWeight: 600, padding: 0 }}
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${index + 1} of ${LENGTH}`}
                maxLength={LENGTH}
                value={digit}
                onChange={(event) => setDigit(index, event.target.value)}
                onKeyDown={(event) => onKeyDown(index, event)}
                onPaste={(event) => {
                  event.preventDefault()
                  setDigit(0, event.clipboardData.getData('text'))
                }}
              />
            ))}
          </div>
        </fieldset>

        <Button type="submit" variant="primary" size="lg" icon={ShieldCheck} iconRight={ArrowRight} disabled={submitting} block>
          {submitting ? 'Verifying…' : 'Verify and continue'}
        </Button>

        <div className="between">
          <span className="xs muted">
            {seconds > 0 ? `Resend available in ${seconds}s` : 'Didn’t receive the code?'}
          </span>
          <button
            type="button"
            className="btn-link xs"
            disabled={seconds > 0}
            style={seconds > 0 ? { color: 'var(--text-muted)', cursor: 'not-allowed' } : undefined}
            onClick={() => {
              setSeconds(RESEND_SECONDS)
              toast.info('Code resent', 'Demo build: use 123456 to continue.')
            }}
          >
            <RotateCcw size={12} style={{ display: 'inline', marginRight: 4 }} aria-hidden="true" />
            Resend code
          </button>
        </div>

        <div className="auth-demo">
          <div className="between" style={{ marginBottom: 6 }}>
            <strong style={{ color: 'var(--text-soft)' }}>Demo verification code</strong>
            <button
              type="button"
              className="btn-link"
              style={{ fontSize: 'var(--fs-xs)' }}
              onClick={() => {
                setDigits(['1', '2', '3', '4', '5', '6'])
                setError('')
              }}
            >
              Fill code
            </button>
          </div>
          <p>Use <code>123456</code>. Any other code is rejected so the error state can be reviewed.</p>
        </div>
      </form>
    </AuthLayout>
  )
}
