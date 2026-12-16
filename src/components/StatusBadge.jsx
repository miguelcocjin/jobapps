import { useSettings } from '../hooks/useSettings'

const STATUS_CLASSES = ['status-0', 'status-1', 'status-2', 'status-3']

export function StatusBadge({ status }) {
  const { statuses } = useSettings()
  const i = statuses.indexOf(status)
  const cls = STATUS_CLASSES[(i === -1 ? STATUS_CLASSES.length - 1 : i) % STATUS_CLASSES.length]
  return <span className={`status-badge ${cls}`}>{status}</span>
}

export function StageBadge({ stage }) {
  const { stages } = useSettings()
  const i = stages.indexOf(stage)
  const cls = `stage-${(i === -1 ? 0 : i) % 8}`
  return <span className={`stage-badge ${cls}`}>{stage}</span>
}
