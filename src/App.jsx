import { useState } from 'react'
import { useApplications } from './hooks/useApplications'
import { SettingsProvider } from './hooks/useSettings'
import ApplicationsPage from './pages/ApplicationsPage'
import StatsPage from './pages/StatsPage'
import SettingsPage from './pages/SettingsPage'

function Shell() {
  const [page, setPage] = useState('applications')
  const { applications, addApplication, updateApplication, removeApplication, addSampleData } = useApplications()

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">◈</span>
            <span>JobApps</span>
          </div>
          <nav className="nav">
            <button
              className={`nav-btn ${page === 'applications' ? 'nav-active' : ''}`}
              onClick={() => setPage('applications')}
            >
              Applications
            </button>
            <button className={`nav-btn ${page === 'stats' ? 'nav-active' : ''}`} onClick={() => setPage('stats')}>
              Statistics
            </button>
            <button className={`nav-btn ${page === 'settings' ? 'nav-active' : ''}`} onClick={() => setPage('settings')}>
              Settings
            </button>
          </nav>
        </div>
      </header>
      <main className="container">
        {page === 'applications' && (
          <ApplicationsPage
            applications={applications}
            onAdd={addApplication}
            onUpdate={updateApplication}
            onRemove={removeApplication}
            onAddSample={addSampleData}
          />
        )}
        {page === 'stats' && <StatsPage applications={applications} />}
        {page === 'settings' && <SettingsPage />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <SettingsProvider>
      <Shell />
    </SettingsProvider>
  )
}
