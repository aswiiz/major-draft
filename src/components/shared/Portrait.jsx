import { hashCode } from '../../lib/utils'

/**
 * Deterministic illustrated portrait placeholder.
 *
 * The demo does not ship photographs of real people. Each seed produces a
 * stable, clearly stylised illustration so cards, comparisons and lists can
 * be evaluated with realistic proportions. A real deployment renders the
 * uploaded photograph through the authorised media endpoint instead.
 */
const SKIN = ['#e8b98f', '#d9a273', '#c78a5c', '#a86a42', '#8a5432', '#f0cba8']
const HAIR = ['#1f2937', '#3f2a1d', '#4b3325', '#111827', '#5b4636', '#2b2b2b']
const SHIRT = ['#2563eb', '#0f766e', '#7c3aed', '#b45309', '#be123c', '#334155', '#0891b2']
const BACKDROP = [
  ['#e8eef7', '#c9d8ec'],
  ['#e6f0ea', '#c3dbcf'],
  ['#f1e9f7', '#d8c9ea'],
  ['#f7ece4', '#e6cdb8'],
  ['#e6eef4', '#c2d5e2'],
]

export default function Portrait({ seed = '', name = '', className, label, style }) {
  const hash = hashCode(seed || name || 'sentinel')
  const skin = SKIN[hash % SKIN.length]
  const hair = HAIR[Math.floor(hash / 3) % HAIR.length]
  const shirt = SHIRT[Math.floor(hash / 7) % SHIRT.length]
  const [bg1, bg2] = BACKDROP[Math.floor(hash / 11) % BACKDROP.length]
  const styleVariant = Math.floor(hash / 13) % 4
  const glasses = Math.floor(hash / 17) % 8 === 0
  const gradientId = `pt-${hash}`
  const hairPath =
    styleVariant === 0
      ? 'M94 148c-4-44 20-72 56-72s60 28 56 72c-8-18-20-30-24-46-18 12-52 16-66 4-6 14-14 26-22 42Z'
      : styleVariant === 1
        ? 'M92 152c-2-48 24-78 58-78s60 30 58 78c-10-16-14-32-16-48-14 10-28 12-42 12s-28-2-42-12c-2 16-6 32-16 48Z'
        : styleVariant === 2
          ? 'M96 138c6-40 26-62 54-62s48 22 54 62c-12-10-18-24-20-38-12 8-24 10-34 10s-22-2-34-10c-2 14-8 28-20 38Z'
          : 'M90 150c0-46 26-76 60-76s60 30 60 76c-8-6-12-18-14-34-16 14-30 18-46 18s-30-4-46-18c-2 16-6 28-14 34Z'

  return (
    <div className={`portrait-frame ${className || ''}`} style={style}>
      <svg className="portrait" viewBox="0 0 300 300" role="img" aria-label={`Illustrated placeholder portrait of ${name || 'the reported person'}`}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg1} />
            <stop offset="100%" stopColor={bg2} />
          </linearGradient>
          <clipPath id={`${gradientId}-clip`}>
            <rect width="300" height="300" />
          </clipPath>
        </defs>
        <rect width="300" height="300" fill={`url(#${gradientId})`} />
        <g clipPath={`url(#${gradientId}-clip)`}>
          <circle cx="150" cy="96" r="120" fill="#ffffff" opacity="0.18" />
          {/* shoulders */}
          <path d="M42 300c0-62 44-98 108-98s108 36 108 98Z" fill={shirt} />
          <path d="M123 196h54v30c0 14-12 22-27 22s-27-8-27-22Z" fill={skin} />
          {/* ears */}
          <ellipse cx="93" cy="152" rx="9" ry="13" fill={skin} />
          <ellipse cx="207" cy="152" rx="9" ry="13" fill={skin} />
          {/* head */}
          <path d="M96 138c0-40 22-64 54-64s54 24 54 64v18c0 38-22 60-54 60s-54-22-54-60Z" fill={skin} />
          <path d={hairPath} fill={hair} />
          {/* features */}
          <ellipse cx="128" cy="150" rx="5.4" ry="6.4" fill="#2a211c" />
          <ellipse cx="172" cy="150" rx="5.4" ry="6.4" fill="#2a211c" />
          <path d="M118 136c5-4 12-4 17-1" stroke={hair} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M165 135c5-3 12-3 17 1" stroke={hair} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M150 152v16c0 3-3 5-6 6" stroke="#00000022" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M136 186c8 6 20 6 28 0" stroke="#8a4b3d" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          {glasses && (
            <g stroke="#2f3b4c" strokeWidth="2.6" fill="none" opacity="0.9">
              <rect x="112" y="140" width="31" height="22" rx="7" />
              <rect x="157" y="140" width="31" height="22" rx="7" />
              <path d="M143 150h14M112 148l-12-4M188 148l12-4" />
            </g>
          )}
          {/* soft vignette */}
          <rect width="300" height="300" fill="none" stroke="#0f172a" strokeOpacity="0.06" strokeWidth="2" />
        </g>
      </svg>
      {label && <span className="portrait-badge">{label}</span>}
    </div>
  )
}
