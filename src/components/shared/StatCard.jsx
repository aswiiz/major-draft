import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cx } from '../../lib/utils'

/**
 * Dashboard KPI tile. `trend` is an optional { value, direction, label }.
 */
export default function StatCard({ label, value, icon: Icon, tone = 'info', foot, trend, hint, className }) {
  return (
    <div className={cx('statcard', className)}>
      <div className="statcard-top">
        <span className="statcard-label">{label}</span>
        {Icon && (
          <span className={cx('statcard-icon', tone)}>
            <Icon aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="statcard-value">{value}</div>
      <div className="statcard-foot">
        {trend && (
          <span className={cx('trend', trend.direction === 'down' ? 'down' : 'up')}>
            {trend.direction === 'down' ? <ArrowDownRight aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
            {trend.value}
          </span>
        )}
        {foot && <span>{foot}</span>}
        {hint && !foot && <span>{hint}</span>}
      </div>
    </div>
  )
}
