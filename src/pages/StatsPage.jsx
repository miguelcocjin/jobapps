import { useMemo } from 'react'
import { useSettings } from '../hooks/useSettings'
import SankeyChart from '../components/SankeyChart'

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
  const { stages, statuses } = useSettings()

  const stats = useMemo(() => {
    const activeStatus = statuses[0]
    const stageIdx = (a) => {
      const i = stages.indexOf(a.stage)
      return i === -1 ? 0 : i
    }
    const total = applications.length
    const byStatus = statuses.map((status) => ({
      status,
      count: applications.filter((a) => a.status === status).length,
    }))
    const reached = stages.map((_, i) => applications.filter((a) => stageIdx(a) >= i).length)
    const offers = reached[stages.length - 1]
    const responded = applications.filter((a) => a.status !== activeStatus || stageIdx(a) > 0).length
    return {
      total,
      byStatus,
      reached,
      offers,
      responseRate: pct(responded, total),
      byFamily: countBy(applications, 'jobFamily'),
      byIndustry: countBy(applications, 'industry'),
    }
  }, [applications, stages, statuses])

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
        {stats.byStatus.map(({ status, count }) => (
          <KpiCard key={status} label={status} value={count} hint={status === statuses[0] ? 'in progress' : 'not continuing'} />
        ))}
        <KpiCard label={`Reached ${stages[stages.length - 1]}`} value={stats.offers} accent />
        <KpiCard label="Response rate" value={`${stats.responseRate}%`} hint="moved past applied" />
      </div>

      <div className="card sankey-card">
        <h3>Stage flows</h3>
        <p className="funnel-note">
          Each column is a recruitment stage; its height is the number of applications that reached it. The red block at
          the bottom of a column marks applications rejected at that stage, and the ribbon flowing to the next column is
          everyone still moving forward. Hover for exact counts.
        </p>
        <SankeyChart applications={applications} />
      </div>

      <div className="card funnel">
        <h3>Funnel by stage</h3>
        <p className="funnel-note">Counts include active and rejected applications that reached each stage.</p>
        {stages.map((stage, i) => {
          const count = stats.reached[i]
          const prev = i === 0 ? null : stats.reached[i - 1]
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
                <div className={`funnel-fill funnel-fill-${i % 8}`} style={{ width: `${width}%` }} />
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
