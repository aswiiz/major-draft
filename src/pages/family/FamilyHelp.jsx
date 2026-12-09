import { Link } from 'react-router-dom'
import { AlertCircle, BookOpen, FileQuestion, LifeBuoy, Mail, MessageSquare, PhoneCall, Radar, ShieldCheck, Siren } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import Button from '../../components/ui/Button'

const TOPICS = [
  {
    icon: FileQuestion,
    title: 'Filing and updating a report',
    items: [
      ['What details do I need before starting?', 'A recent photograph, age and description, last-seen time and location, and your contact number. An FIR number is helpful but not required to submit.'],
      ['Can I edit a submitted report?', 'Contact the investigating officer to correct case details. Photographs and location pins are locked once the case is active to preserve evidence integrity.'],
      ['What does “possible match” mean?', 'The AI found a similar face on an authorised camera. It is a lead. An officer must confirm or reject it before any location is shared with you.'],
    ],
  },
  {
    icon: Radar,
    title: 'Detection alerts',
    items: [
      ['Why is the location hidden?', 'Camera coordinates are withheld until verification to protect the investigation and the privacy of bystanders. You will receive an authorised location once confirmed.'],
      ['How many alerts will I receive?', 'Only candidates that pass the model threshold and are reviewed by an officer. Unverified candidates appear in your case view without location detail.'],
      ['What if a verified sighting is wrong?', 'Call the investigating officer immediately and quote the detection ID. Verification can be revised, and the case note is updated.'],
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Privacy and security',
    items: [
      ['Who can see my contact number?', 'Investigating officers handling your case. You can restrict visibility further in privacy settings.'],
      ['Can I download my data?', 'Yes. Privacy settings has a data export that produces a JSON bundle of your reports and timeline.'],
      ['How long is case data kept?', 'Ninety days after closure by default. Audit records are held longer for accountability.'],
    ],
  },
]

export default function FamilyHelp() {
  return (
    <>
      <PageHeader
        title="Help & support"
        description="Guidance for reporting, understanding alerts and keeping your account secure."
        actions={<Button to="/contact" variant="primary" icon={MessageSquare}>Contact support</Button>}
      />

      <div className="grid-3 mb-5">
        <a href="tel:112" className="card card-pad" style={{ color: 'inherit', borderLeft: '3px solid var(--red-600)' }}>
          <span className="statcard-icon critical"><Siren aria-hidden="true" /></span>
          <h3 style={{ fontSize: 'var(--fs-sm)', marginTop: 10 }}>Emergency</h3>
          <p style={{ fontSize: 'var(--fs-xl)', fontWeight: 600 }}>112</p>
          <p className="xs muted">Police, fire and ambulance · 24×7</p>
        </a>
        <a href="tel:+918022001100" className="card card-pad" style={{ color: 'inherit' }}>
          <span className="statcard-icon info"><PhoneCall aria-hidden="true" /></span>
          <h3 style={{ fontSize: 'var(--fs-sm)', marginTop: 10 }}>Central City station</h3>
          <p className="small strong">+91 80 2200 1100</p>
          <p className="xs muted">Quote your case reference</p>
        </a>
        <a href="mailto:support@sentinel.example.gov" className="card card-pad" style={{ color: 'inherit' }}>
          <span className="statcard-icon success"><Mail aria-hidden="true" /></span>
          <h3 style={{ fontSize: 'var(--fs-sm)', marginTop: 10 }}>Platform support</h3>
          <p className="small strong">support@sentinel.example.gov</p>
          <p className="xs muted">Reply within one working day</p>
        </a>
      </div>

      <div className="grid-2 split-aside align-start">
        <div className="col gap-4">
          {TOPICS.map((topic) => {
            const Icon = topic.icon
            return (
              <div className="card" key={topic.title}>
                <div className="card-head">
                  <h2 className="card-title"><Icon aria-hidden="true" /> {topic.title}</h2>
                </div>
                <div className="card-body" style={{ paddingTop: 4, paddingBottom: 8 }}>
                  {topic.items.map(([question, answer]) => (
                    <details className="faq-item" key={question}>
                      <summary>{question}</summary>
                      <p>{answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <aside className="col gap-4">
          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <BookOpen size={15} aria-hidden="true" /> Quick links
            </h3>
            <div className="col gap-2 mt-3 small">
              <Link to="/family/reports/new">File a new report</Link>
              <Link to="/family/reports">Review my reports</Link>
              <Link to="/family/alerts">Detection alerts</Link>
              <Link to="/family/security">Account security</Link>
              <Link to="/family/privacy">Privacy settings</Link>
              <Link to="/privacy">Privacy policy</Link>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}>
              <LifeBuoy size={15} aria-hidden="true" /> Reporting checklist
            </h3>
            <ol className="col gap-2 mt-3 xs muted" style={{ paddingLeft: 16, listStyle: 'decimal' }}>
              <li>Call 112 first if there is immediate danger.</li>
              <li>Register a police complaint and note the FIR number.</li>
              <li>Collect a recent, clear photograph.</li>
              <li>Write down the last confirmed time and place.</li>
              <li>File the platform report with those details.</li>
              <li>Keep your phone reachable for the officer.</li>
            </ol>
          </div>

          <div className="callout callout-danger">
            <AlertCircle aria-hidden="true" />
            <p className="xs">
              <strong>Never approach a suspected sighting alone.</strong> Call the investigating officer or
              112 and share the location and time.
            </p>
          </div>
        </aside>
      </div>
    </>
  )
}
