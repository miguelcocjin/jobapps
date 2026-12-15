import { useEffect, useState } from 'react'
import seedData from '../data/applications.json'

const STORAGE_KEY = 'jobapps.applications.v2'

function load() {
  let stored = null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) stored = parsed
    }
  } catch {
    stored = null
  }
  if (!stored) return [...seedData]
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
      { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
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
