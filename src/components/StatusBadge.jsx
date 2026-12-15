import { STATUS_STYLES, STAGE_STYLES } from '../lib/constants'

export function StatusBadge({ status }) {
  return <span className={`status-badge ${STATUS_STYLES[status] ?? 'status-active'}`}>{status}</span>
}

export function StageBadge({ stage }) {
  return <span className={`stage-badge ${STAGE_STYLES[stage] ?? 'stage-0'}`}>{stage}</span>
}
