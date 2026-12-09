import { Link } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, Lock, ScanFace, ShieldCheck } from 'lucide-react'

const ROLE_COPY = {
  family: {
    title: 'A calmer way to report and follow a case',
    text: 'File a report in minutes, pin the last-seen location and receive verified updates directly from the investigating officer.',
    points: [
      { icon: ScanFace, text: 'AI searches partner camera feeds and flags candidates for review.' },
      { icon: BadgeCheck, text: 'You only see detections after an officer verifies them.' },
      { icon: Lock, text: 'Photographs and contact details stay restricted to your case.' },
    ],
  },
  police: {
    title: 'Command-centre tools built for verification',
    text: 'Triage incoming reports, review candidate matches with full model context, and coordinate rescue operations from one workspace.',
    points: [
      { icon: ScanFace, text: 'Reference and candidate imagery side by side, with quality metrics.' },
      { icon: ShieldCheck, text: 'Every verification is attributed and written to the audit log.' },
      { icon: Lock, text: 'Role-based access to cases, footage and biometric data.' },
    ],
  },
  admin: {
    title: 'Keep the platform accountable',
    text: 'Manage users, police stations, cameras and AI model thresholds with permission-controlled, audited changes.',
    points: [
      { icon: ShieldCheck, text: 'Audited changes for every sensitive setting.' },
      { icon: ScanFace, text: 'Model versions, thresholds and thermal configuration in one place.' },
      { icon: Lock, text: 'Session policy, retention and access controls enforced centrally.' },
    ],
  },
  default: {
    title: 'Sentinel Trace',
    text: 'Sign in to continue.',
    points: [],
  },
}

/** Shared split-screen shell for authentication and verification pages. */
export default function AuthLayout({ role = 'default', title, subtitle, children, footer, backTo = '/', backLabel = 'Back to website' }) {
  const copy = ROLE_COPY[role] || ROLE_COPY.default
  return (
    <div className="auth-shell">
      <aside className="auth-aside" aria-hidden="true">
        <Link to="/" className="row gap-2" style={{ color: '#fff' }}>
          <span className="brand-mark"><ShieldCheck aria-hidden="true" /></span>
          <span className="brand-text">
            <span className="brand-name">Sentinel Trace</span>
            <span className="brand-tag" style={{ color: '#8fa4be' }}>AI missing person system</span>
          </span>
        </Link>

        <div>
          <h2>{copy.title}</h2>
          <p>{copy.text}</p>
          <div className="auth-points">
            {copy.points.map((point) => {
              const Icon = point.icon
              return (
                <div className="auth-point" key={point.text}>
                  <Icon aria-hidden="true" />
                  <span>{point.text}</span>
                </div>
              )
            })}
          </div>
        </div>

        <p className="xs" style={{ color: '#7d93ad', maxWidth: '40ch' }}>
          Demonstration environment. AI output is always presented as a possible match until a
          human investigator confirms it.
        </p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link to={backTo} className="auth-back">
            <ArrowLeft size={14} aria-hidden="true" />
            {backLabel}
          </Link>
          <h1>{title}</h1>
          {subtitle && <p className="auth-sub">{subtitle}</p>}
          {children}
          {footer && <div className="auth-foot">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
