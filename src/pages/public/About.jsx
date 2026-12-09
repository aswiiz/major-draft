import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Cpu, Database, Layers, ShieldCheck, Target, Users } from 'lucide-react'
import Button from '../../components/ui/Button'

const OBJECTIVES = [
  ['Unified reporting', 'One structured intake for families instead of inconsistent phone or paper descriptions.'],
  ['Assisted search', 'Rank candidate camera sightings so officers review evidence, not endless footage.'],
  ['Verification gate', 'Keep every AI output in "possible match" state until a human confirms it with a note.'],
  ['Operational command', 'Give stations a single workspace for cases, cameras, maps and rescue dispatch.'],
  ['Accountable administration', 'Control cameras, model thresholds and user access with audited changes.'],
]

const SCOPE = [
  ['In scope', ['Three role-separated portals', 'Structured five-step missing-person report', 'AI candidate review workflow', 'Camera registry and simulated monitoring', 'Map tracking and analytics', 'API-ready service layer']],
  ['Out of scope (frontend build)', ['Live video decoding', 'Model training and inference', 'SMS/email gateway delivery', 'Production identity provider', 'Legal evidence chain-of-custody']],
]

const STACK = [
  { icon: Layers, label: 'React + Vite', note: 'Single-page application, JavaScript and JSX' },
  { icon: Target, label: 'Design system', note: 'Token-based CSS, no utility framework dependency' },
  { icon: Cpu, label: 'Recharts + SVG', note: 'Analytics charts and an offline vector city map' },
  { icon: Database, label: 'Service layer', note: 'Fetch-based API client with mock adapters' },
  { icon: ShieldCheck, label: 'Session security', note: 'Role guards, idle expiry, no secrets in storage' },
  { icon: BookOpen, label: 'Planned backend', note: 'Django REST Framework + WebSocket notifications' },
]

export default function About() {
  return (
    <>
      <section className="band section-pad-sm">
        <div className="container">
          <span className="eyebrow">About the project</span>
          <h1 className="section-title" style={{ marginTop: 12, maxWidth: '22ch' }}>
            Software that shortens the gap between a report and a verified sighting
          </h1>
          <p className="section-lead">
            Sentinel Trace is a public-safety frontend for AI-assisted missing person detection and
            tracking. It was designed as a final-year engineering project with a production-shaped
            architecture: separated roles, a human verification gate and an auditable change trail.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="split">
            <div>
              <h2 className="section-title">The problem</h2>
              <p className="section-lead">
                When a person goes missing, the first hours are spent collecting the same information
                repeatedly. Descriptions vary between callers. Camera footage is stored across departments
                and reviewed manually. Families are left without a reliable view of progress, while officers
                work from notebooks and phone calls.
              </p>
              <p className="section-lead">
                Existing surveillance tooling is built for security operations, not for missing-person
                response. It rarely includes a verification workflow, and it almost never includes the
                family as a carefully scoped participant.
              </p>
            </div>
            <div className="card card-pad">
              <h3 style={{ fontSize: 'var(--fs-md)', marginBottom: 12 }}>Design principles</h3>
              <ol className="col gap-3" style={{ listStyle: 'none', padding: 0 }}>
                {[
                  'Verification before notification — a candidate is never a confirmed identity.',
                  'Least privilege — each role sees only the data its task requires.',
                  'Structured intake — consistent fields produce searchable, comparable cases.',
                  'Visible provenance — every candidate carries camera, timestamp, model and quality.',
                  'Accountable administration — sensitive changes are permission-checked and logged.',
                ].map((principle, index) => (
                  <li key={principle} style={{ display: 'flex', gap: 12 }}>
                    <span className="step-num" style={{ margin: 0, width: 24, height: 24, fontSize: 11 }}>
                      {index + 1}
                    </span>
                    <span className="small soft">{principle}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <h2 className="section-title mt-6" style={{ marginTop: 56 }}>Objectives</h2>
          <div className="feature-grid" style={{ marginTop: 20 }}>
            {OBJECTIVES.map(([title, text]) => (
              <article className="feature-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band section-pad">
        <div className="container">
          <h2 className="section-title">Scope of this build</h2>
          <p className="section-lead">
            The frontend is complete and navigable with synthetic data. Model inference, video delivery and
            messaging gateways belong to the backend phase.
          </p>
          <div className="grid-2 mt-5">
            {SCOPE.map(([heading, items], index) => (
              <div className="card card-pad" key={heading}>
                <h3 style={{ fontSize: 'var(--fs-md)', marginBottom: 10 }}>
                  <span className={`badge ${index === 0 ? 'badge-success' : 'badge-neutral'}`} style={{ marginRight: 8 }}>
                    {index === 0 ? 'Delivered' : 'Deferred'}
                  </span>
                  {heading}
                </h3>
                <ul className="doc-body" style={{ fontSize: 'var(--fs-sm)', paddingLeft: 18, listStyle: 'disc' }}>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <h2 className="section-title">Technology</h2>
          <p className="section-lead">
            Chosen for maintainability and for an honest handover: no hidden state, no fake integrations.
          </p>
          <div className="grid-3 mt-5">
            {STACK.map((item) => {
              const Icon = item.icon
              return (
                <div className="card card-pad" key={item.label}>
                  <span className="feature-icon"><Icon aria-hidden="true" /></span>
                  <h3 style={{ fontSize: 'var(--fs-base)' }}>{item.label}</h3>
                  <p className="small muted" style={{ marginTop: 4 }}>{item.note}</p>
                </div>
              )
            })}
          </div>

          <div className="card card-pad mt-6">
            <div className="between" style={{ flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h3 style={{ fontSize: 'var(--fs-md)' }}>Ethics and privacy</h3>
                <p className="small muted" style={{ maxWidth: '70ch', marginTop: 4 }}>
                  Biometric matching is sensitive. The design constrains it: authorised cameras only,
                  case-scoped access, no family access to raw footage, short retention windows and a
                  mandatory human decision with a written justification. A production deployment requires
                  local legal review, consent handling and independent oversight.
                </p>
              </div>
              <Button to="/privacy" iconRight={ArrowRight}>Read the privacy policy</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
