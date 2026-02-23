import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const DEFAULT_USER_ID = 'default-user'

// GET - Get current deep focus session and pomodoro stats
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    const date = searchParams.get('date')

    // Get or create current incomplete deep focus session
    const currentSession = await prisma.deepFocusSession.findFirst({
      where: {
        userId: DEFAULT_USER_ID,
        isComplete: false,
        ...(projectId && { projectId }),
      },
      include: {
        pomodoros: {
          include: {
            task: true,
          },
        },
        project: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Get today's stats
    const today = date ? new Date(date) : new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayPomodoros = await prisma.pomodoroSession.count({
      where: {
        userId: DEFAULT_USER_ID,
        completedAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    })

    const todayDeepFocus = await prisma.deepFocusSession.count({
      where: {
        userId: DEFAULT_USER_ID,
        isComplete: true,
        completedAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    })

    // Get stats by project
    const projectStats = await prisma.deepFocusSession.groupBy({
      by: ['projectId'],
      where: {
        userId: DEFAULT_USER_ID,
        isComplete: true,
      },
      _count: true,
    })

    const projectStatsWithNames = await Promise.all(
      projectStats.map(async (stat) => {
        if (stat.projectId) {
          const project = await prisma.project.findUnique({
            where: { id: stat.projectId },
          })
          return {
            projectId: stat.projectId,
            projectName: project?.name || 'Unknown',
            projectColor: project?.color || '#8CAF78',
            deepFocusCount: stat._count,
          }
        }
        return {
          projectId: null,
          projectName: 'No Project',
          projectColor: '#6b7280',
          deepFocusCount: stat._count,
        }
      })
    )

    // Get active tasks (for the timer dropdown)
    const activeTasks = await prisma.task.findMany({
      where: {
        userId: DEFAULT_USER_ID,
        status: { in: ['todo', 'in_progress'] },
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
      },
      orderBy: [
        { status: 'desc' }, // in_progress first
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    return NextResponse.json({
      currentSession,
      todayPomodoros,
      todayDeepFocus,
      projectStats: projectStatsWithNames,
      activeTasks,
    })
  } catch (error) {
    console.error('Failed to get pomodoro stats:', error)
    return NextResponse.json(
      { error: 'Failed to get pomodoro stats' },
      { status: 500 }
    )
  }
}

// POST - Complete a pomodoro or start a new deep focus session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, projectId, taskId, duration } = body

    if (action === 'start-deep-focus') {
      // Create a new deep focus session
      const session = await prisma.deepFocusSession.create({
        data: {
          userId: DEFAULT_USER_ID,
          projectId: projectId || null,
          totalDuration: 0,
          pomodoroCount: 0,
          isComplete: false,
        },
        include: {
          project: true,
        },
      })
      return NextResponse.json(session)
    }

    if (action === 'complete-pomodoro') {
      // Find or create deep focus session
      let deepFocusSession = await prisma.deepFocusSession.findFirst({
        where: {
          userId: DEFAULT_USER_ID,
          isComplete: false,
          projectId: projectId || null,
        },
        orderBy: {
          createdAt: 'desc',
        },
      })

      if (!deepFocusSession) {
        deepFocusSession = await prisma.deepFocusSession.create({
          data: {
            userId: DEFAULT_USER_ID,
            projectId: projectId || null,
            totalDuration: 0,
            pomodoroCount: 0,
            isComplete: false,
          },
        })
      }

      // Create pomodoro session with task reference
      const pomodoro = await prisma.pomodoroSession.create({
        data: {
          userId: DEFAULT_USER_ID,
          projectId: projectId || null,
          taskId: taskId || null,
          duration: duration || 1500, // 25 minutes default
          deepFocusId: deepFocusSession.id,
        },
        include: {
          task: true,
        },
      })

      // Update task's completed pomodoros count
      if (taskId) {
        await prisma.task.update({
          where: { id: taskId },
          data: {
            completedPomodoros: { increment: 1 },
            status: 'in_progress', // Auto-set to in_progress when working on it
          },
        })
      }

      // Update deep focus session
      const newPomodoroCount = deepFocusSession.pomodoroCount + 1
      const isComplete = newPomodoroCount >= 6

      const updatedSession = await prisma.deepFocusSession.update({
        where: { id: deepFocusSession.id },
        data: {
          pomodoroCount: newPomodoroCount,
          totalDuration: deepFocusSession.totalDuration + (duration || 1500),
          isComplete,
          completedAt: isComplete ? new Date() : null,
        },
        include: {
          pomodoros: {
            include: {
              task: true,
            },
          },
          project: true,
        },
      })

      return NextResponse.json({
        pomodoro,
        deepFocusSession: updatedSession,
        isDeepFocusComplete: isComplete,
      })
    }

    if (action === 'reset-session') {
      // Reset/abandon current incomplete deep focus session
      // Keep individual pomodoro sessions (they're valuable completed work)
      // but unlink them from the incomplete deep focus session
      const incompleteSessions = await prisma.deepFocusSession.findMany({
        where: {
          userId: DEFAULT_USER_ID,
          isComplete: false,
        },
        select: { id: true },
      })

      if (incompleteSessions.length > 0) {
        const sessionIds = incompleteSessions.map(s => s.id)

        // Unlink pomodoros from the incomplete session (keep them as standalone completed work)
        await prisma.pomodoroSession.updateMany({
          where: {
            deepFocusId: { in: sessionIds },
          },
          data: {
            deepFocusId: null,
          },
        })

        // Delete the incomplete deep focus sessions (not the pomodoros)
        await prisma.deepFocusSession.deleteMany({
          where: {
            id: { in: sessionIds },
          },
        })
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Failed to process pomodoro action:', error)
    return NextResponse.json(
      { error: 'Failed to process pomodoro action' },
      { status: 500 }
    )
  }
}
