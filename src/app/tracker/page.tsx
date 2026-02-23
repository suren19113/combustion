'use client'

import { useState, useEffect } from 'react'
import { TreePine, Leaf, Target, TrendingUp } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { TimerCard } from '@/components/tracker/timer-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ProjectStats {
  projectId: string | null
  projectName: string
  projectColor: string
  deepFocusCount: number
}

export default function TrackerPage() {
  const [projectStats, setProjectStats] = useState<ProjectStats[]>([])
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/pomodoro')
      if (res.ok) {
        const data = await res.json()
        setProjectStats(data.projectStats || [])
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handleComplete = () => {
    fetchStats()
  }

  const totalDeepFocus = projectStats.reduce((sum, p) => sum + p.deepFocusCount, 0)

  return (
    <div className="relative">
      {/* Floating leaves background */}
      <div className="leaves-container">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="leaf">
            <Leaf className="w-full h-full text-[#8CAF78]" />
          </div>
        ))}
      </div>

      <Header
        title="Focus Timer"
        description="Cultivate deep work with mindful focus"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        {/* Main Timer Section */}
        <div className="lg:col-span-2">
          <TimerCard onComplete={handleComplete} />
        </div>

        {/* Sidebar - Deep Focus Stats */}
        <div className="space-y-6">
          {/* Total Deep Focus */}
          <Card className="glass-strong rounded-3xl border-0 overflow-hidden">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8CAF78] to-[#5C7F4A] flex items-center justify-center shadow-lg" style={{ boxShadow: '0 8px 24px rgba(140, 175, 120, 0.3)' }}>
                  <TreePine className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-4xl font-semibold text-[#5C7F4A] mb-2">{totalDeepFocus}</h3>
                <p className="text-gray-500 font-medium">Total Deep Focus</p>
                <p className="text-xs text-gray-400 mt-1">All time sessions</p>
              </div>
            </CardContent>
          </Card>

          {/* How it works */}
          <Card className="glass-strong rounded-3xl border-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Target className="w-5 h-5 text-[#8CAF78]" />
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#8CAF78]/15 flex items-center justify-center flex-shrink-0">
                  <span className="text-[#5C7F4A] font-semibold text-sm">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-700">25 min focus</p>
                  <p className="text-xs text-gray-500">Deep work on your task</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center flex-shrink-0">
                  <span className="text-amber-700 font-semibold text-sm">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-700">5 min rest</p>
                  <p className="text-xs text-gray-500">Breathe and recharge</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A] flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-700">6 sessions = 1 Deep Focus</p>
                  <p className="text-xs text-gray-500">~3 hours of mindful work</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project breakdown */}
          <Card className="glass-strong rounded-3xl border-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#6B8E5A]" />
                Deep Focus by Project
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 glass rounded-xl shimmer" />
                  ))}
                </div>
              ) : projectStats.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-gray-400 text-sm">No deep focus sessions yet</p>
                  <p className="text-gray-300 text-xs mt-1">Complete 6 sessions to grow your first tree</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {projectStats.map((project) => (
                    <div
                      key={project.projectId || 'none'}
                      className="flex items-center justify-between p-3 rounded-xl glass-subtle hover:bg-white/60 transition-all duration-300"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: project.projectColor }}
                        />
                        <span className="font-medium text-gray-700">{project.projectName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TreePine className="w-4 h-4 text-[#8CAF78]" />
                        <span className="font-semibold text-gray-800">{project.deepFocusCount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
