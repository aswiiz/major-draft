import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  FileText,
  MapPin,
  ScanFace,
  ShieldCheck,
  Siren,
  Sparkles,
  Users,
} from 'lucide-react'
import Button from '../../components/ui/Button'

const STAGES = [
  {
    icon: FileText,
    title: '1 · Structured report',
    text: 'The family completes five steps: personal details, photograph, last-seen map pin and circumstances, reporter and FIR details, then a review screen. Validation prevents incomplete submissions.',
  },
  {
    icon: Database,
    title: '2 · Case registration',
    text: 'A case ID is issued and routed to the station covering the last-seen area. An officer is assigned, and the record becomes visible in the police case list and the family timeline.',
  },
  {
    icon: ScanFace,
    title: '3 · Candidate generation',
    text: 'The detection engine compares authorised camera frames with the reference photograph. Each candidate carries a similarity score, camera ID, timestamp, model version and image-quality metrics.',
  },
  {
    icon: ClipboardCheck,
    title: '4 · Human verification',
    text: 'An officer reviews the reference and candidate side by side, checks context, then confirms, rejects or requests additional evidence. A note of at least 15 characters is mandatory.',
  },
  {
    icon: Siren,
    title: '5 · Response & closure',
    text: 'Verified sightings trigger rescue dispatch and a family notification with authorised location detail. The operation ends with a completion report and the case is closed with a resolution note.',
  },
]

export default function HowItWorks() {
  return (
    <>
      <section className="band section-pad-sm">
        <div className="container">
          <span className="eyebrow"><Sparkles size={13} aria-hidden="true" /> How it works</span>
          <h1 className="section-title" style={{ marginTop: 12, maxWidth: '24ch' }}>
            From a family’s report to a verified sighting — without skipping the human step
          </h1>
          <p className="section-lead">
            The platform automates the search, not the judgement. This page describes the full workflow,
            the safeguards at each stage, and what each role is allowed to see.
          </p>
          <div className="row gap-3 mt-5" style={{ flexWrap: 'wrap' }}>
            <Button to="/register" variant="accent" iconRight={ArrowRight}>Start a report</Button>
            <Button to="/login/police" variant="primary" icon={ShieldCheck}>Open police portal</Button>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="split" style={{ alignItems: 'start' }}>
            <div className="col gap-3">
              {STAGES.map((stage) => {
                const Icon = stage.icon
                return (
                  <article className="card card-pad" key={stage.title} style={{ display: 'flex', gap: 16 }}>
                    <span className="statcard-icon info" style={{ width: 40, height: 40 }}>
                      <Icon aria-hidden="true" />
                    </span>
                    <div>
                      <h2 style={{ fontSize: 'var(--fs-base)' }}>{stage.title}</h2>
                      <p className="small muted" style={{ marginTop: 4 }}>{stage.text}</p>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="col gap-4">
              <div className="card">
                <div className="card-head">
                  <div>
                    <h2 className="card-title"><ShieldCheck aria-hidden="true" /> The verification gate</h2>
                    <p className="card-sub">Why families never see raw AI output</p>
                  </div>
                </div>
                <div className="card-body col gap-3">
                  <p className="small soft">
                    A similarity score is a statistical comparison, not an identification. Presenting it
                    directly to a distressed family would create false hope and could send search teams in
                    the wrong direction.
                  </p>
                  <ul className="col gap-2 small muted">
                    {[
                      'Candidate imagery is never delivered to family accounts.',
                      'Precise camera coordinates are withheld until a sighting is confirmed.',
                      'A rejection reason is recorded, so the model can be reviewed for bias or drift.',
                      'Every decision is attributed to an officer badge number.',
                    ].map((item) => (
                      <li key={item} style={{ display: 'flex', gap: 8 }}>
                        <CheckCircle2 size={15} style={{ color: 'var(--green-600)', flex: 'none', marginTop: 2 }} aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="card">
                <div className="card-head">
                  <div>
                    <h2 className="card-title"><Clock aria-hidden="true" /> Typical timings</h2>
                    <p className="card-sub">Demo targets, not service guarantees</p>
                  </div>
                </div>
                <div className="card-body col gap-3">
                  {[
                    ['Report submission', '4–6 min', 92],
                    ['First candidate surfaced', '~11 min', 74],
                    ['Officer verification', '6–18 min', 58],
                    ['Rescue team dispatched', '3 min', 40],
                  ].map(([label, value, width]) => (
                    <div key={label}>
                      <div className="between small">
                        <span className="muted">{label}</span>
                        <span className="strong">{value}</span>
                      </div>
                      <div className="progress progress-sm mt-2">
                        <span style={{ width: `${width}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band section-pad">
        <div className="container">
          <h2 className="section-title">What each role sees</h2>
          <div className="feature-grid" style={{ marginTop: 24 }}>
            {[
              {
                icon: Users,
                title: 'Family / reporter',
                items: ['Own reports only', 'Case timeline and officer updates', 'Verified detection alerts', 'Authorised location detail', 'No candidate imagery or footage'],
              },
              {
                icon: ShieldCheck,
                title: 'Police officer',
                items: ['Station-scoped cases', 'Full candidate review workspace', 'Simulated CCTV grid (demo)', 'Map tracking and dispatch', 'Verification notes and history'],
              },
              {
                icon: MapPin,
                title: 'Administrator',
                items: ['Accounts and officer records', 'Station and camera registry', 'AI model and threshold config', 'Service health and audit logs', 'No case-level biometric browsing'],
              },
            ].map((role) => {
              const Icon = role.icon
              return (
                <article className="feature-card" key={role.title}>
                  <span className="feature-icon"><Icon aria-hidden="true" /></span>
                  <h3>{role.title}</h3>
                  <ul className="col gap-2 small muted" style={{ marginTop: 10 }}>
                    {role.items.map((item) => (
                      <li key={item} style={{ display: 'flex', gap: 6 }}>
                        <span aria-hidden="true" style={{ color: 'var(--blue-600)' }}>•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-narrow">
          <h2 className="section-title">Frequently asked questions</h2>
          <div className="mt-4">
            {[
              ['Does the system identify a person automatically?', 'No. It ranks candidates by similarity and attaches supporting evidence. A trained officer must confirm the match, and that decision is logged with their badge details.'],
              ['Is live CCTV footage shown in the demo?', 'No. The CCTV grid is a clearly labelled simulation of the interface. No camera is connected, and no frames are transmitted in this build.'],
              ['Where does the family’s data go?', 'Photographs, contact details and location data are scoped to the case. In the planned backend they are stored with case-level access control and a fixed retention period.'],
              ['What happens when a match is rejected?', 'The candidate is marked rejected with a note. It stays in the case history, which helps review model performance and false-match rates.'],
              ['Can this connect to a real Django backend?', 'Yes. All screens read through src/services, which documents the expected REST endpoints. Set VITE_API_URL and the mock adapters are bypassed.'],
            ].map(([question, answer]) => (
              <details className="faq-item" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad-sm">
        <div className="container">
          <div className="cta-box">
            <div>
              <h2>See the command centre in action</h2>
              <p>Sign in with the demo police account to explore detection review, CCTV monitoring and map tracking.</p>
            </div>
            <Button to="/login/police" variant="accent" size="lg" icon={Camera}>Open police sign in</Button>
          </div>
        </div>
      </section>
    </>
  )
}
