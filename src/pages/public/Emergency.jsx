import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FilePlus2,
  PhoneCall,
  ShieldCheck,
  Siren,
  Users,
  XCircle,
} from 'lucide-react'
import Button from '../../components/ui/Button'

const HELPLINES = [
  ['National emergency', '112', 'Police, fire and ambulance — 24×7'],
  ['Missing children', '1098', 'Childline India — 24×7'],
  ['Women’s helpline', '181', 'Support and rescue coordination'],
  ['Senior citizens', '14567', 'Elder line — assistance and reporting'],
  ['Central City control room', '+91 80 2200 1100', 'Direct line to the duty officer'],
]

const FIRST_30 = [
  ['Call 112 immediately', 'There is no waiting period to report a missing person in India, especially for a child or a vulnerable adult.'],
  ['Note the last confirmed sighting', 'Exact time, place, clothing and direction of travel. Write it down before details blur.'],
  ['Check the obvious places', 'Neighbours, relatives, school or workplace, regular transport stops and nearby hospitals.'],
  ['File a police complaint', 'Ask for the FIR or complaint number. You will need it for the platform report.'],
  ['Bring a recent photograph', 'A clear, front-facing photo from the last six months improves matching quality.'],
]

const DOS = [
  'Call emergency services first — the platform does not dispatch responders.',
  'Report to the police station covering the last-seen area.',
  'Keep your phone reachable; officers may need immediate clarification.',
  'Tell the investigating officer about medical conditions or cognitive impairments.',
]

const DONTS = [
  'Do not confront or pursue a suspected sighting yourself.',
  'Do not share candidate images or unverified claims on social media.',
  'Do not approach a person you believe you have recognised — call the officer.',
  'Do not delay a report because you think it is “too early”.',
]

export default function Emergency() {
  return (
    <>
      <section style={{ background: 'var(--red-700)', color: '#fff' }}>
        <div className="container section-pad-sm">
          <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
            <Siren size={12} aria-hidden="true" /> Emergency help
          </span>
          <h1 className="section-title" style={{ color: '#fff', marginTop: 12 }}>
            If someone is missing, call for help now.
          </h1>
          <p style={{ color: '#ffe4e6', fontSize: 'var(--fs-md)', marginTop: 12, maxWidth: '62ch' }}>
            Sentinel Trace supports an investigation. It does not replace emergency services and no one
            monitors this page for urgent reports. Calling 112 is always the fastest first step.
          </p>
          <div className="row gap-3 mt-5" style={{ flexWrap: 'wrap' }}>
            <Button href="tel:112" variant="default" size="lg" icon={PhoneCall} style={{ background: '#fff', color: 'var(--red-700)', borderColor: '#fff' }}>
              Call 112
            </Button>
            <Button to="/register" variant="light" size="lg" icon={FilePlus2}>
              File a platform report
            </Button>
          </div>
        </div>
      </section>

      <section className="section-pad-sm">
        <div className="container">
          <div className="grid-3">
            {HELPLINES.map(([label, number, note], index) => (
              <a
                key={label}
                href={`tel:${number.replace(/\s/g, '')}`}
                className="card card-pad row align-start"
                style={{ color: 'inherit', textDecoration: 'none', borderLeft: index === 0 ? '3px solid var(--red-600)' : '1px solid var(--border)' }}
              >
                <span className="statcard-icon" style={{ background: 'var(--red-100)', color: 'var(--red-700)' }}>
                  <PhoneCall aria-hidden="true" />
                </span>
                <div>
                  <strong className="small">{label}</strong>
                  <p style={{ fontSize: 'var(--fs-xl)', fontWeight: 600, letterSpacing: '-0.02em' }}>{number}</p>
                  <p className="xs muted">{note}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <span className="eyebrow"><Clock size={13} aria-hidden="true" /> The first 30 minutes</span>
              <h2 className="section-title" style={{ marginTop: 12 }}>What to do, in order</h2>
              <ol className="col gap-4 mt-5">
                {FIRST_30.map(([title, text], index) => (
                  <li key={title} style={{ display: 'flex', gap: 14 }}>
                    <span className="step-num" style={{ margin: 0, flex: 'none' }}>{index + 1}</span>
                    <div>
                      <strong className="small">{title}</strong>
                      <p className="small muted" style={{ marginTop: 2 }}>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="col gap-4">
              <div className="card card-pad">
                <h3 className="row gap-2" style={{ fontSize: 'var(--fs-base)' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--green-600)' }} aria-hidden="true" /> Do
                </h3>
                <ul className="col gap-2 mt-3 small muted">
                  {DOS.map((item) => (
                    <li key={item} style={{ display: 'flex', gap: 8 }}>
                      <span aria-hidden="true" style={{ color: 'var(--green-600)' }}>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card card-pad">
                <h3 className="row gap-2" style={{ fontSize: 'var(--fs-base)' }}>
                  <XCircle size={16} style={{ color: 'var(--red-600)' }} aria-hidden="true" /> Don’t
                </h3>
                <ul className="col gap-2 mt-3 small muted">
                  {DONTS.map((item) => (
                    <li key={item} style={{ display: 'flex', gap: 8 }}>
                      <span aria-hidden="true" style={{ color: 'var(--red-600)' }}>✕</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="card card-pad mt-6" style={{ borderLeft: '3px solid var(--amber-600)' }}>
            <div className="row align-start gap-3">
              <span className="statcard-icon warning" style={{ width: 38, height: 38 }}>
                <AlertTriangle aria-hidden="true" />
              </span>
              <div>
                <h3 style={{ fontSize: 'var(--fs-base)' }}>What the platform will and will not do</h3>
                <p className="small muted mt-2" style={{ maxWidth: '80ch' }}>
                  Once a report is filed, it is visible to the station covering the last-seen area, and the
                  detection engine begins comparing authorised camera footage. A family account will never
                  receive raw footage or unverified candidate images. Detection alerts are labelled
                  “possible match” until an officer verifies them with a written note.
                </p>
                <div className="row gap-3 mt-3" style={{ flexWrap: 'wrap' }}>
                  <Link to="/how-it-works" className="row gap-2 small">
                    <Camera size={14} aria-hidden="true" /> How detection works
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                  <Link to="/privacy" className="row gap-2 small">
                    <ShieldCheck size={14} aria-hidden="true" /> Privacy policy
                  </Link>
                  <Link to="/help" className="row gap-2 small">
                    <Users size={14} aria-hidden="true" /> Help center
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
