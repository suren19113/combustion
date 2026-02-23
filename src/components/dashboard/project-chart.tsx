'use client'

import { useState, useEffect } from 'react'
import { FolderKanban } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { startOfWeek, endOfWeek } from 'date-fns'

interface ProjectData {
  name: string
  hours: number
  color: string
}

export function ProjectChart() {
  const [data, setData] = useState<ProjectData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const now = new Date()
        const weekStart = startOfWeek(now, { weekStartsOn: 1 })
        const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

        const response = await fetch(
          `/api/time-entries?startDate=${weekStart.toISOString()}&endDate=${weekEnd.toISOString()}`
        )

        if (response.ok) {
          const entries = await response.json()

          // Group by project
          const projectMap = new Map<string, { name: string; color: string; seconds: number }>()

          entries.forEach((entry: { project: { id: string; name: string; color: string } | null; duration: number }) => {
            const projectId = entry.project?.id || 'no-project'
            const existing = projectMap.get(projectId)

            if (existing) {
              existing.seconds += entry.duration
            } else {
              projectMap.set(projectId, {
                name: entry.project?.name || 'No Project',
                color: entry.project?.color || '#9ca3af',
                seconds: entry.duration,
              })
            }
          })

          // Convert to chart data (hours)
          const chartData = Array.from(projectMap.values())
            .map((item) => ({
              name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
              hours: Math.round((item.seconds / 3600) * 10) / 10,
              color: item.color,
            }))
            .sort((a, b) => b.hours - a.hours)
            .slice(0, 8) // Top 8 projects

          setData(chartData)
        }
      } catch (error) {
        console.error('Failed to fetch project data:', error)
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
          <CardTitle className="text-xl font-semibold text-gray-800">Project Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="space-y-4 w-full">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-8 glass rounded-2xl shimmer" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glass-strong rounded-3xl border-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold text-gray-800">Project Breakdown (This Week)</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-[300px] flex flex-col items-center justify-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <FolderKanban className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">No project data available</p>
            <p className="text-gray-300 text-sm mt-1">Track time to see your projects here</p>
          </div>
        ) : (
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis type="number" unit="h" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`${value} hours`, 'Time']}
                  contentStyle={{
                    borderRadius: '16px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="hours" radius={[0, 8, 8, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
