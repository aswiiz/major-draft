import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, ShieldCheck } from 'lucide-react'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="public-shell">
      <main className="container section-pad" style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <div className="center" style={{ maxWidth: 480 }}>
          <Link to="/" className="row gap-2" style={{ justifyContent: 'center', color: 'inherit' }}>
            <span className="brand-mark"><ShieldCheck aria-hidden="true" /></span>
            <span className="brand-name" style={{ color: 'var(--navy-700)' }}>Sentinel Trace</span>
          </Link>
          <p style={{ fontSize: 72, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 24, color: 'var(--navy-700)' }}>404</p>
          <h1 style={{ fontSize: 'var(--fs-xl)', marginTop: 8 }}>This page could not be found</h1>
          <p className="small muted mt-2">
            The link may be out of date, or the page may be restricted to a role that is not signed in.
          </p>
          <div className="row gap-2 mt-5" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button to="/" variant="primary" icon={ArrowLeft}>Back to home</Button>
            <Button to="/help" variant="default" icon={Compass}>Help center</Button>
          </div>
          <div className="row gap-3 mt-6 small" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login/family">Family sign in</Link>
            <Link to="/login/police">Police sign in</Link>
            <Link to="/login/admin">Admin sign in</Link>
          </div>
        </div>
      </main>
    </div>
  )
}
