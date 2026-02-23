import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create default user
  const user = await prisma.user.upsert({
    where: { id: 'default-user' },
    update: {},
    create: {
      id: 'default-user',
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

  console.log('Created default user:', user)

  // Create sample projects
  const projects = await Promise.all([
    prisma.project.upsert({
      where: { id: 'project-1' },
      update: {},
      create: {
        id: 'project-1',
        name: 'Website Redesign',
        clientName: 'Acme Corp',
        color: '#6366f1',
        userId: user.id,
      },
    }),
    prisma.project.upsert({
      where: { id: 'project-2' },
      update: {},
      create: {
        id: 'project-2',
        name: 'Mobile App',
        clientName: 'TechStart',
        color: '#10b981',
        userId: user.id,
      },
    }),
    prisma.project.upsert({
      where: { id: 'project-3' },
      update: {},
      create: {
        id: 'project-3',
        name: 'Internal Tools',
        color: '#f59e0b',
        userId: user.id,
      },
    }),
  ])

  console.log('Created sample projects:', projects.map(p => p.name))
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
