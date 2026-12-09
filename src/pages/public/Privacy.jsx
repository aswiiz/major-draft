import { Link } from 'react-router-dom'
import { Lock, ShieldCheck } from 'lucide-react'

const SECTIONS = [
  {
    title: '1. Who this policy covers',
    body: [
      'This policy describes how Sentinel Trace handles personal data when a family member files a missing person report, when a police officer investigates a case, or when an administrator manages the platform. The demonstration build uses synthetic records; a production deployment would be operated by the participating police authority.',
    ],
  },
  {
    title: '2. Information we process',
    body: [
      'Identity and contact details of the reporter (name, phone number, email address and relationship to the missing person).',
      'Missing person details, including age, physical description and a recent photograph.',
      'Last-seen location data, including a map pin, landmark and area, together with the time reported.',
      'Police complaint or FIR reference, station assignment and investigation notes.',
      'AI candidate detections: camera identifier, timestamp, similarity score, model version and image-quality metrics.',
      'Technical logs required for security and audit, such as sign-in events and administrative changes.',
    ],
  },
  {
    title: '3. Biometric data and AI matching',
    body: [
      'Face matching involves biometric data, which is sensitive. It is processed only for the purpose of locating a reported missing person and only from cameras registered to participating stations.',
      'A candidate match is never treated as an identification. Officers must confirm, reject or request additional evidence, and each decision is recorded with the officer’s identity and a written note.',
      'Family accounts do not receive candidate imagery, raw footage or precise camera coordinates before verification.',
    ],
  },
  {
    title: '4. Legal basis and consent',
    body: [
      'Processing relies on the public task of locating a missing person, the vital interests of that person, and the consent of the reporter for contact handling. Where local law requires additional authorisation for biometric processing, the operating police authority is responsible for obtaining it before enabling matching.',
    ],
  },
  {
    title: '5. Who can see a case',
    body: [
      'The reporting family account sees its own reports, case status and verified updates.',
      'Officers assigned to the case, and their station supervisors, can access the full case file within their station scope.',
      'Administrators manage accounts and infrastructure but are not given a case-browsing workflow for biometric material.',
      'Access is enforced on the server. Client-side route guards are a usability layer, not the security boundary.',
    ],
  },
  {
    title: '6. Retention',
    body: [
      'The default retention window is 90 days after case closure, after which evidence and candidate imagery are deleted. Rejected candidates are purged sooner unless an active investigation requires them.',
      'Audit records are retained for longer because they document accountability for sensitive actions. Retention periods are configurable by the administrator and subject to the operating authority’s policy.',
    ],
  },
  {
    title: '7. Security measures',
    body: [
      'Server-issued session cookies are used for authentication; passwords and session tokens are never written to browser storage.',
      'Sessions expire after 45 minutes of inactivity, and sensitive actions are permission-checked and written to an append-only audit log.',
      'Camera stream credentials are held server-side and are never exposed to the browser or included in case records.',
    ],
  },
  {
    title: '8. Your rights',
    body: [
      'You may request access to the data held about you, ask for corrections, withdraw consent for contact handling, or request deletion once the case has closed. Requests that would obstruct an active investigation are deferred, and you will be told the reason.',
      'To exercise a right, use the privacy settings in the family portal or contact the data protection officer through the contact page.',
    ],
  },
  {
    title: '9. This demonstration build',
    body: [
      'This site is a frontend demonstration for an academic project. It does not transmit reports or connect to camera streams. A demo session marker and any report you file are kept in this browser tab\u2019s sessionStorage \u2014 only so the report survives a refresh \u2014 and are cleared when the tab closes. No real personal or biometric data should be entered.',
    ],
  },
]

export default function Privacy() {
  return (
    <>
      <section className="band section-pad-sm">
        <div className="container">
          <span className="eyebrow"><Lock size={13} aria-hidden="true" /> Legal</span>
          <h1 className="section-title" style={{ marginTop: 12 }}>Privacy policy</h1>
          <p className="section-lead">
            How missing person reports, photographs and AI candidate detections are handled, who can see
            them, and how long they are kept.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-narrow">
          <p className="doc-meta">Last updated 8 December 2026 · Applies to all three portals</p>

          <div className="callout mb-6">
            <ShieldCheck aria-hidden="true" />
            <p>
              <strong>Short version.</strong> Case data is scoped to the reporting family and the assigned
              station. Biometric matching requires officer verification. Families never receive raw footage.
              Retention defaults to 90 days after closure.
            </p>
          </div>

          <div className="doc-body">
            {SECTIONS.map((section) => (
              <section key={section.title}>
                <h2>{section.title}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
              </section>
            ))}

            <h2>10. Contact</h2>
            <p>
              Data protection queries: <a href="mailto:dpo@sentinel.example.gov">dpo@sentinel.example.gov</a>.
              Platform support: <Link to="/contact">contact page</Link>. For an emergency, call 112.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
