import { useMemo, useState } from 'react'
import { STAGES } from '../lib/constants'
import { StatusBadge, StageBadge } from '../components/StatusBadge'
import ApplicationForm from '../components/ApplicationForm'

const SAMPLE_DATA = [
  { company: 'Nimbus Labs', role: 'Frontend Engineer', stage: 'Manager Interview', status: 'Active', jobFamily: 'Program & Project Management', industry: 'Technology', appliedDate: '2026-11-28', notes: 'Tech interview scheduled' },
  { company: 'Fjord Analytics', role: 'Data Analyst', stage: 'Applied', status: 'Active', jobFamily: 'Other', industry: 'Technology', appliedDate: '2026-12-02', notes: '' },
  { company: 'Beacon Health', role: 'Product Manager', stage: 'Screening', status: 'Active', jobFamily: 'Program & Project Management', industry: 'Healthcare', appliedDate: '2026-12-05', notes: 'Recruiter call next week' },
  { company: 'Marlowe Capital', role: 'Software Engineer', stage: 'Offer', status: 'Active', jobFamily: 'Other', industry: 'Finance & Insurance', appliedDate: '2026-10-20', notes: 'Verbal offer, negotiating' },
  { company: 'Solstice Energy', role: 'UX Designer', stage: 'Manager Interview', status: 'Rejected', jobFamily: 'Other', industry: 'Energy', appliedDate: '2026-11-10', notes: '' },
  { company: 'Kite Retail', role: 'Growth Marketer', stage: 'Applied', status: 'Active', jobFamily: 'Other', industry: 'Retail & E-commerce', appliedDate: '2026-12-08', notes: '' },
  { company: 'Halcyon Consulting', role: 'Business Analyst', stage: 'Case Assignment', status: 'Active', jobFamily: 'Program & Project Management', industry: 'Consulting', appliedDate: '2026-11-15', notes: 'Case study round done' },
  { company: 'Orbit Media', role: 'Backend Engineer', stage: 'Offer', status: 'Active', jobFamily: 'Other', industry: 'Media & Entertainment', appliedDate: '2026-09-30', notes: 'Signed!' },
]

export default function ApplicationsPage({ applications, onAdd, onUpdate, onRemove, onAddSample }) {
  const [view, setView] = useState('Active')
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('All')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const visible = useMemo(() => {
    return applications
      .filter((a) => (view === 'all' ? true : a.status === view))
      .filter((a) => (stageFilter === 'All' ? true : a.stage === stageFilter))
      .filter((a) => {
        const q = search.trim().toLowerCase()
        if (!q) return true
        return [a.company, a.role, a.jobFamily, a.industry].some((v) => v?.toLowerCase().includes(q))
      })
      .sort((a, b) => (b.appliedDate ?? '').localeCompare(a.appliedDate ?? ''))
  }, [applications, view, search, stageFilter])

  const activeCount = applications.filter((a) => a.status === 'Active').length
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Applications</h1>
          <p className="subtitle">
            {activeCount} active · {rejectedCount} rejected · {applications.length} total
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
              <button className={view === 'Active' ? 'active' : ''} onClick={() => setView('Active')}>
                Active
              </button>
              <button className={view === 'Rejected' ? 'active' : ''} onClick={() => setView('Rejected')}>
                Rejected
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
              {['All', ...STAGES].map((s) => (
                <button
                  key={s}
                  className={`chip ${stageFilter === s ? 'chip-active' : ''}`}
                  onClick={() => setStageFilter(s)}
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
                  <th>Stage</th>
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
                      <StageBadge stage={a.stage} />
                    </td>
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
                    <td colSpan={8} className="empty-row">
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
