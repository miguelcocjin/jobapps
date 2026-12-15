import { useMemo } from 'react'
import { FUNNEL_STAGES, PENDING_STATUSES } from '../lib/constants'

const REACHED_INDEX = { Applied: 0, Screening: 1, Interview: 2, Offer: 3, Accepted: 3, Rejected: 0 }

function stageReached(status, stageIndex) {
  return (REACHED_INDEX[status] ?? 0) >= stageIndex
}

function pct(part, whole) {
  if (!whole) return 0
  return Math.round((part / whole) * 100)
}

function countBy(applications, field) {
  const counts = new Map()
  for (const a of applications) {
    const key = a[field] || 'Other'
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])
}

function KpiCard({ label, value, hint, accent }) {
  return (
    <div className={`card kpi ${accent ? 'kpi-accent' : ''}`}>
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  )
}

function Breakdown({ title, rows }) {
  const max = rows.length ? rows[0][1] : 1
  return (
    <div className="card breakdown">
      <h3>{title}</h3>
      {rows.length === 0 && <p className="empty-row">No data yet.</p>}
      {rows.map(([name, count]) => (
        <div className="bar-row" key={name}>
          <span className="bar-label">{name}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(count / max) * 100}%` }} />
          </div>
          <span className="bar-count">{count}</span>
        </div>
      ))}
    </div>
  )
}

export default function StatsPage({ applications }) {
  const stats = useMemo(() => {
    const total = applications.length
    const pending = applications.filter((a) => PENDING_STATUSES.includes(a.status)).length
    const stageCounts = FUNNEL_STAGES.map((_, i) => applications.filter((a) => stageReached(a.status, i)).length)
    const interviews = applications.filter((a) => stageReached(a.status, 2)).length
    const offers = applications.filter((a) => a.status === 'Offer' || a.status === 'Accepted').length
    const responded = applications.filter((a) => a.status !== 'Applied').length
    return {
      total,
      pending,
      stageCounts,
      interviews,
      offers,
      responseRate: pct(responded, total),
      byFamily: countBy(applications, 'jobFamily'),
      byIndustry: countBy(applications, 'industry'),
    }
  }, [applications])

  if (applications.length === 0) {
    return (
      <div>
        <div className="page-head">
          <div>
            <h1>Statistics</h1>
            <p className="subtitle">Your funnel from application to offer</p>
          </div>
        </div>
        <div className="empty-card">
          <h2>Nothing to show yet</h2>
          <p>Add some applications on the Applications page and your funnel will appear here.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Statistics</h1>
          <p className="subtitle">Your funnel from application to offer</p>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Total applications" value={stats.total} />
        <KpiCard label="Pending" value={stats.pending} hint="still in play" />
        <KpiCard label="Interviews" value={stats.interviews} hint="reached interview stage" />
        <KpiCard label="Offers" value={stats.offers} accent />
        <KpiCard label="Response rate" value={`${stats.responseRate}%`} hint="heard back" />
      </div>

      <div className="card funnel">
        <h3>Application funnel</h3>
        <p className="funnel-note">Counts assume a rejected application is only known to have reached the applied stage.</p>
        {FUNNEL_STAGES.map((stage, i) => {
          const count = stats.stageCounts[i]
          const prev = i === 0 ? null : stats.stageCounts[i - 1]
          const width = stats.total ? Math.max((count / stats.total) * 100, 6) : 0
          return (
            <div className="funnel-stage" key={stage}>
              <div className="funnel-meta">
                <span className="funnel-name">{stage}</span>
                <span className="funnel-nums">
                  {count} {prev !== null && <em className="funnel-conv">{pct(count, prev)}% from previous</em>}
                </span>
              </div>
              <div className="funnel-track">
                <div className={`funnel-fill funnel-fill-${i}`} style={{ width: `${width}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="breakdown-grid">
        <Breakdown title="By job family" rows={stats.byFamily} />
        <Breakdown title="By industry" rows={stats.byIndustry} />
      </div>
    </div>
  )
}
