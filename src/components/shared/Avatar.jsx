import { hashCode, initials } from '../../lib/utils'

const TONES = ['#1d4ed8', '#0f766e', '#7c3aed', '#b45309', '#be123c', '#334155', '#0e7490', '#4d7c0f']

/** Initials avatar with a stable colour per name. */
export default function Avatar({ name = '', size = 'md', tone, title, className = '' }) {
  const color = tone || TONES[hashCode(name) % TONES.length]
  const sizeClass = size === 'sm' ? 'avatar-sm' : size === 'lg' ? 'avatar-lg' : size === 'xl' ? 'avatar-xl' : ''
  return (
    <span
      className={`avatar ${sizeClass} ${className}`}
      style={{ background: color }}
      title={title || name}
      aria-hidden={title ? undefined : 'true'}
    >
      {initials(name) || '—'}
    </span>
  )
}
