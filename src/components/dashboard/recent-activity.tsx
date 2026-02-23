'use client'

import { useState, useEffect } from 'react'
import { format, formatDistanceToNow } from 'date-fns'
import { Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDurationHuman } from '@/lib/format-time'

interface TimeEntry {
  id: string
  title: string
  duration: number
  startTime: string
  project: {
    id: string
    name: string
    color: string
  } | null
}

export function RecentActivity() {
  const [entries, setEntries] = useState<TimeEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/time-entries?limit=10')
        if (response.ok) {
          const data = await response.json()
          setEntries(data)
        }
      } catch (error) {
        console.error('Failed to fetch recent activity:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <Card className="glass-strong rounded-3xl border-0">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-gray-800">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 glass rounded-2xl shimmer">
                <div className="w-3 h-3 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200/50 rounded w-3/4" />
                  <div className="h-3 bg-gray-200/50 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glass-strong rounded-3xl border-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold text-gray-800">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <Activity className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">No recent activity</p>
            <p className="text-gray-300 text-sm mt-1">Your tracked time will appear here</p>
          </div>
        ) : (
          <div className="space-y-2 stagger-children">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 p-3 rounded-2xl glass-subtle hover:bg-white/60 transition-all duration-300"
              >
                <div
                  className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0 shadow-sm"
                  style={{
                    backgroundColor: entry.project?.color || '#9ca3af',
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">
                    {entry.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    {entry.project && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-100/80 text-xs text-gray-600">
                        {entry.project.name}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(entry.startTime), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-mono text-sm font-medium text-gray-700">
                    {formatDurationHuman(entry.duration)}
                  </p>
                  <p className="text-xs text-gray-400">
                    {format(new Date(entry.startTime), 'MMM d')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
