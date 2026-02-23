'use client'

import { useState, useEffect } from 'react'
import { Clock, TrendingUp, Leaf, TreePine } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatDurationHuman } from '@/lib/format-time'
import { startOfWeek, endOfWeek } from 'date-fns'

interface StatsData {
  totalThisWeek: number
  dailyAverage: number
  todayPomodoros: number
  todayDeepFocus: number
}

export function StatsCards() {
  const [stats, setStats] = useState<StatsData>({
    totalThisWeek: 0,
    dailyAverage: 0,
    todayPomodoros: 0,
    todayDeepFocus: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Get this week's data
        const now = new Date()
        const weekStart = startOfWeek(now, { weekStartsOn: 1 })
        const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

        const [weekResponse, pomodoroResponse] = await Promise.all([
          fetch(`/api/time-entries?startDate=${weekStart.toISOString()}&endDate=${weekEnd.toISOString()}`),
          fetch('/api/pomodoro'),
        ])

        if (weekResponse.ok && pomodoroResponse.ok) {
          const weekEntries = await weekResponse.json()
          const pomodoroData = await pomodoroResponse.json()

          // Calculate total time this week
          const totalThisWeek = weekEntries.reduce(
            (sum: number, entry: { duration: number }) => sum + entry.duration,
            0
          )

          // Calculate daily average (based on 7 days)
          const dailyAverage = Math.round(totalThisWeek / 7)

          setStats({
            totalThisWeek,
            dailyAverage,
            todayPomodoros: pomodoroData.todayPomodoros || 0,
            todayDeepFocus: pomodoroData.todayDeepFocus || 0,
          })
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const cards = [
    {
      title: 'This Week',
      value: formatDurationHuman(stats.totalThisWeek),
      icon: Clock,
      gradient: 'from-blue-500 to-cyan-400',
      iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-400',
    },
    {
      title: 'Daily Average',
      value: formatDurationHuman(stats.dailyAverage),
      icon: TrendingUp,
      gradient: 'from-green-500 to-emerald-400',
      iconBg: 'bg-gradient-to-br from-green-500 to-emerald-400',
    },
    {
      title: 'Today\'s Sessions',
      value: stats.todayPomodoros.toString(),
      icon: Leaf,
      gradient: 'from-[#8CAF78] to-[#6B8E5A]',
      iconBg: 'bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A]',
    },
    {
      title: 'Deep Focus Today',
      value: stats.todayDeepFocus.toString(),
      icon: TreePine,
      gradient: 'from-[#5C7F4A] to-[#4A6B3C]',
      iconBg: 'bg-gradient-to-br from-[#5C7F4A] to-[#4A6B3C]',
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="glass-strong rounded-3xl border-0">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="h-4 glass rounded-full w-1/2 shimmer" />
                <div className="h-8 glass rounded-2xl w-3/4 shimmer" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
      {cards.map((card) => (
        <Card key={card.title} className="glass-strong rounded-3xl border-0 liquid-hover">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                <p className="text-2xl font-bold mt-2 text-gray-800">{card.value}</p>
              </div>
              <div className={`p-3 rounded-2xl ${card.iconBg} shadow-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
