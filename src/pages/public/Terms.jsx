import { Link } from 'react-router-dom'
import { FileText } from 'lucide-react'

const SECTIONS = [
  ['1. Acceptance', 'By accessing Sentinel Trace you agree to these terms. If you do not agree, do not use the platform. This demonstration build is provided for evaluation and academic presentation.'],
  ['2. Purpose of the platform', 'Sentinel Trace helps families report missing persons and helps participating police units coordinate an investigation. It is a coordination tool. It is not an emergency dispatch service, a replacement for calling 112, or a guarantee of locating any person.'],
  ['3. Accounts and access', 'Family accounts are self-registered and verified by one-time code. Police and administrator accounts are provisioned by an administrator and bound to a badge number and station. You must not share credentials, use another person’s account, or attempt to access a case outside your assignment.'],
  ['4. Accurate reporting', 'You must provide information you believe to be true. Deliberately false missing person reports are a criminal offence in most jurisdictions and will result in account suspension and referral to the authorities.'],
  ['5. AI-assisted results', 'The platform presents face-similarity candidates as possible matches only. Scores are probabilistic and may be wrong. Only an officer’s recorded verification is treated as a sighting. You must not rely on a candidate score as confirmation that a person has been located.'],
  ['6. Prohibited use', 'Do not use the platform to surveil a person without a lawful missing person report, to attempt re-identification of unknown individuals, to scrape or export case data, to probe or bypass access controls, or to upload unlawful content.'],
  ['7. Camera and footage restrictions', 'Camera streams are restricted to authorised officers. The demo build contains no live video. Credentials for stream access are never displayed in the interface and must never be recorded in case notes.'],
  ['8. Intellectual property', 'The interface, design system and source structure are provided for the project owner’s use. Third-party libraries remain under their respective licences.'],
  ['9. Availability and changes', 'Features may change while the project is under development. Maintenance windows, demonstration resets and data resets may occur without notice.'],
  ['10. Limitation of liability', 'To the extent permitted by law, the project authors are not liable for indirect or consequential loss arising from use of this demonstration. Nothing in these terms limits liability that cannot lawfully be limited.'],
  ['11. Governing law', 'A production deployment would be governed by the laws of the jurisdiction operating the platform. For this academic demonstration, the regulations of the hosting institution apply.'],
]

export default function Terms() {
  return (
    <>
      <section className="band section-pad-sm">
        <div className="container">
          <span className="eyebrow"><FileText size={13} aria-hidden="true" /> Legal</span>
          <h1 className="section-title" style={{ marginTop: 12 }}>Terms and conditions</h1>
          <p className="section-lead">
            The rules for using Sentinel Trace, including acceptable reporting, account responsibilities and
            the limits of AI-assisted results.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-narrow">
          <p className="doc-meta">Last updated 8 December 2026 · Version 1.0 (demonstration)</p>

          <div className="callout callout-warning mb-6">
            <FileText aria-hidden="true" />
            <p>
              <strong>Demonstration notice.</strong> This deployment uses synthetic cases, cameras and
              detection candidates. Do not submit real personal data through the demo forms.
            </p>
          </div>

          <div className="doc-body">
            {SECTIONS.map(([title, text]) => (
              <section key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
            <h2>12. Contact</h2>
            <p>
              Questions about these terms can be sent through the <Link to="/contact">contact page</Link>.
              Privacy handling is described in the <Link to="/privacy">privacy policy</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
