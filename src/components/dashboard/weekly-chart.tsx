'use client'

import { useState, useEffect, useMemo } from 'react'
import { ChevronLeft, ChevronRight, BarChart3 } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  format,
  eachDayOfInterval,
  isSameDay,
} from 'date-fns'

interface DayData {
  name: string
  hours: number
  date: Date
}

export function WeeklyChart() {
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )
  const [data, setData] = useState<DayData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // Calculate weekEnd inside the effect to avoid dependency issues
        const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 })

        const response = await fetch(
          `/api/time-entries?startDate=${currentWeekStart.toISOString()}&endDate=${weekEnd.toISOString()}`
        )

        if (response.ok) {
          const entries = await response.json()

          // Create array for each day of the week
          const days = eachDayOfInterval({
            start: currentWeekStart,
            end: weekEnd,
          })

          const chartData = days.map((day) => {
            const dayTotal = entries
              .filter((entry: { startTime: string }) =>
                isSameDay(new Date(entry.startTime), day)
              )
              .reduce((sum: number, entry: { duration: number }) => sum + entry.duration, 0)

            return {
              name: format(day, 'EEE'),
              hours: Math.round((dayTotal / 3600) * 10) / 10,
              date: day,
            }
          })

          setData(chartData)
        }
      } catch (error) {
        console.error('Failed to fetch weekly data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [currentWeekStart])

  const goToPreviousWeek = () => {
    setCurrentWeekStart((prev) => subWeeks(prev, 1))
  }

  const goToNextWeek = () => {
    setCurrentWeekStart((prev) => addWeeks(prev, 1))
  }

  const isCurrentWeek = isSameDay(
    currentWeekStart,
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )

  // Memoize weekEnd for the label to avoid recalculating on every render
  const weekEnd = useMemo(() => endOfWeek(currentWeekStart, { weekStartsOn: 1 }), [currentWeekStart])
  const weekLabel = `${format(currentWeekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`

  return (
    <Card className="glass-strong rounded-3xl border-0">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-semibold text-gray-800">Weekly Activity</CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousWeek}
            className="glass-button rounded-xl border-0 h-9 w-9 p-0"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </Button>
          <span className="text-sm font-medium min-w-[150px] text-center text-gray-600">
            {weekLabel}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextWeek}
            disabled={isCurrentWeek}
            className="glass-button rounded-xl border-0 h-9 w-9 p-0 disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[250px] flex items-center justify-center">
            <div className="flex gap-4 items-end">
              {[40, 60, 80, 50, 70, 30, 45].map((h, i) => (
                <div
                  key={i}
                  className="w-10 glass rounded-t-xl shimmer"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        ) : data.every(d => d.hours === 0) ? (
          <div className="h-[250px] flex flex-col items-center justify-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <BarChart3 className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">No activity this week</p>
            <p className="text-gray-300 text-sm mt-1">Start tracking to see your weekly progress</p>
          </div>
        ) : (
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis unit="h" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`${value} hours`, 'Time']}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]?.payload?.date) {
                      return format(payload[0].payload.date, 'EEEE, MMM d')
                    }
                    return label
                  }}
                  contentStyle={{
                    borderRadius: '16px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar
                  dataKey="hours"
                  fill="url(#colorGradient)"
                  radius={[8, 8, 0, 0]}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
