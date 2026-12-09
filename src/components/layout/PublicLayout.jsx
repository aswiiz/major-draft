import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, PhoneCall, ShieldCheck, X } from 'lucide-react'
import { useDismissable } from '../../hooks'
import { cx } from '../../lib/utils'
import Button from '../ui/Button'

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'About', to: '/about' },
  { label: 'Help center', to: '/help' },
  { label: 'Contact', to: '/contact' },
]

const PORTAL_ENTRIES = [
  { to: '/login/family', title: 'Family portal', note: 'Report and track a case' },
  { to: '/login/police', title: 'Police portal', note: 'Investigate and verify matches' },
  { to: '/login/admin', title: 'Administrator', note: 'Platform and AI configuration' },
]

/** Public website shell: header, navigation, footer. */
export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [portalOpen, setPortalOpen] = useState(false)
  const dropdownRef = useDismissable(() => setPortalOpen(false), portalOpen)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setPortalOpen(false)
  }, [pathname])

  const linkClass = ({ isActive }) => cx(isActive && 'active')

  return (
    <div className="public-shell">
      <a className="skip-link" href="#public-main">Skip to main content</a>

      <header className="public-header">
        <div className="public-header-inner">
          <Link to="/" className="row gap-2" style={{ color: 'inherit' }}>
            <span className="brand-mark"><ShieldCheck aria-hidden="true" /></span>
            <span className="brand-text">
              <span className="brand-name" style={{ color: 'var(--navy-700)' }}>Sentinel Trace</span>
              <span className="brand-tag" style={{ color: 'var(--text-muted)' }}>AI missing person system</span>
            </span>
          </Link>

          <nav className="public-nav" aria-label="Main navigation">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="public-header-actions">
            <div className="portal-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="btn btn-sm"
                aria-expanded={portalOpen}
                aria-haspopup="menu"
                onClick={() => setPortalOpen((open) => !open)}
              >
                Sign in
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {portalOpen && (
                <div className="portal-dropdown-menu" role="menu">
                  {PORTAL_ENTRIES.map((entry) => (
                    <Link key={entry.to} to={entry.to} className="portal-option" role="menuitem">
                      <span className="portal-option-icon"><ShieldCheck size={16} aria-hidden="true" /></span>
                      <span>
                        <strong>{entry.title}</strong>
                        <span>{entry.note}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Button to="/register" variant="accent" size="sm" className="hide-sm">
              Report a missing person
            </Button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="public-mobile-nav"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="public-mobile-nav" id="public-mobile-nav" aria-label="Mobile navigation">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
            <div className="divider" />
            {PORTAL_ENTRIES.map((entry) => (
              <Link key={entry.to} to={entry.to}>
                {entry.title} — <span className="muted small">{entry.note}</span>
              </Link>
            ))}
            <Link to="/emergency" style={{ color: 'var(--red-600)', fontWeight: 600 }}>
              <PhoneCall size={14} style={{ display: 'inline', marginRight: 6 }} aria-hidden="true" />
              Emergency help
            </Link>
            <Button to="/register" variant="accent" size="sm" className="mt-2" block>
              Report a missing person
            </Button>
          </nav>
        )}
      </header>

      <main className="public-main" id="public-main">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand">
                <span className="brand-mark"><ShieldCheck aria-hidden="true" /></span>
                <span className="brand-text">
                  <span className="brand-name">Sentinel Trace</span>
                  <span className="brand-tag" style={{ color: '#7d93ad' }}>AI missing person system</span>
                </span>
              </div>
              <p className="footer-note">
                An AI-assisted missing person detection and tracking platform for families, police
                stations and administrators. Human verification is required before any detection is
                treated as confirmed.
              </p>
              <p className="footer-note" style={{ marginTop: 12 }}>
                Demonstration build — all people, cameras and detections shown in the portals are
                synthetic sample data.
              </p>
            </div>
            <div>
              <h4>Platform</h4>
              <div className="footer-links">
                <Link to="/how-it-works">How it works</Link>
                <Link to="/about">About the project</Link>
                <Link to="/help">Help center</Link>
                <Link to="/emergency">Emergency help</Link>
              </div>
            </div>
            <div>
              <h4>Portals</h4>
              <div className="footer-links">
                <Link to="/login/family">Family sign in</Link>
                <Link to="/login/police">Police sign in</Link>
                <Link to="/login/admin">Administrator sign in</Link>
                <Link to="/register">Register a report</Link>
              </div>
            </div>
            <div>
              <h4>Legal</h4>
              <div className="footer-links">
                <Link to="/privacy">Privacy policy</Link>
                <Link to="/terms">Terms &amp; conditions</Link>
                <Link to="/contact">Contact the team</Link>
                <a href="tel:112">National emergency · 112</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Sentinel Trace. Final-year engineering project demonstration.</span>
            <span>Built with React · Demo data only · No live surveillance feeds</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
