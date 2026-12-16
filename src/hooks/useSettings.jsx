import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STAGES, STATUSES, INDUSTRIES } from '../lib/constants'

const STORAGE_KEY = 'jobapps.settings.v1'

const DEFAULTS = {
  stages: STAGES,
  statuses: STATUSES,
  industries: INDUSTRIES,
  theme: 'light',
}

const SettingsContext = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        return {
          stages: Array.isArray(parsed.stages) && parsed.stages.length > 0 ? parsed.stages : DEFAULTS.stages,
          statuses: Array.isArray(parsed.statuses) && parsed.statuses.length > 0 ? parsed.statuses : DEFAULTS.statuses,
          industries:
            Array.isArray(parsed.industries) && parsed.industries.length > 0 ? parsed.industries : DEFAULTS.industries,
          theme: parsed.theme === 'dark' ? 'dark' : 'light',
        }
      }
    }
  } catch {
    return DEFAULTS
  }
  return DEFAULTS
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
  }, [settings.theme])

  const addOption = useCallback(
    (list, value) => {
      const v = value.trim()
      if (!v) return false
      if (settings[list].some((o) => o.toLowerCase() === v.toLowerCase())) return false
      setSettings((s) => ({ ...s, [list]: [...s[list], v] }))
      return true
    },
    [settings],
  )

  const removeOption = useCallback((list, value) => {
    setSettings((s) => {
      if (s[list].length <= 1) return s
      return { ...s, [list]: s[list].filter((o) => o !== value) }
    })
  }, [])

  const setTheme = useCallback((theme) => {
    setSettings((s) => ({ ...s, theme: theme === 'dark' ? 'dark' : 'light' }))
  }, [])

  const resetDefaults = useCallback(() => {
    setSettings(DEFAULTS)
  }, [])

  const value = useMemo(
    () => ({ ...settings, addOption, removeOption, setTheme, resetDefaults }),
    [settings, addOption, removeOption, setTheme, resetDefaults],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider')
  return ctx
}
