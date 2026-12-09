import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BellRing,
  BrainCircuit,
  Camera,
  CheckCircle2,
  Clock,
  Fingerprint,
  HeartHandshake,
  Lock,
  MapPin,
  Radar,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import Button from '../../components/ui/Button'

const STATS = [
  { value: '11 min', label: 'Median time to first candidate' },
  { value: '94%', label: 'Detections reviewed by an officer' },
  { value: '3', label: 'Role-separated portals' },
  { value: '100%', label: 'Verifications written to audit log' },
]

const FEATURES = [
  {
    icon: Radar,
    title: 'Continuous candidate search',
    text: 'Once a report is filed, the detection engine compares authorised camera frames against the reference photograph and queues candidates for review.',
  },
  {
    icon: ScanFace,
    title: 'Face + thermal matching',
    text: 'Standard CCTV covers daylight routes; thermal models extend coverage to low-light areas such as riversides, docks and industrial estates.',
  },
  {
    icon: ShieldCheck,
    title: 'Human verification first',
    text: 'No detection is ever shown as confirmed. An officer compares reference and candidate imagery, records a note and confirms, rejects or requests more evidence.',
  },
  {
    icon: MapPin,
    title: 'Geospatial tracking',
    text: 'Last-seen pins, camera coverage, candidate detections and station boundaries are layered on one map so search areas can be prioritised quickly.',
  },
  {
    icon: Users,
    title: 'Separated portals',
    text: 'Families, officers and administrators each get their own navigation, permissions and data scope — with no shared screens.',
  },
  {
    icon: Lock,
    title: 'Privacy by design',
    text: 'Case-level access control, restricted biometric data, no client-side secrets and a full audit trail for sensitive changes.',
  },
]

const PIPELINE = [
  {
    icon: Camera,
    title: 'Authorised camera frames',
    text: 'Registered municipal and station-linked cameras send frames to the ingestion service. Only cameras assigned to a station are eligible for matching.',
  },
  {
    icon: ScanFace,
    title: 'Face detection & quality gate',
    text: 'Frames are scanned for faces. Low-resolution or blurred faces are discarded before matching, which is why quality scores appear on every candidate.',
  },
  {
    icon: Fingerprint,
    title: 'Similarity matching',
    text: 'A face embedding is compared with the reference photograph. Candidates above the configured threshold are queued — never auto-confirmed.',
  },
  {
    icon: BellRing,
    title: 'Officer review & notification',
    text: 'An officer verifies or rejects each candidate. Only verified findings reach the family, along with authorised location detail.',
  },
]

