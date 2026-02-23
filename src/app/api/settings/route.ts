import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const DEFAULT_USER_ID = 'default-user'

// GET /api/settings - Get user settings
export async function GET() {
  try {
    // Ensure default user exists
    await ensureDefaultUser()

    const settings = await prisma.settings.findUnique({
      where: { userId: DEFAULT_USER_ID },
    })

    if (!settings) {
      // Create default settings if they don't exist
      const newSettings = await prisma.settings.create({
        data: {
          userId: DEFAULT_USER_ID,
          timeFormat: '24h',
          weekStartDay: 'monday',
          autoDeactivation: false,
          pomodoroMode: false,
          pomodoroWorkMinutes: 25,
          pomodoroBreakMinutes: 5,
        },
      })
      return NextResponse.json(newSettings)
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// PUT /api/settings - Update user settings
export async function PUT(request: Request) {
  try {
    await ensureDefaultUser()

    const body = await request.json()
    const {
      timeFormat,
      weekStartDay,
      autoDeactivation,
      pomodoroMode,
      pomodoroWorkMinutes,
      pomodoroBreakMinutes,
    } = body

    const settings = await prisma.settings.upsert({
      where: { userId: DEFAULT_USER_ID },
      update: {
        ...(timeFormat !== undefined && { timeFormat }),
        ...(weekStartDay !== undefined && { weekStartDay }),
        ...(autoDeactivation !== undefined && { autoDeactivation }),
        ...(pomodoroMode !== undefined && { pomodoroMode }),
        ...(pomodoroWorkMinutes !== undefined && { pomodoroWorkMinutes }),
        ...(pomodoroBreakMinutes !== undefined && { pomodoroBreakMinutes }),
      },
      create: {
        userId: DEFAULT_USER_ID,
        timeFormat: timeFormat || '24h',
        weekStartDay: weekStartDay || 'monday',
        autoDeactivation: autoDeactivation ?? false,
        pomodoroMode: pomodoroMode ?? false,
        pomodoroWorkMinutes: pomodoroWorkMinutes || 25,
        pomodoroBreakMinutes: pomodoroBreakMinutes || 5,
      },
    })

    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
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
      },
    })
  }
}
