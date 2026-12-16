import { useState } from 'react'
import { DEFAULT_STAGE, DEFAULT_STATUS, JOB_FAMILIES } from '../lib/constants'
import { useSettings } from '../hooks/useSettings'

const EMPTY = {
  company: '',
  role: '',
  stage: DEFAULT_STAGE,
  status: DEFAULT_STATUS,
  jobFamily: JOB_FAMILIES[0],
  industry: null,
  appliedDate: new Date().toISOString().slice(0, 10),
  notes: '',
}

export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const { stages, statuses, industries } = useSettings()
  const [form, setForm] = useState(() => {
    const base = initial ?? EMPTY
    return {
      ...base,
      stage: stages.includes(base.stage) ? base.stage : stages[0],
      status: statuses.includes(base.status) ? base.status : statuses[0],
      industry: base.industry ?? industries[0],
    }
  })

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.company.trim()) return
    onSubmit({ ...form, company: form.company.trim(), role: form.role.trim() })
  }

  return (
    <div className="overlay" onClick={onCancel}>
      <form className="modal" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{initial ? 'Edit application' : 'New application'}</h2>
        <div className="form-grid">
          <label className="field">
            <span>Company *</span>
            <input value={form.company} onChange={set('company')} placeholder="Acme Inc." required />
          </label>
          <label className="field">
            <span>Role</span>
            <input value={form.role} onChange={set('role')} placeholder="Frontend Engineer" />
          </label>
          <label className="field">
            <span>Stage</span>
            <select value={form.stage} onChange={set('stage')}>
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Applied on</span>
            <input type="date" value={form.appliedDate} onChange={set('appliedDate')} />
          </label>
          <label className="field">
            <span>Job family</span>
            <select value={form.jobFamily} onChange={set('jobFamily')}>
              {JOB_FAMILIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <label className="field field-full">
            <span>Industry</span>
            <select value={form.industry} onChange={set('industry')}>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </label>
          <label className="field field-full">
            <span>Notes</span>
            <textarea value={form.notes} onChange={set('notes')} rows={3} placeholder="Referral, recruiter name, next steps…" />
          </label>
        </div>
        <p className="form-hint">Rejected applications stay at the last stage they reached.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {initial ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </div>
  )
}
