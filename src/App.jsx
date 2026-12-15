import { useState } from 'react'
import { useApplications } from './hooks/useApplications'
import ApplicationsPage from './pages/ApplicationsPage'
import StatsPage from './pages/StatsPage'

export default function App() {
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
          </nav>
        </div>
      </header>
      <main className="container">
        {page === 'applications' ? (
          <ApplicationsPage
            applications={applications}
            onAdd={addApplication}
            onUpdate={updateApplication}
            onRemove={removeApplication}
            onAddSample={addSampleData}
          />
        ) : (
          <StatsPage applications={applications} />
        )}
      </main>
    </div>
  )
}
