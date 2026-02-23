'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Clock, Trash2, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDurationHuman } from '@/lib/format-time'
import { useSettings } from '@/hooks/use-settings'

interface TimeEntry {
  id: string
  title: string
  duration: number
  startTime: string
  endTime: string | null
  project: {
    id: string
    name: string
    color: string
  } | null
}

interface DateEntriesProps {
  selectedDate: Date | undefined
}

export function DateEntries({ selectedDate }: DateEntriesProps) {
  const { settings } = useSettings()
  const [entries, setEntries] = useState<TimeEntry[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!selectedDate) {
      setEntries([])
      return
    }

    const fetchEntries = async () => {
      setLoading(true)
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd')
        const response = await fetch(`/api/time-entries?date=${dateStr}`)
        if (response.ok) {
          const data = await response.json()
          setEntries(data)
        }
      } catch (error) {
        console.error('Failed to fetch entries:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchEntries()
  }, [selectedDate])

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/time-entries/${id}`, { method: 'DELETE' })
      setEntries(entries.filter((e) => e.id !== id))
    } catch (error) {
      console.error('Failed to delete entry:', error)
    }
  }

  const formatTimeDisplay = (dateString: string) => {
    const date = new Date(dateString)
    if (settings?.timeFormat === '12h') {
      return format(date, 'h:mm a')
    }
    return format(date, 'HH:mm')
  }

  const totalDuration = entries.reduce((sum, entry) => sum + entry.duration, 0)

  if (!selectedDate) {
    return (
      <Card className="glass-strong rounded-3xl border-0">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <CalendarDays className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">
              Select a date to view time entries
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glass-strong rounded-3xl border-0">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-semibold text-gray-800">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </CardTitle>
        {entries.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium text-gray-600">
            <Clock className="w-4 h-4" />
            {formatDurationHuman(totalDuration)}
          </div>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 glass rounded-2xl shimmer" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <Clock className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">
              No time entries for this date
            </p>
            <p className="text-gray-300 text-sm mt-1">
              Select another date or start tracking
            </p>
          </div>
        ) : (
          <div className="space-y-2 stagger-children">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-4 rounded-2xl glass-subtle hover:bg-white/60 transition-all duration-300 group"
              >
                <div className="flex items-center gap-3">
                  {entry.project ? (
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm"
                      style={{ backgroundColor: entry.project.color }}
                    />
                  ) : (
                    <div className="w-3 h-3 rounded-full bg-gray-200 flex-shrink-0" />
                  )}
                  <div>
                    <p className="font-medium text-gray-800">{entry.title}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      {entry.project && (
                        <span className="px-2 py-0.5 rounded-full bg-gray-100/80 text-xs">
                          {entry.project.name}
                        </span>
                      )}
                      <span>
                        {formatTimeDisplay(entry.startTime)}
                        {entry.endTime && ` - ${formatTimeDisplay(entry.endTime)}`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm font-medium text-gray-600">
                    {formatDurationHuman(entry.duration)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(entry.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
