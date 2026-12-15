import { useMemo, useState } from 'react'
import { STATUSES, PENDING_STATUSES } from '../lib/constants'
import StatusBadge from '../components/StatusBadge'
import ApplicationForm from '../components/ApplicationForm'

const SAMPLE_DATA = [
  { company: 'Nimbus Labs', role: 'Frontend Engineer', status: 'Interview', jobFamily: 'Software Engineering', industry: 'Technology', appliedDate: '2025-11-28', notes: 'Tech interview scheduled' },
  { company: 'Fjord Analytics', role: 'Data Analyst', status: 'Applied', jobFamily: 'Data & Analytics', industry: 'Technology', appliedDate: '2025-12-02', notes: '' },
  { company: 'Beacon Health', role: 'Product Manager', status: 'Screening', jobFamily: 'Product', industry: 'Healthcare', appliedDate: '2025-12-05', notes: 'Recruiter call next week' },
  { company: 'Marlowe Capital', role: 'Software Engineer', status: 'Offer', jobFamily: 'Software Engineering', industry: 'Finance', appliedDate: '2025-10-20', notes: 'Verbal offer, negotiating' },
  { company: 'Solstice Energy', role: 'UX Designer', status: 'Rejected', jobFamily: 'Design', industry: 'Energy', appliedDate: '2025-11-10', notes: '' },
  { company: 'Kite Retail', role: 'Growth Marketer', status: 'Applied', jobFamily: 'Marketing', industry: 'Retail & E-commerce', appliedDate: '2025-12-08', notes: '' },
  { company: 'Halcyon Consulting', role: 'Business Analyst', status: 'Interview', jobFamily: 'Operations', industry: 'Consulting', appliedDate: '2025-11-15', notes: 'Case study round done' },
  { company: 'Orbit Media', role: 'Backend Engineer', status: 'Accepted', jobFamily: 'Software Engineering', industry: 'Media & Entertainment', appliedDate: '2025-09-30', notes: 'Signed!' },
]

export default function ApplicationsPage({ applications, onAdd, onUpdate, onRemove, onAddSample }) {
  const [view, setView] = useState('pending')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const visible = useMemo(() => {
    return applications
      .filter((a) => (view === 'pending' ? PENDING_STATUSES.includes(a.status) : true))
      .filter((a) => (statusFilter === 'All' ? true : a.status === statusFilter))
      .filter((a) => {
        const q = search.trim().toLowerCase()
        if (!q) return true
        return [a.company, a.role, a.jobFamily, a.industry].some((v) => v?.toLowerCase().includes(q))
      })
      .sort((a, b) => (b.appliedDate ?? '').localeCompare(a.appliedDate ?? ''))
  }, [applications, view, search, statusFilter])

  const pendingCount = applications.filter((a) => PENDING_STATUSES.includes(a.status)).length

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Applications</h1>
          <p className="subtitle">
            {pendingCount} pending · {applications.length} total
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add application
        </button>
      </div>

      {applications.length === 0 && (
        <div className="empty-card">
          <h2>No applications yet</h2>
          <p>Start tracking your job search, or load a few sample applications to see how it works.</p>
          <button className="btn btn-secondary" onClick={() => onAddSample(SAMPLE_DATA)}>
            Load sample data
          </button>
        </div>
      )}

      {applications.length > 0 && (
        <>
          <div className="toolbar">
            <div className="segmented">
              <button className={view === 'pending' ? 'active' : ''} onClick={() => setView('pending')}>
                Pending
              </button>
              <button className={view === 'all' ? 'active' : ''} onClick={() => setView('all')}>
                All
              </button>
            </div>
            <input
              className="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, family…"
            />
            <div className="chips">
              {['All', ...STATUSES].map((s) => (
                <button
                  key={s}
                  className={`chip ${statusFilter === s ? 'chip-active' : ''}`}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="card table-card">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Job family</th>
                  <th>Industry</th>
                  <th>Applied</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((a) => (
                  <tr key={a.id}>
                    <td className="cell-strong">{a.company}</td>
                    <td>{a.role || '—'}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>{a.jobFamily}</td>
                    <td>{a.industry}</td>
                    <td className="cell-muted">{a.appliedDate || '—'}</td>
                    <td className="cell-actions">
                      <button className="icon-btn" title="Edit" onClick={() => setEditing(a)}>
                        ✏️
                      </button>
                      <button className="icon-btn" title="Delete" onClick={() => onRemove(a.id)}>
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-row">
                      No applications match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showForm && (
        <ApplicationForm
          onCancel={() => setShowForm(false)}
          onSubmit={(data) => {
            onAdd(data)
            setShowForm(false)
          }}
        />
      )}
      {editing && (
        <ApplicationForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(data) => {
            onUpdate(editing.id, data)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
