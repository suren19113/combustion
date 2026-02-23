'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Timer,
  LayoutDashboard,
  Calendar,
  FolderKanban,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Focus', href: '/tracker', icon: Timer },
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Calendar', href: '/calendar', icon: Calendar },
  { name: 'Projects', href: '/projects', icon: FolderKanban },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="mx-2 mb-2 glass-strong rounded-2xl px-2 py-1 safe-area-bottom">
        <div className="flex items-center justify-around">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200',
                  isActive
                    ? 'text-[#5C7F4A]'
                    : 'text-gray-400 active:text-gray-600'
                )}
              >
                <div
                  className={cn(
                    'p-2 rounded-xl transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A] text-white shadow-md'
                      : 'text-gray-400'
                  )}
                  style={isActive ? { boxShadow: '0 4px 12px rgba(140, 175, 120, 0.3)' } : undefined}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <span className={cn(
                  'text-[10px] font-medium',
                  isActive ? 'text-[#5C7F4A]' : 'text-gray-400'
                )}>
                  {item.name}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
