import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const DEFAULT_USER_ID = 'default-user'

// GET /api/projects - List all projects
export async function GET() {
  try {
    // Ensure default user exists
    await ensureDefaultUser()

    const projects = await prisma.project.findMany({
      where: { userId: DEFAULT_USER_ID },
      include: {
        _count: {
          select: {
            timeEntries: true,
            pomodoroSessions: true,
            tasks: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Get deep focus counts per project (only completed ones)
    const deepFocusCounts = await prisma.deepFocusSession.groupBy({
      by: ['projectId'],
      where: {
        userId: DEFAULT_USER_ID,
        isComplete: true,
      },
      _count: true,
    })

    const deepFocusMap = new Map(
      deepFocusCounts.map(d => [d.projectId, d._count])
    )

    // Attach deep focus count to each project
    const projectsWithStats = projects.map(project => ({
      ...project,
      _count: {
        ...project._count,
        deepFocusSessions: deepFocusMap.get(project.id) || 0,
      },
    }))

    return NextResponse.json(projectsWithStats)
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

// POST /api/projects - Create a project
export async function POST(request: Request) {
  try {
    await ensureDefaultUser()

    const body = await request.json()
    const { name, clientName, color } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Project name is required' },
        { status: 400 }
      )
    }

    const project = await prisma.project.create({
      data: {
        name,
        clientName: clientName || null,
        color: color || '#6366f1',
        userId: DEFAULT_USER_ID,
      },
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}

async function ensureDefaultUser() {
  const user = await prisma.user.findUnique({
    where: { id: DEFAULT_USER_ID },
  })

  if (!user) {
    await prisma.user.create({
      data: {
        id: DEFAULT_USER_ID,
        username: 'default',
        password: 'password',
        name: 'Default User',
        settings: {
          create: {
            timeFormat: '24h',
            weekStartDay: 'monday',
            autoDeactivation: false,
            pomodoroMode: false,
            pomodoroWorkMinutes: 25,
            pomodoroBreakMinutes: 5,
          },
        },
      },
    })
  }
}
