import { useEffect, useState } from 'react'
import seedData from '../data/applications.json'
import { DEFAULT_STAGE, DEFAULT_STATUS } from '../lib/constants'

const STORAGE_KEY = 'jobapps.applications.v2'

const LEGACY_STATUS_MAP = {
  Applied: { stage: 'Applied', status: 'Active' },
  Screening: { stage: 'Screening', status: 'Active' },
  Interview: { stage: 'Manager Interview', status: 'Active' },
  Offer: { stage: 'Offer', status: 'Active' },
  Rejected: { stage: 'Applied', status: 'Rejected' },
  Accepted: { stage: 'Offer', status: 'Active' },
}

function migrate(a) {
  if (a.stage && a.status) return a
  const mapped = LEGACY_STATUS_MAP[a.status] ?? { stage: DEFAULT_STAGE, status: DEFAULT_STATUS }
  return { ...a, ...mapped }
}

function load() {
  let stored = null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) stored = parsed.map(migrate)
    }
  } catch {
    stored = null
  }
  if (!stored) return seedData.map(migrate)
  const known = new Set(stored.map((a) => a.id))
  const additions = seedData.filter((a) => !known.has(a.id))
  return [...additions, ...stored]
}

export function useApplications() {
  const [applications, setApplications] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  }, [applications])

  const addApplication = (data) => {
    setApplications((apps) => [
      ...apps,
      {
        stage: DEFAULT_STAGE,
        status: DEFAULT_STATUS,
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      },
    ])
  }

  const updateApplication = (id, data) => {
    setApplications((apps) => apps.map((a) => (a.id === id ? { ...a, ...data } : a)))
  }

  const removeApplication = (id) => {
    setApplications((apps) => apps.filter((a) => a.id !== id))
  }

  const addSampleData = (samples) => {
    setApplications((apps) => [
      ...apps,
      ...samples.map((data) => ({ ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() })),
    ])
  }

  return { applications, addApplication, updateApplication, removeApplication, addSampleData }
}
