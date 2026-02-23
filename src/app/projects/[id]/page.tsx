'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Trash2, Clock } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDurationHuman } from '@/lib/format-time'
import { useSettings } from '@/hooks/use-settings'

interface TimeEntry {
  id: string
  title: string
  duration: number
  startTime: string
  endTime: string | null
}

interface ProjectDetail {
  id: string
  name: string
  clientName: string | null
  color: string
  createdAt: string
  timeEntries: TimeEntry[]
  _count: {
    timeEntries: number
  }
}

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { settings } = useSettings()
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await fetch(`/api/projects/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setProject(data)
        } else {
          router.push('/projects')
        }
      } catch (error) {
        console.error('Failed to fetch project:', error)
        router.push('/projects')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchProject()
    }
  }, [params.id, router])

  const handleDeleteEntry = async (entryId: string) => {
    try {
      await fetch(`/api/time-entries/${entryId}`, { method: 'DELETE' })
      setProject((prev) =>
        prev
          ? {
              ...prev,
              timeEntries: prev.timeEntries.filter((e) => e.id !== entryId),
              _count: { timeEntries: prev._count.timeEntries - 1 },
            }
          : null
      )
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

  if (loading) {
    return (
      <div>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    )
  }

  if (!project) {
    return null
  }

  const totalDuration = project.timeEntries.reduce(
    (sum, entry) => sum + entry.duration,
    0
  )

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/projects"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Projects
        </Link>
        <div className="flex items-center gap-4">
          <div
            className="w-6 h-6 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <div>
            <Header title={project.name} />
            {project.clientName && (
              <p className="text-gray-500 -mt-4">{project.clientName}</p>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Entries</p>
            <p className="text-2xl font-bold">{project._count.timeEntries}</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Time</p>
            <p className="text-2xl font-bold">
              {formatDurationHuman(totalDuration)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Created</p>
            <p className="text-2xl font-bold">
              {format(new Date(project.createdAt), 'MMM d, yyyy')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Time Entries */}
      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Time Entries</CardTitle>
          <Badge variant="secondary">
            <Clock className="w-4 h-4 mr-1" />
            {formatDurationHuman(totalDuration)}
          </Badge>
        </CardHeader>
        <CardContent>
          {project.timeEntries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No time entries for this project yet
            </p>
          ) : (
            <div className="space-y-3">
              {project.timeEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{entry.title}</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(entry.startTime), 'MMM d, yyyy')} •{' '}
                      {formatTimeDisplay(entry.startTime)}
                      {entry.endTime && ` - ${formatTimeDisplay(entry.endTime)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-medium">
                      {formatDurationHuman(entry.duration)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-gray-400 hover:text-red-500"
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
    </div>
  )
}
