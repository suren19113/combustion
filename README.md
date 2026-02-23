# Combustion - Time Tracking Application

A Clockify clone built with Next.js 14, Tailwind CSS, shadcn/ui, and PostgreSQL with Prisma ORM.

## Features

- **Time Tracker**: Start/stop timer, add task titles, select projects, manual time input
- **Dashboard**: Weekly activity charts, project breakdown, stats cards, recent activity
- **Calendar**: View time entries by date
- **Projects**: Create, edit, delete projects with custom colors
- **Settings**: Time format (12h/24h), week start day, Pomodoro mode, auto-deactivation

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Charts**: Recharts
- **Date Handling**: date-fns

## Prerequisites

- Node.js 18+
- PostgreSQL running on localhost:5432

## Setup

1. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

2. **Create the database**:
   \`\`\`bash
   createdb combustion
   \`\`\`
   Or using psql:
   \`\`\`sql
   CREATE DATABASE combustion;
   \`\`\`

3. **Configure environment**:
   The \`.env\` file is pre-configured for local development:
   \`\`\`
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/combustion?schema=public"
   \`\`\`
   Update credentials if needed.

4. **Push the database schema**:
   \`\`\`bash
   npm run db:push
   \`\`\`

5. **Seed the database** (optional - creates default user and sample projects):
   \`\`\`bash
   npm run db:seed
   \`\`\`

6. **Start the development server**:
   \`\`\`bash
   npm run dev
   \`\`\`

7. Open [http://localhost:3000](http://localhost:3000)

## Available Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run start\` - Start production server
- \`npm run lint\` - Run ESLint
- \`npm run db:push\` - Push Prisma schema to database
- \`npm run db:seed\` - Seed database with default data
- \`npm run db:studio\` - Open Prisma Studio

## Project Structure

\`\`\`
combustion/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Database seed script
├── src/
│   ├── app/
│   │   ├── api/         # API routes
│   │   ├── calendar/    # Calendar page
│   │   ├── dashboard/   # Dashboard page
│   │   ├── projects/    # Projects pages
│   │   ├── settings/    # Settings page
│   │   └── tracker/     # Timer page
│   ├── components/
│   │   ├── ui/          # shadcn/ui components
│   │   ├── layout/      # Sidebar, header
│   │   ├── tracker/     # Timer components
│   │   ├── dashboard/   # Dashboard charts
│   │   ├── calendar/    # Calendar components
│   │   ├── projects/    # Project components
│   │   └── settings/    # Settings tabs
│   ├── context/         # React context providers
│   ├── hooks/           # Custom React hooks
│   └── lib/             # Utility functions
└── package.json
\`\`\`

## Design System

- **Background**: White (#ffffff)
- **Title Text**: Blue-purple to cyan gradient
- **Body Text**: Black (#000000)
- **Accent Colors**: Project-specific colors (user-selectable)
