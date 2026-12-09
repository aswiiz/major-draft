import { AlertCircle } from 'lucide-react'
import { cx } from '../../lib/utils'

export function Field({ label, htmlFor, required, error, hint, children, className }) {
  return (
    <div className={cx('field', className)}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label}
          {required && <span className="req" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="error-text" id={htmlFor ? `${htmlFor}-error` : undefined}>
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </span>
      ) : (
        hint && <span className="hint">{hint}</span>
      )}
    </div>
  )
}

export function Input({ id, error, className, ...rest }) {
  return (
    <input
      id={id}
      className={cx('input', className)}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error && id ? `${id}-error` : undefined}
      {...rest}
    />
  )
}

export function Select({ id, error, className, children, ...rest }) {
  return (
    <select
      id={id}
      className={cx('select', className)}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error && id ? `${id}-error` : undefined}
      {...rest}
    >
      {children}
    </select>
  )
}

export function Textarea({ id, error, className, ...rest }) {
  return (
    <textarea
      id={id}
      className={cx('textarea', className)}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error && id ? `${id}-error` : undefined}
      {...rest}
    />
  )
}

export function Switch({ checked, onChange, label, id }) {
  return (
    <label className="switch" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch-track" aria-hidden="true" />
      {label && <span>{label}</span>}
    </label>
  )
}
