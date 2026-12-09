import { useState } from 'react'
import { Building2, CheckCircle2, Clock, Mail, MessageSquare, PhoneCall, Send } from 'lucide-react'
import Button from '../../components/ui/Button'
import { Field, Input, Select, Textarea } from '../../components/ui/Form'
import { useToast } from '../../lib/toast'
import { isEmail, minLen, validate } from '../../lib/utils'

const RULES = {
  name: [{ test: (v) => (minLen(v, 2) ? '' : 'Enter your full name.') }],
  email: [{ test: (v) => (isEmail(v) ? '' : 'Enter a valid email address.') }],
  subject: [{ test: (v) => (v ? '' : 'Choose a subject.') }],
  message: [{ test: (v) => (minLen(v, 20) ? '' : 'Please describe your query in at least 20 characters.') }],
}

const CHANNELS = [
  {
    icon: PhoneCall,
    title: 'Missing person helpline',
    value: '1098 / 112',
    note: '24×7 national emergency response',
    href: 'tel:112',
  },
  {
    icon: Building2,
    title: 'Central City control room',
    value: '+91 80 2200 1100',
    note: 'Mon–Sun · 24 hours',
    href: 'tel:+918022001100',
  },
  {
    icon: Mail,
    title: 'Platform support',
    value: 'support@sentinel.example.gov',
    note: 'Replies within one working day',
    href: 'mailto:support@sentinel.example.gov',
  },
]

export default function Contact() {
  const toast = useToast()
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const update = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values, RULES)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      toast.error('Check the highlighted fields', 'A few details are missing or invalid.')
      return
    }
    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    setSubmitting(false)
    setSent(true)
    toast.success('Message captured', 'This demo does not transmit messages to a server.')
  }

  return (
    <>
      <section className="band section-pad-sm">
        <div className="container">
          <span className="eyebrow"><MessageSquare size={13} aria-hidden="true" /> Contact</span>
          <h1 className="section-title" style={{ marginTop: 12 }}>Talk to the Sentinel Trace team</h1>
          <p className="section-lead">
            For an emergency, always call the national helpline first. Use this form for platform
            questions, station onboarding or data-protection requests.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <div className="col gap-3">
                {CHANNELS.map((channel) => {
                  const Icon = channel.icon
                  return (
                    <a
                      key={channel.title}
                      href={channel.href}
                      className="card card-pad row align-start"
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      <span className="statcard-icon info" style={{ width: 38, height: 38 }}><Icon aria-hidden="true" /></span>
                      <div>
                        <strong className="small">{channel.title}</strong>
                        <p className="strong" style={{ fontSize: 'var(--fs-md)' }}>{channel.value}</p>
                        <p className="xs muted">{channel.note}</p>
                      </div>
                    </a>
                  )
                })}
              </div>

              <div className="card card-pad mt-4">
                <h2 style={{ fontSize: 'var(--fs-sm)' }} className="row gap-2">
                  <Clock size={15} aria-hidden="true" /> Office hours
                </h2>
                <div className="deflist mt-3">
                  <dt>Control room</dt>
                  <dd>24 hours, every day</dd>
                  <dt>Platform support</dt>
                  <dd>Mon–Fri, 09:00–19:00 IST</dd>
                  <dt>Data protection officer</dt>
                  <dd>Mon–Fri, 10:00–17:00 IST</dd>
                </div>
              </div>

              <div className="callout callout-danger mt-4">
                <PhoneCall aria-hidden="true" />
                <p>
                  <strong>If someone is in immediate danger, call 112.</strong> Do not wait for a form
                  response. The platform is a coordination tool, not an emergency dispatch service.
                </p>
              </div>
            </div>

            <div className="card">
              <div className="card-head">
                <div>
                  <h2 className="card-title"><Send aria-hidden="true" /> Send a message</h2>
                  <p className="card-sub">We reply to platform and policy queries only</p>
                </div>
              </div>
              <div className="card-body">
                {sent ? (
                  <div className="empty" role="status">
                    <span className="empty-icon" style={{ background: 'var(--green-100)', color: 'var(--green-700)' }}>
                      <CheckCircle2 size={22} aria-hidden="true" />
                    </span>
                    <h3>Message captured</h3>
                    <p>
                      Your message has been recorded in this session. The demonstration build does not
                      connect to a mail service, so nothing was transmitted. For a real deployment, this
                      form posts to <code className="mono">/api/support/messages/</code>.
                    </p>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => {
                        setSent(false)
                        setValues({ name: '', email: '', subject: '', message: '' })
                      }}
                    >
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form className="auth-form" onSubmit={submit} noValidate>
                    <Field label="Full name" htmlFor="contact-name" required error={errors.name}>
                      <Input
                        id="contact-name"
                        value={values.name}
                        onChange={update('name')}
                        error={errors.name}
                        autoComplete="name"
                        placeholder="Your name"
                      />
                    </Field>
                    <Field label="Email address" htmlFor="contact-email" required error={errors.email}>
                      <Input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={update('email')}
                        error={errors.email}
                        autoComplete="email"
                        placeholder="you@example.com"
                      />
                    </Field>
                    <Field label="Subject" htmlFor="contact-subject" required error={errors.subject}>
                      <Select id="contact-subject" value={values.subject} onChange={update('subject')} error={errors.subject}>
                        <option value="">Select a subject</option>
                        <option value="case">Question about an existing case</option>
                        <option value="station">Police station onboarding</option>
                        <option value="privacy">Privacy or data request</option>
                        <option value="technical">Technical support</option>
                        <option value="other">Something else</option>
                      </Select>
                    </Field>
                    <Field
                      label="Message"
                      htmlFor="contact-message"
                      required
                      error={errors.message}
                      hint="Do not include medical details, identity documents or full addresses."
                    >
                      <Textarea
                        id="contact-message"
                        value={values.message}
                        onChange={update('message')}
                        error={errors.message}
                        rows={5}
                        placeholder="How can we help?"
                      />
                    </Field>
                    <Button type="submit" variant="primary" icon={Send} disabled={submitting}>
                      {submitting ? 'Sending…' : 'Send message'}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
