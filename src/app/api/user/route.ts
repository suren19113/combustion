import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const DEFAULT_USER_ID = 'default-user'

// GET /api/user - Get user profile
export async function GET() {
  try {
    await ensureDefaultUser()

    const user = await prisma.user.findUnique({
      where: { id: DEFAULT_USER_ID },
      select: {
        id: true,
        name: true,
        username: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

// PUT /api/user - Update user profile
export async function PUT(request: Request) {
  try {
    await ensureDefaultUser()

    const body = await request.json()
    const { name, username, password } = body

    // Check if username is being changed and if it already exists
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          id: { not: DEFAULT_USER_ID },
        },
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Username already exists' },
          { status: 400 }
        )
      }
    }

    const user = await prisma.user.update({
      where: { id: DEFAULT_USER_ID },
      data: {
        ...(name !== undefined && { name }),
        ...(username && { username }),
        ...(password && { password }),
      },
      select: {
        id: true,
        name: true,
        username: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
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
