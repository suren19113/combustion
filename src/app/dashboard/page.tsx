'use client'

import { Header } from '@/components/layout/header'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { ProjectChart } from '@/components/dashboard/project-chart'
import { WeeklyChart } from '@/components/dashboard/weekly-chart'
import { RecentActivity } from '@/components/dashboard/recent-activity'

export default function DashboardPage() {
  return (
    <div>
      <Header
        title="Dashboard"
        description="Overview of your time tracking activity"
      />

      <div className="space-y-6">
        {/* Stats Cards */}
        <StatsCards />

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WeeklyChart />
          <ProjectChart />
        </div>

        {/* Recent Activity */}
        <RecentActivity />
      </div>
    </div>
  )
}
