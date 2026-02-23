'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

interface Settings {
  id: string
  userId: string
  timeFormat: '12h' | '24h'
  weekStartDay: string
  autoDeactivation: boolean
  pomodoroMode: boolean
  pomodoroWorkMinutes: number
  pomodoroBreakMinutes: number
}

interface SettingsContextType {
  settings: Settings | null
  loading: boolean
  updateSettings: (updates: Partial<Settings>) => Promise<void>
  refreshSettings: () => Promise<void>
}

const defaultSettings: Settings = {
  id: '',
  userId: '',
  timeFormat: '24h',
  weekStartDay: 'monday',
  autoDeactivation: false,
  pomodoroMode: false,
  pomodoroWorkMinutes: 25,
  pomodoroBreakMinutes: 5,
}

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  loading: true,
  updateSettings: async () => {},
  refreshSettings: async () => {},
})

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateSettings = async (updates: Partial<Settings>) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
      }
    } catch (error) {
      console.error('Failed to update settings:', error)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        refreshSettings: fetchSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
