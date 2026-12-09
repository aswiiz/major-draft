import { AlertCircle, CheckCircle2, Clock, FileSearch, ShieldCheck, ShieldX, Wifi, WifiOff, Wrench } from 'lucide-react'
import { cx, titleCase } from '../../lib/utils'

/**
 * Single source of truth for status → label/tone/icon mapping across all
 * portals. Keeps case, detection, camera and operation vocabulary consistent.
 */
export const STATUS_MAP = {
  /* cases */
  active: { label: 'Active search', tone: 'warning', icon: FileSearch },
  investigating: { label: 'Investigating', tone: 'info', icon: FileSearch },
  possible_match: { label: 'Possible match', tone: 'purple', icon: AlertCircle },
  resolved: { label: 'Resolved', tone: 'success', icon: CheckCircle2 },
  closed: { label: 'Closed', tone: 'neutral', icon: CheckCircle2 },
  /* detections */
  pending: { label: 'Awaiting verification', tone: 'warning', icon: Clock },
  verified: { label: 'Verified by officer', tone: 'success', icon: ShieldCheck },
  rejected: { label: 'Rejected', tone: 'neutral', icon: ShieldX },
  needs_evidence: { label: 'Evidence requested', tone: 'info', icon: FileSearch },
  /* cameras */
  online: { label: 'Online', tone: 'success', icon: Wifi },
  offline: { label: 'Offline', tone: 'critical', icon: WifiOff },
  maintenance: { label: 'Maintenance', tone: 'warning', icon: Wrench },
  provisioning: { label: 'Provisioning', tone: 'info', icon: Clock },
  /* operations / misc */
  dispatching: { label: 'Dispatching', tone: 'warning', icon: Clock },
  completed: { label: 'Completed', tone: 'success', icon: CheckCircle2 },
  operational: { label: 'Operational', tone: 'success', icon: CheckCircle2 },
  degraded: { label: 'Degraded', tone: 'warning', icon: AlertCircle },
  down: { label: 'Down', tone: 'critical', icon: AlertCircle },
  on_duty: { label: 'On duty', tone: 'success', icon: CheckCircle2 },
  off_duty: { label: 'Off duty', tone: 'neutral', icon: Clock },
  leave: { label: 'On leave', tone: 'warning', icon: Clock },
  suspended: { label: 'Suspended', tone: 'critical', icon: AlertCircle },
  limited: { label: 'Limited service', tone: 'warning', icon: AlertCircle },
}

export default function StatusBadge({ status, label, showIcon = true, className }) {
  const meta = STATUS_MAP[status] || { label: titleCase(status || 'Unknown'), tone: 'neutral', icon: Clock }
  const Icon = meta.icon
  return (
    <span className={cx('badge', `badge-${meta.tone}`, className)}>
      {showIcon && <Icon aria-hidden="true" />}
      {label || meta.label}
    </span>
  )
}