const STEPS = [
  {
    title: 'File a structured report',
    text: 'A family member submits a five-step report: personal details, photograph, last-seen location on a map, complaint reference and review.',
  },
  {
    title: 'AI narrows the search',
    text: 'The engine compares authorised camera footage, ranks candidates by similarity and attaches camera, timestamp, model version and image-quality evidence.',
  },
  {
    title: 'Officers verify, teams respond',
    text: 'Officers confirm or reject each candidate, dispatch rescue teams, and share verified updates back to the family in real time.',
  },
]

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="eyebrow" style={{ background: 'rgba(37,99,235,0.16)', borderColor: 'rgba(59,130,246,0.35)', color: '#9cc0f8' }}>
              <Sparkles size={13} aria-hidden="true" />
              AI-assisted public safety platform
            </span>
            <h1>
              Find missing people faster with <em>verified</em> AI detections.
            </h1>
            <p className="hero-lead">
              Sentinel Trace connects families, police stations and city cameras in one coordinated
              response. Reports become structured case files, AI narrows thousands of camera hours to a
              short candidate list, and trained officers confirm every match before it reaches a family.
            </p>
            <div className="hero-actions">
              <Button to="/how-it-works" variant="accent" size="lg" iconRight={ArrowRight}>
                See how detection works
              </Button>
              <Button to="/login/police" variant="light" size="lg" icon={ShieldCheck}>
                Police command centre
              </Button>
            </div>
            <div className="hero-trust">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-panel" aria-label="Preview of the police detection feed (demo data)">
            <div className="hero-panel-head">
              <span className="dot dot-live" />
              DETECTION QUEUE · DEMO PREVIEW
              <span style={{ marginLeft: 'auto' }}>CAM-014</span>
            </div>
            <div className="hero-panel-body">
              <div className="hero-mini-row">
                <span className="thumb">
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <rect width="40" height="40" fill="#1e3a5f" />
                    <circle cx="20" cy="17" r="8" fill="#d9a273" />
                    <path d="M8 40c0-8 6-12 12-12s12 4 12 12Z" fill="#f59e0b" />
                  </svg>
                </span>
                <div className="grow">
                  <strong>Candidate · Central Market gate</strong>
                  <span>Case MP-2026-0114 · 81.4% similarity</span>
                </div>
                <span className="badge badge-warning">Review</span>
              </div>
              <div className="hero-mini-row">
                <span className="thumb">
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <rect width="40" height="40" fill="#123b2b" />
                    <circle cx="20" cy="17" r="8" fill="#c78a5c" />
                    <path d="M8 40c0-8 6-12 12-12s12 4 12 12Z" fill="#16a34a" />
                  </svg>
                </span>
                <div className="grow">
                  <strong>Verified · Metro interchange</strong>
                  <span>Case MP-2026-0114 · Insp. Anil Rao</span>
                </div>
                <span className="badge badge-success">Verified</span>
              </div>
              <div className="hero-mini-row">
                <span className="thumb" style={{ display: 'grid', placeItems: 'center' }}>
                  <Radar size={17} color="#7fa8f5" aria-hidden="true" />
                </span>
                <div className="grow">
                  <strong>Thermal sweep · Riverside</strong>
                  <span>CAM-032 · 2 candidates in last hour</span>
                </div>
                <span className="badge badge-info">Queued</span>
              </div>
              <p style={{ fontSize: 11, color: '#7d93ad', marginTop: 2, lineHeight: 1.5 }}>
                Every candidate is a possible match. Confirmation requires an officer decision and a
                written verification note.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="section-pad">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow"><HeartHandshake size={13} aria-hidden="true" /> Why it exists</span>
              <h2 className="section-title mt-3" style={{ marginTop: 12 }}>
                The first hour matters most. Coordination is what usually fails.
              </h2>
              <p className="section-lead">
                Missing person cases are rarely lost for lack of effort. They are lost to fragmented
                information: a description written on paper, camera footage reviewed hours later, and a
                family that cannot tell which updates are real.
              </p>
              <p className="section-lead">
                Sentinel Trace turns the report into a structured case, runs an automated search against
                authorised camera feeds, and routes candidates through a human verification gate before
                anything is communicated as a sighting.
              </p>
              <div className="row gap-3 mt-5" style={{ flexWrap: 'wrap' }}>
                <Button to="/about" variant="primary" icon={ArrowRight}>Read the project brief</Button>
                <Button to="/register" variant="default">Report a missing person</Button>
              </div>
            </div>
            <div className="card card-pad">
              <h3 style={{ fontSize: 'var(--fs-md)', marginBottom: 12 }}>Built for three audiences</h3>
              <div className="col gap-3">
                <div className="row align-start">
                  <span className="statcard-icon info"><Users aria-hidden="true" /></span>
                  <div>
                    <strong className="small">Families</strong>
                    <p className="xs muted">Structured reporting, verified alerts and a single case timeline.</p>
                  </div>
                </div>
                <div className="row align-start">
                  <span className="statcard-icon warning"><ShieldCheck aria-hidden="true" /></span>
                  <div>
                    <strong className="small">Police officers</strong>
                    <p className="xs muted">Candidate verification, CCTV context, map tracking and rescue dispatch.</p>
                  </div>
                </div>
                <div className="row align-start">
                  <span className="statcard-icon success"><Lock aria-hidden="true" /></span>
                  <div>
                    <strong className="small">Administrators</strong>
                    <p className="xs muted">Accounts, stations, cameras, AI thresholds and audited change control.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="feature-grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <article className="feature-card" key={feature.title}>
                  <span className="feature-icon"><Icon aria-hidden="true" /></span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* AI pipeline */}
      <section className="band section-pad">
        <div className="container">
          <span className="eyebrow"><BrainCircuit size={13} aria-hidden="true" /> Technology</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>
            How the AI detection system works
          </h2>
          <p className="section-lead">
            A four-stage pipeline deliberately keeps a human in the loop. The model ranks candidates;
            it never decides that a person has been identified.
          </p>

          <div className="split" style={{ marginTop: 40, alignItems: 'start' }}>
            <div className="col gap-3">
              {PIPELINE.map((step, index) => {
                const Icon = step.icon
                return (
                  <div className="card card-pad" key={step.title} style={{ display: 'flex', gap: 16 }}>
                    <span className="statcard-icon info" style={{ width: 38, height: 38 }}>
                      <Icon aria-hidden="true" />
                    </span>
                    <div>
                      <div className="row gap-2">
                        <span className="xs muted mono">0{index + 1}</span>
                        <h3 style={{ fontSize: 'var(--fs-base)' }}>{step.title}</h3>
                      </div>
                      <p className="small muted" style={{ marginTop: 4 }}>{step.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="card-head">
                <div>
                  <h2 className="card-title"><Camera aria-hidden="true" /> Candidate evidence</h2>
                  <p className="card-sub">Everything a reviewer needs is attached to the candidate</p>
                </div>
                <span className="badge badge-warning">Possible match</span>
              </div>
              <div className="card-body">
                <div className="detection-compare" style={{ borderRadius: 8, overflow: 'hidden' }}>
                  <div>
                    <svg viewBox="0 0 160 160" style={{ width: '100%', height: '100%' }} aria-label="Reference photograph placeholder">
                      <rect width="160" height="160" fill="#1b2c41" />
                      <circle cx="80" cy="66" r="30" fill="#d9a273" />
                      <path d="M38 160c0-26 19-42 42-42s42 16 42 42Z" fill="#2563eb" />
                      <path d="M52 62c0-24 12-38 28-38s28 14 28 38c-6-10-10-18-12-26-8 6-20 8-32 8-4 8-8 14-12 18Z" fill="#1f2937" />
                    </svg>
                    <span className="tag">Reference</span>
                  </div>
                  <div>
                    <svg viewBox="0 0 160 160" style={{ width: '100%', height: '100%' }} aria-label="Candidate camera frame placeholder">
                      <rect width="160" height="160" fill="#0f1a2a" />
                      <g opacity="0.4">
                        <path d="M0 120h160" stroke="#2b3d55" />
                        <path d="M40 0v160M120 0v160" stroke="#22334a" />
                      </g>
                      <circle cx="84" cy="70" r="26" fill="#c78a5c" />
                      <path d="M48 160c0-24 17-38 36-38s36 14 36 38Z" fill="#b45309" />
                      <path d="M60 66c0-20 10-32 24-32s24 12 24 32c-6-8-10-14-12-22-6 5-16 7-26 7-4 6-6 10-10 15Z" fill="#3f2a1d" />
                      <rect x="56" y="44" width="56" height="72" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 3" />
                    </svg>
                    <span className="tag">Candidate · CAM-014</span>
                  </div>
                </div>

                <div className="col gap-3 mt-4">
                  <div>
                    <div className="between small">
                      <span className="muted">Face similarity</span>
                      <strong>81.4%</strong>
                    </div>
                    <div className="confidence-bar mt-2"><span style={{ width: '81.4%', background: '#f59e0b' }} /></div>
                  </div>
                  <dl className="detection-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', background: 'var(--surface-2)', padding: 12, borderRadius: 8 }}>
                    <div><dt>Camera</dt><dd>CAM-014 · Central Market</dd></div>
                    <div><dt>Timestamp</dt><dd>08 Dec, 05:42</dd></div>
                    <div><dt>Model</dt><dd>ST-Face v3.2.1</dd></div>
                    <div><dt>Face quality</dt><dd>Good · 82/100</dd></div>
                  </dl>
                  <p className="xs muted">
                    A 81.4% score is a lead, not an identification. An officer must compare the imagery and
                    record a decision before this reaches the family.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three-step workflow */}
      <section className="section-pad">
        <div className="container">
          <div className="center" style={{ maxWidth: 720, margin: '0 auto' }}>
            <span className="eyebrow"><Clock size={13} aria-hidden="true" /> The workflow</span>
            <h2 className="section-title" style={{ marginTop: 12 }}>Three steps from report to reunion</h2>
            <p className="section-lead" style={{ margin: '12px auto 0' }}>
              Designed so a distressed family can complete a report in minutes, and an officer can act on
              structured evidence instead of handwritten notes.
            </p>
          </div>
          <div className="step-grid">
            {STEPS.map((step, index) => (
              <article className="step" key={step.title}>
                <span className="step-num">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="band section-pad">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow"><CheckCircle2 size={13} aria-hidden="true" /> Benefits</span>
              <h2 className="section-title" style={{ marginTop: 12 }}>What changes for each team</h2>
              <div className="col gap-4 mt-5">
                <div>
                  <h3 style={{ fontSize: 'var(--fs-base)' }}>For families</h3>
                  <p className="small muted">
                    One structured report instead of repeated phone calls; status updates that come only
                    from the investigating officer; alerts that clearly separate possible from verified.
                  </p>
                </div>
                <div>
                  <h3 style={{ fontSize: 'var(--fs-base)' }}>For police</h3>
                  <p className="small muted">
                    Thousands of camera hours reduced to a ranked queue with timestamps, locations and
                    image-quality evidence — plus a defensible audit trail for every decision.
                  </p>
                </div>
                <div>
                  <h3 style={{ fontSize: 'var(--fs-base)' }}>For administrators</h3>
                  <p className="small muted">
                    Central control of stations, cameras and model thresholds, with permission checks and
                    audit logs on every sensitive change.
                  </p>
                </div>
              </div>
            </div>

            <div className="portal-cards" style={{ gridTemplateColumns: '1fr', marginTop: 0 }}>
              <Link to="/login/family" className="portal-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}><Users aria-hidden="true" /></span>
                <h3>Family portal</h3>
                <p>File a report, follow the case timeline and receive verified detection alerts.</p>
                <span className="row">Open family sign in <ArrowRight size={14} aria-hidden="true" /></span>
              </Link>
              <Link to="/login/police" className="portal-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}><ShieldCheck aria-hidden="true" /></span>
                <h3>Police portal</h3>
                <p>Command-centre dashboard, AI verification, CCTV grid, map tracking and rescue operations.</p>
                <span className="row">Open police sign in <ArrowRight size={14} aria-hidden="true" /></span>
              </Link>
              <Link to="/login/admin" className="portal-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}><Lock aria-hidden="true" /></span>
                <h3>Administrator portal</h3>
                <p>Users, stations, cameras, AI model configuration, monitoring and audit logs.</p>
                <span className="row">Open admin sign in <ArrowRight size={14} aria-hidden="true" /></span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Technology overview */}
      <section className="section-pad">
        <div className="container">
          <span className="eyebrow"><BrainCircuit size={13} aria-hidden="true" /> Technology overview</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>A frontend built to meet a real backend</h2>
          <p className="section-lead">
            The interface is a React single-page application with role-based routing. All data access is
            isolated behind a service layer, so the planned Django REST API can be connected without
            rebuilding screens.
          </p>
          <div className="feature-grid" style={{ marginTop: 28 }}>
            {[
              ['Face detection', 'RetinaFace-class detector with a minimum face-pixel gate.'],
              ['Face recognition', 'Embedding similarity with a configurable review threshold.'],
              ['Thermal detection', 'Low-light coverage for riversides, docks and industrial areas.'],
              ['Multi-object tracking', 'Short-term track continuity across adjacent camera views.'],
              ['Human-in-the-loop', 'Officer confirmation required before any alert is issued.'],
              ['Audit & retention', 'Sensitive actions logged, evidence retained for a fixed window.'],
            ].map(([title, text]) => (
              <div className="feature-card" key={title} style={{ padding: 18 }}>
                <h3 style={{ fontSize: 'var(--fs-sm)' }}>{title}</h3>
                <p className="xs" style={{ marginTop: 4 }}>{text}</p>
              </div>
            ))}
          </div>
          <div className="callout callout-neutral mt-6">
            <ShieldCheck aria-hidden="true" />
            <p>
              <strong>Demonstration scope.</strong> This build uses synthetic cases, cameras and detection
              candidates. No live camera feed is connected, and AI results are labelled as possible
              matches. The Django backend, real model inference and stream access are out of scope for the
              frontend demonstration.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="cta-box">
            <div>
              <h2>Ready to report or investigate?</h2>
              <p>
                Families can file a structured report now. Police officers and administrators sign in to
                their separate command workspaces.
              </p>
            </div>
            <div className="row gap-3" style={{ flexWrap: 'wrap' }}>
              <Button to="/register" variant="accent" size="lg" iconRight={ArrowRight}>
                Report a missing person
              </Button>
              <Button to="/emergency" variant="light" size="lg">Emergency help</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
