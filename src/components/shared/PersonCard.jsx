import { ShieldCheck } from 'lucide-react'
import Portrait from './Portrait'

/** Compact person record used inside case details and admin views. */
export default function PersonCard({ person, footer, subtitle }) {
  if (!person) return null
  return (
    <article className="person-card">
      <div className="person-photo">
        <Portrait seed={person.id} name={person.name} />
        <span className="case-id-float">{person.caseId}</span>
      </div>
      <div className="person-body">
        <h3>{person.name}</h3>
        <p className="xs muted">{subtitle || `${person.age} yrs · ${person.gender} · ${person.height}`}</p>
        <dl className="person-meta">
          <dt>Complexion</dt>
          <dd>{person.complexion}</dd>
          <dt>Hair</dt>
          <dd>{person.hair}</dd>
          <dt>Clothing</dt>
          <dd>{person.clothing}</dd>
        </dl>
        {person.identifyingMarks && (
          <p className="xs muted" style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
            <ShieldCheck size={13} aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
            {person.identifyingMarks}
          </p>
        )}
        {footer && <div className="person-actions">{footer}</div>}
      </div>
    </article>
  )
}
