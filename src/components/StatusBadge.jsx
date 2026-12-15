import { STATUS_STYLES } from '../lib/constants'

export default function StatusBadge({ status }) {
  return <span className={`status-badge ${STATUS_STYLES[status] ?? 'status-applied'}`}>{status}</span>
}
