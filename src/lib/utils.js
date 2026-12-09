/* Small shared helpers. No dependency on any state. */

export const cx = (...parts) => parts.filter(Boolean).join(' ')

/** Stable 32-bit hash of a string, used for deterministic demo avatars. */
export function hashCode(str = '') {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

export function initials(name = '') {
  return name
    .replace(/[^\p{L}\s'-]/gu, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const DATE_FMT = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const DATETIME_FMT = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

const TIME_FMT = new Intl.DateTimeFormat('en-IN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

export const formatDate = (iso) => (iso ? DATE_FMT.format(new Date(iso)) : '—')
export const formatDateTime = (iso) => (iso ? DATETIME_FMT.format(new Date(iso)) : '—')
export const formatTime = (iso) => (iso ? TIME_FMT.format(new Date(iso)) : '—')

/** Relative time against a fixed demo clock (2026-12-08T06:35:00+05:30). */
export const DEMO_NOW = new Date('2026-12-08T06:35:00+05:30').getTime()

export function timeAgo(iso, now = DEMO_NOW) {
  if (!iso) return '—'
  const diff = Math.max(0, now - new Date(iso).getTime())
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hr${hours > 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return formatDate(iso)
}

export function durationBetween(startIso, endIso = new Date(DEMO_NOW).toISOString()) {
  if (!startIso) return '—'
  const ms = Math.max(0, new Date(endIso).getTime() - new Date(startIso).getTime())
  const hours = Math.floor(ms / 3600000)
  if (hours < 1) return `${Math.max(1, Math.floor(ms / 60000))} min`
  if (hours < 48) return `${hours} hr${hours > 1 ? 's' : ''}`
  const days = Math.floor(hours / 24)
  return `${days} day${days > 1 ? 's' : ''}`
}

export const titleCase = (value = '') =>
  value
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())

export const pct = (value, digits = 1) => `${Number(value).toFixed(digits)}%`

export const paginate = (rows, page, pageSize) =>
  rows.slice((page - 1) * pageSize, page * pageSize)

export const totalPages = (count, pageSize) => Math.max(1, Math.ceil(count / pageSize))

export function sortRows(rows, key, direction = 'asc') {
  if (!key) return rows
  const factor = direction === 'desc' ? -1 : 1
  return [...rows].sort((a, b) => {
    const av = a[key]
    const bv = b[key]
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor
    return String(av ?? '').localeCompare(String(bv ?? ''), undefined, { numeric: true }) * factor
  })
}

export const includesQuery = (row, fields, query) => {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return fields.some((field) => String(row[field] ?? '').toLowerCase().includes(q))
}

export const downloadFile = (filename, content, mime = 'text/plain;charset=utf-8') => {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function toCsv(rows, columns) {
  const escape = (value) => {
    const text = value == null ? '' : String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const header = columns.map((c) => escape(c.label)).join(',')
  const body = rows.map((row) => columns.map((c) => escape(row[c.key])).join(',')).join('\n')
  return `${header}\n${body}`
}

/* ---- validation helpers (used by forms) ---- */
export const isEmail = (value = '') => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim())
export const isPhone = (value = '') => /^[+]?[\d\s-]{8,16}$/.test(value.trim())
export const isPincode = (value = '') => /^\d{5,6}$/.test(value.trim())
export const minLen = (value = '', n = 1) => value.trim().length >= n

/** Field-level validation helper: returns an errors object. */
export function validate(values, rules) {
  const errors = {}
  Object.entries(rules).forEach(([field, checks]) => {
    for (const check of checks) {
      if (check.when && !check.when(values)) continue
      const message = check.test(values[field], values)
      if (message) {
        errors[field] = message
        break
      }
    }
  })
  return errors
}
