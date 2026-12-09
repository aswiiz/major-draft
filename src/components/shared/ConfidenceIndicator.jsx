import { cx } from '../../lib/utils'

/**
 * Candidate-match similarity indicator.
 * AI matches are never presented as confirmed identity — the label always
 * says "similarity", and verification status sits beside it.
 */
export default function ConfidenceIndicator({ value = 0, label = 'Face similarity', threshold, className, showBar = true }) {
  const level = value >= 80 ? 'high' : value >= 65 ? 'medium' : 'low'
  const text = value >= 80 ? 'High similarity' : value >= 65 ? 'Moderate similarity' : 'Low similarity'
  return (
    <div className={cx('confidence', level, className)}>
      <div className="confidence-top">
        <span className="confidence-value">{Number(value).toFixed(1)}%</span>
        <span className="confidence-label">{label}</span>
      </div>
      {showBar && (
        <div
          className="confidence-bar"
          role="meter"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <span style={{ width: `${Math.min(100, value)}%` }} />
        </div>
      )}
      <div className="xs muted">
        {text}
        {threshold ? ` · above ${threshold}% review threshold` : ''}
      </div>
    </div>
  )
}
