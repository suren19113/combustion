'use client'

import { useState, useEffect } from 'react'
import { PieChart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDurationHuman } from '@/lib/format-time'

interface TimeEntry {
  id: string
  duration: number
  project: {
    id: string
    name: string
    color: string
  } | null
}

interface ProjectSummary {
  id: string | null
  name: string
  color: string
  duration: number
  percentage: number
}

interface TodayActivityProps {
  refreshTrigger?: number
}

export function TodayActivity({ refreshTrigger }: TodayActivityProps) {
  const [summary, setSummary] = useState<ProjectSummary[]>([])
  const [totalDuration, setTotalDuration] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Date().toISOString().split('T')[0]
        const response = await fetch(`/api/time-entries?date=${today}`)
        if (response.ok) {
          const entries: TimeEntry[] = await response.json()

          // Calculate totals by project
          const projectMap = new Map<string, ProjectSummary>()
          let total = 0

          entries.forEach((entry) => {
            const projectId = entry.project?.id || 'no-project'
            const existing = projectMap.get(projectId)

            if (existing) {
              existing.duration += entry.duration
            } else {
              projectMap.set(projectId, {
                id: entry.project?.id || null,
                name: entry.project?.name || 'No Project',
                color: entry.project?.color || '#9ca3af',
                duration: entry.duration,
                percentage: 0,
              })
            }
            total += entry.duration
          })

          // Calculate percentages
          const summaryData = Array.from(projectMap.values()).map((item) => ({
            ...item,
            percentage: total > 0 ? Math.round((item.duration / total) * 100) : 0,
          }))

          // Sort by duration descending
          summaryData.sort((a, b) => b.duration - a.duration)

          setSummary(summaryData)
          setTotalDuration(total)
        }
      } catch (error) {
        console.error('Failed to fetch activity data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [refreshTrigger])

  if (loading) {
    return (
      <Card className="glass-strong rounded-3xl border-0">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="h-6 glass rounded-full shimmer" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 glass rounded-2xl shimmer" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glass-strong rounded-3xl border-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold text-gray-800">
          Today&apos;s Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {summary.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <PieChart className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">
              No activity today yet
            </p>
            <p className="text-gray-300 text-sm mt-1">
              Your project breakdown will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Activity Bar */}
            <div className="h-5 rounded-full overflow-hidden flex glass">
              {summary.map((project) => (
                <div
                  key={project.id || 'no-project'}
                  className="h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full"
                  style={{
                    backgroundColor: project.color,
                    width: `${project.percentage}%`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3)`,
                  }}
                  title={`${project.name}: ${formatDurationHuman(project.duration)}`}
                />
              ))}
            </div>

            {/* Project List */}
            <div className="space-y-2 stagger-children">
              {summary.map((project) => (
                <div
                  key={project.id || 'no-project'}
                  className="flex items-center justify-between p-3 rounded-2xl glass-subtle hover:bg-white/60 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full shadow-sm flex-shrink-0"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-sm font-medium text-gray-700">{project.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-400 font-medium">
                      {project.percentage}%
                    </span>
                    <span className="text-sm font-mono font-medium text-gray-600">
                      {formatDurationHuman(project.duration)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="pt-3 border-t border-white/30">
              <div className="flex items-center justify-between px-3">
                <span className="font-semibold text-gray-700">Total</span>
                <span className="font-mono font-semibold gradient-text">
                  {formatDurationHuman(totalDuration)}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
