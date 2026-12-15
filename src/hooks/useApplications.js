import { useEffect, useState } from 'react'

const STORAGE_KEY = 'jobapps.applications.v1'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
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
