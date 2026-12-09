import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  FileQuestion,
  LifeBuoy,
  PhoneCall,
  Search,
  ShieldCheck,
  Siren,
  Users,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import SearchBar from '../../components/shared/SearchBar'
import { EmptyState } from '../../components/ui/Feedback'

const CATEGORIES = [
  {
    icon: Users,
    title: 'For families',
    links: [
      ['How to file a report', '/register'],
      ['What a detection alert means', '/family/alerts'],
      ['Updating your contact details', '/family/profile'],
      ['Understanding case statuses', '/how-it-works'],
    ],
  },
  {
    icon: ShieldCheck,
    title: 'For police officers',
    links: [
      ['Reviewing AI candidates', '/police/verify'],
      ['Camera grid and statuses', '/police/cctv'],
      ['Dispatching a rescue team', '/police/rescue'],
      ['Exporting analytics', '/police/analytics'],
    ],
  },
  {
    icon: LifeBuoy,
    title: 'Account & privacy',
    links: [
      ['Reset your password', '/forgot-password'],
      ['Privacy policy', '/privacy'],
      ['Terms and conditions', '/terms'],
      ['Contact support', '/contact'],
    ],
  },
]

const FAQS = [
  {
    category: 'Reporting',
    q: 'What information do I need before filing a report?',
    a: 'A recent photograph, the person’s age and a physical description, the last-seen time and location, and your police complaint or FIR number if one has been registered. You can file without an FIR number and update it later.',
  },
  {
    category: 'Reporting',
    q: 'Can I file a report for someone who is not a relative?',
    a: 'Yes. The form asks for your relationship to the person so officers can contact the most relevant guardian or next of kin.',
  },
  {
    category: 'Detections',
    q: 'Why does an alert say “possible match” instead of confirming the person?',
    a: 'Face similarity is probabilistic. An officer must compare the reference and candidate imagery and record a decision. Until then, the platform treats the sighting as a lead, never as an identification.',
  },
  {
    category: 'Detections',
    q: 'Will I see the camera footage?',
    a: 'No. Families receive authorised location detail after verification, not raw footage. Footage access is restricted to officers and is subject to retention rules.',
  },
  {
    category: 'Privacy',
    q: 'How long is my case data kept?',
    a: 'The default evidence retention window is 90 days after closure, configurable by the administrator. Rejected candidates are purged sooner unless an investigation requires them.',
  },
  {
    category: 'Privacy',
    q: 'Can I request deletion of my data?',
    a: 'You can request deletion through the privacy settings page. Requests that conflict with an active investigation are deferred until the case closes, and you are told why.',
  },
  {
    category: 'Access',
    q: 'I cannot sign in to the police portal. What should I do?',
    a: 'Police accounts are provisioned by an administrator, not self-registered. Contact your station administrator to confirm your badge number and station assignment.',
  },
  {
    category: 'Access',
    q: 'Does the demo use real accounts?',
    a: 'No. The demonstration build uses clearly labelled demo credentials shown on each sign-in page. No production identity provider is connected.',
  },
]

export default function HelpCenter() {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return FAQS
    return FAQS.filter((item) => `${item.q} ${item.a} ${item.category}`.toLowerCase().includes(q))
  }, [query])

  return (
    <>
      <section className="band section-pad-sm">
        <div className="container">
          <span className="eyebrow"><LifeBuoy size={13} aria-hidden="true" /> Help center</span>
          <h1 className="section-title" style={{ marginTop: 12 }}>How can we help?</h1>
          <p className="section-lead">
            Guides for families, officers and administrators. For an emergency, call 112 immediately —
            this page is not monitored for urgent reports.
          </p>
          <div style={{ maxWidth: 520, marginTop: 24 }}>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search guides — e.g. verify a match, FIR number, retention"
              label="Search help articles"
            />
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="grid-3">
            {CATEGORIES.map((category) => {
              const Icon = category.icon
              return (
                <div className="card card-pad" key={category.title}>
                  <span className="feature-icon"><Icon aria-hidden="true" /></span>
                  <h2 style={{ fontSize: 'var(--fs-md)', marginBottom: 10 }}>{category.title}</h2>
                  <div className="col gap-2">
                    {category.links.map(([label, to]) => (
                      <Link key={label} to={to} className="row gap-2 small" style={{ color: 'var(--text-soft)' }}>
                        <ArrowRight size={13} aria-hidden="true" style={{ color: 'var(--blue-600)' }} />
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="split mt-6" style={{ alignItems: 'start', marginTop: 48 }}>
            <div>
              <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)' }}>
                <FileQuestion size={18} style={{ display: 'inline', marginRight: 8, verticalAlign: '-2px' }} aria-hidden="true" />
                Common questions
              </h2>
              {filtered.length ? (
                <div className="mt-3">
                  {filtered.map((item) => (
                    <details className="faq-item" key={item.q}>
                      <summary>{item.q}</summary>
                      <p>{item.a}</p>
                    </details>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Search}
                  title="No guide matches that search"
                  message={`Nothing found for “${query}”. Try a shorter phrase such as “verify” or “privacy”.`}
                  action={<Button size="sm" onClick={() => setQuery('')}>Clear search</Button>}
                />
              )}
            </div>

            <div className="col gap-3">
              <div className="card card-pad" style={{ borderLeft: '3px solid var(--red-600)' }}>
                <h3 className="row gap-2" style={{ fontSize: 'var(--fs-base)' }}>
                  <Siren size={16} style={{ color: 'var(--red-600)' }} aria-hidden="true" /> Emergency
                </h3>
                <p className="small muted mt-2">
                  Call 112 for police, fire or ambulance. For a missing child, call immediately — there is
                  no waiting period in India.
                </p>
                <Button href="tel:112" variant="danger" size="sm" icon={PhoneCall} className="mt-3">
                  Call 112
                </Button>
              </div>

              <div className="card card-pad">
                <h3 className="row gap-2" style={{ fontSize: 'var(--fs-base)' }}>
                  <BookOpen size={16} aria-hidden="true" /> Portal guides
                </h3>
                <div className="col gap-2 mt-3 small">
                  <Link to="/family/dashboard">Family portal overview</Link>
                  <Link to="/police/dashboard">Police command centre overview</Link>
                  <Link to="/admin/dashboard">Administrator overview</Link>
                  <Link to="/how-it-works">End-to-end workflow</Link>
                </div>
              </div>

              <div className="card card-pad">
                <h3 style={{ fontSize: 'var(--fs-base)' }}>Still stuck?</h3>
                <p className="small muted mt-2">
                  Platform support replies within one working day. Include your case ID if your question is
                  about an existing report.
                </p>
                <Button to="/contact" variant="primary" size="sm" className="mt-3" iconRight={ArrowRight}>
                  Contact support
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
