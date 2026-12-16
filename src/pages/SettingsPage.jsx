import { useState } from 'react'
import { useSettings } from '../hooks/useSettings'

const LISTS = [
  {
    key: 'stages',
    title: 'Stages',
    singular: 'stage',
    hint: 'Your recruitment stages, in order. New ones are added at the end; the last stage counts as the offer stage in statistics.',
  },
  {
    key: 'statuses',
    title: 'Status',
    singular: 'status',
    hint: 'The first status counts as “in progress”; every other status ends the application (red ribbons in the stage flows chart).',
  },
  {
    key: 'industries',
    title: 'Industries',
    singular: 'industry',
    hint: 'Company industries, used in the Applications filter and the statistics breakdown.',
  },
]

export default function SettingsPage() {
  const settings = useSettings()
  const { theme, setTheme, addOption, removeOption, resetDefaults } = settings
  const [drafts, setDrafts] = useState({ stages: '', statuses: '', industries: '' })

  const submit = (key) => {
    if (addOption(key, drafts[key])) {
      setDrafts((d) => ({ ...d, [key]: '' }))
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="subtitle">Customize the app to match your job search</p>
        </div>
      </div>

      <div className="card settings-card">
        <h3>Theme</h3>
        <div className="segmented">
          <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>
            ☀️ Light
          </button>
          <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>
            🌙 Dark
          </button>
        </div>
      </div>

      {LISTS.map(({ key, title, singular, hint }) => {
        const options = settings[key]
        return (
          <div className="card settings-card" key={key}>
            <h3>{title}</h3>
            <p className="settings-hint">{hint}</p>
            <div className="option-list">
              {options.map((option) => (
                <div className="option-row" key={option}>
                  <span>{option}</span>
                  <button
                    className="icon-btn"
                    title={options.length <= 1 ? 'Keep at least one option' : `Delete ${option}`}
                    disabled={options.length <= 1}
                    onClick={() => removeOption(key, option)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <form
              className="option-add"
              onSubmit={(e) => {
                e.preventDefault()
                submit(key)
              }}
            >
              <input
                value={drafts[key]}
                onChange={(e) => setDrafts((d) => ({ ...d, [key]: e.target.value }))}
                placeholder={`Add a ${singular}…`}
              />
              <button type="submit" className="btn btn-secondary">
                Add
              </button>
            </form>
          </div>
        )
      })}

      <div className="settings-footer">
        <p className="settings-note">
          Deleting an option never changes your existing applications — they keep their current value. Renaming isn't
          supported; add the new option and update the applications instead.
        </p>
        <button className="btn btn-ghost" onClick={resetDefaults}>
          Reset to defaults
        </button>
      </div>
    </div>
  )
}
