# Combustion - Product Requirements Document

## Overview

**Combustion** is a Pomodoro-based focus timer and productivity tracking application. It helps users track their deep work sessions using the Pomodoro Technique with project and task-level granularity.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: PostgreSQL (Docker container: `combustion-postgres`)
- **ORM**: Prisma 5
- **Charts**: Recharts

## Design Theme

**Zen Forest Theme** - A calming, nature-inspired aesthetic:
- Primary colors: Sage green (#8CAF78), Forest green (#5C7F4A, #6B8E5A)
- White background with glassmorphism effects
- Floating leaves animation (subtle, not distracting)
- Breathing animations for focus states
- Rounded corners (2xl/3xl) throughout

## Core Features

### 1. Pomodoro Timer
- **Work session**: 25 minutes countdown
- **Break session**: 5 minutes
- **Deep Focus**: 6 completed pomodoros = 1 deep focus session
- Visual progress with 6 dots showing pomodoro completion
- Circular progress ring during active session
- Celebration overlay when deep focus is achieved
- **Granular Saving**: Each completed pomodoro is saved immediately
  - Incomplete pomodoros are discarded (must complete full 25 min)
  - Partial deep focus sessions are tracked (e.g., 3/6 pomodoros still saved)
  - Reset session keeps individual pomodoros but abandons deep focus progress

### 2. Project Management
- Create projects with name, client, and color
- Track time and pomodoros per project
- View total deep focus sessions per project
- Project cards display:
  - Pomodoro session count (Leaf icon)
  - Deep focus session count (TreePine icon)
  - Task count
  - Time entry count

### 3. Task Tracking
- Tasks belong to projects
- Fields: title, description, status, priority, estimated/completed pomodoros
- Status: todo → in_progress → completed
- Priority: low, medium, high
- Select active task while running pomodoro for accurate tracking
- Quick-add task button in timer interface

### 4. Dashboard
- Weekly activity chart (bar chart showing hours per day)
- Navigate between weeks
- Summary statistics:
  - This Week (total hours)
  - Daily Average
  - Today's Pomodoro Sessions
  - Deep Focus Today

### 5. Calendar View
- Visual calendar showing time entries
- Date-based navigation

### 6. Settings
- **Preferences**: Time format (12h/24h), week start day, pomodoro settings
- **Profile**: Update name, username, password

## Database Schema

```
User
├── Settings (1:1)
├── Projects (1:many)
├── Tasks (1:many)
├── TimeEntries (1:many)
├── PomodoroSessions (1:many)
└── DeepFocusSessions (1:many)

Project
├── Tasks (1:many)
├── TimeEntries (1:many)
├── PomodoroSessions (1:many)
└── DeepFocusSessions (1:many)

Task
└── PomodoroSessions (1:many)

DeepFocusSession
└── PomodoroSessions (1:many, max 6)
```

## API Routes

| Route | Methods | Description |
|-------|---------|-------------|
| `/api/user` | GET, PUT | User profile management |
| `/api/settings` | GET | App settings |
| `/api/projects` | GET, POST | List/create projects |
| `/api/projects/[id]` | GET, PATCH, DELETE | Single project operations |
| `/api/tasks` | GET, POST | List/create tasks |
| `/api/tasks/[id]` | GET, PATCH, DELETE | Single task operations |
| `/api/time-entries` | GET, POST | Time entry management |
| `/api/time-entries/[id]` | GET, PATCH, DELETE | Single time entry |
| `/api/pomodoro` | GET, POST | Pomodoro session tracking |

## Key Components

```
src/
├── app/
│   ├── page.tsx              # Landing/redirect
│   ├── dashboard/            # Dashboard view
│   ├── tracker/              # Main timer page
│   ├── calendar/             # Calendar view
│   ├── projects/             # Project management
│   ├── settings/             # User settings
│   └── api/                  # API routes
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx       # Navigation sidebar
│   │   └── header.tsx        # Page headers
│   ├── tracker/
│   │   └── timer-card.tsx    # Main pomodoro timer
│   ├── dashboard/
│   │   └── weekly-chart.tsx  # Weekly activity chart
│   ├── settings/
│   │   ├── preferences-tab.tsx
│   │   └── profile-tab.tsx
│   └── ui/                   # shadcn/ui components
├── hooks/
│   └── use-settings.ts       # Settings context hook
├── context/
│   └── settings-context.tsx  # Global settings provider
└── lib/
    ├── prisma.ts             # Prisma client singleton
    └── utils.ts              # Utility functions
```

## Running the Project

```bash
# Start PostgreSQL container
docker start combustion-postgres

# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Run development server
npm run dev
```

## Environment Variables

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/combustion?schema=public"
```

## Known Patterns & Fixes

### Infinite Loop Prevention
When using date objects in useEffect dependencies, calculate them inside the effect or use `useMemo` to prevent infinite re-renders (see `weekly-chart.tsx`).

### Cross-Component Communication
Use custom events for updating data across components:
```typescript
// Dispatch event
window.dispatchEvent(new Event('user-updated'))

// Listen for event
window.addEventListener('user-updated', handleUpdate)
```

### Default User
The app uses a hardcoded default user (`default-user`) for single-user operation. The `/api/user` route auto-creates this user if it doesn't exist.

## Mobile & PWA Support

### Progressive Web App (PWA)
- Full PWA support for iOS and Android installation
- Manifest file at `/public/manifest.json`
- App icons at `/public/icons/` (192px and 512px)
- Standalone display mode with sage green theme color

### Installing on iOS
1. Open the app in Safari
2. Tap the Share button
3. Tap "Add to Home Screen"
4. Name it and tap "Add"

### Mobile Responsive Design
- Bottom navigation bar on mobile (hidden on desktop)
- Desktop sidebar hidden on mobile screens
- Responsive timer sizes (48px → 56px → 64px ring)
- Touch-friendly button sizes (min 44px)
- iOS safe area support for notch/home indicator
- Reduced animations on mobile for performance
- 16px minimum font on inputs to prevent iOS zoom

### Key Mobile Breakpoints
- `md` (768px): Switch between mobile/desktop navigation
- `sm` (640px): Adjust component padding and font sizes

## Future Considerations

- Multi-user authentication
- Data export/import
- Notification system for break reminders (service worker)
- Statistics and insights page
- Project archiving
- Offline mode with background sync
