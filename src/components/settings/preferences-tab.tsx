'use client'

import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, Timer, Target } from 'lucide-react'

interface Settings {
  timeFormat: '12h' | '24h'
  weekStartDay: string
  autoDeactivation: boolean
  pomodoroMode: boolean
  pomodoroWorkMinutes: number
  pomodoroBreakMinutes: number
}

interface PreferencesTabProps {
  settings: Settings | null
  onUpdate: (updates: Partial<Settings>) => Promise<void>
}

export function PreferencesTab({ settings, onUpdate }: PreferencesTabProps) {
  if (!settings) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="glass-strong rounded-3xl border-0">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="h-6 glass rounded-full w-1/3 shimmer" />
                <div className="h-4 glass rounded-full w-2/3 shimmer" />
                <div className="h-12 glass rounded-2xl shimmer" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6 stagger-children">
      {/* Time Format */}
      <Card className="glass-strong rounded-3xl border-0">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-800">Time Display</CardTitle>
              <CardDescription className="text-gray-500">
                Choose how time is displayed throughout the app
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="flex items-center justify-between p-4 rounded-2xl glass-subtle">
            <Label htmlFor="timeFormat" className="text-gray-700 font-medium">Time Format</Label>
            <Select
              value={settings.timeFormat}
              onValueChange={(value: '12h' | '24h') =>
                onUpdate({ timeFormat: value })
              }
            >
              <SelectTrigger className="w-[180px] input-glass rounded-xl border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass-strong rounded-2xl border-0">
                <SelectItem value="24h" className="rounded-xl">24-hour (14:30)</SelectItem>
                <SelectItem value="12h" className="rounded-xl">12-hour (2:30 PM)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl glass-subtle">
            <Label htmlFor="weekStartDay" className="text-gray-700 font-medium">Week Starts On</Label>
            <Select
              value={settings.weekStartDay}
              onValueChange={(value) => onUpdate({ weekStartDay: value })}
            >
              <SelectTrigger className="w-[180px] input-glass rounded-xl border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass-strong rounded-2xl border-0">
                <SelectItem value="monday" className="rounded-xl">Monday</SelectItem>
                <SelectItem value="sunday" className="rounded-xl">Sunday</SelectItem>
                <SelectItem value="saturday" className="rounded-xl">Saturday</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Timer Settings */}
      <Card className="glass-strong rounded-3xl border-0">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400">
              <Timer className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-800">Timer Settings</CardTitle>
              <CardDescription className="text-gray-500">
                Configure timer behavior and auto-deactivation
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between p-4 rounded-2xl glass-subtle">
            <div>
              <Label htmlFor="autoDeactivation" className="text-gray-700 font-medium">Auto-Deactivation</Label>
              <p className="text-sm text-gray-400">
                Automatically stop timer after 8 hours
              </p>
            </div>
            <Switch
              id="autoDeactivation"
              checked={settings.autoDeactivation}
              onCheckedChange={(checked) =>
                onUpdate({ autoDeactivation: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Pomodoro Settings */}
      <Card className="glass-strong rounded-3xl border-0">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-pink-400">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-800">Pomodoro Mode</CardTitle>
              <CardDescription className="text-gray-500">
                Enable the Pomodoro Technique for focused work sessions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="flex items-center justify-between p-4 rounded-2xl glass-subtle">
            <div>
              <Label htmlFor="pomodoroMode" className="text-gray-700 font-medium">Enable Pomodoro Mode</Label>
              <p className="text-sm text-gray-400">
                Work in timed intervals with breaks
              </p>
            </div>
            <Switch
              id="pomodoroMode"
              checked={settings.pomodoroMode}
              onCheckedChange={(checked) => onUpdate({ pomodoroMode: checked })}
            />
          </div>

          {settings.pomodoroMode && (
            <>
              <div className="flex items-center justify-between p-4 rounded-2xl glass-subtle">
                <Label htmlFor="workMinutes" className="text-gray-700 font-medium">Work Duration (minutes)</Label>
                <Input
                  id="workMinutes"
                  type="number"
                  min={1}
                  max={120}
                  value={settings.pomodoroWorkMinutes}
                  onChange={(e) =>
                    onUpdate({ pomodoroWorkMinutes: parseInt(e.target.value) || 25 })
                  }
                  className="w-24 input-glass rounded-xl border-0 text-center"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl glass-subtle">
                <Label htmlFor="breakMinutes" className="text-gray-700 font-medium">Break Duration (minutes)</Label>
                <Input
                  id="breakMinutes"
                  type="number"
                  min={1}
                  max={60}
                  value={settings.pomodoroBreakMinutes}
                  onChange={(e) =>
                    onUpdate({ pomodoroBreakMinutes: parseInt(e.target.value) || 5 })
                  }
                  className="w-24 input-glass rounded-xl border-0 text-center"
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
