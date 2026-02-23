'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Timer,
  LayoutDashboard,
  Calendar,
  FolderKanban,
  Settings,
  Leaf,
  TreePine,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface User {
  id: string
  name: string | null
  username: string
}

const navigation = [
  { name: 'Focus', href: '/tracker', icon: Timer },
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Calendar', href: '/calendar', icon: Calendar },
  { name: 'Projects', href: '/projects', icon: FolderKanban },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/user')
        if (res.ok) {
          const data = await res.json()
          setUser(data)
        }
      } catch (error) {
        console.error('Failed to fetch user:', error)
      }
    }
    fetchUser()

    // Listen for user updates
    const handleUserUpdate = () => fetchUser()
    window.addEventListener('user-updated', handleUserUpdate)
    return () => window.removeEventListener('user-updated', handleUserUpdate)
  }, [])

  const displayName = user?.name || user?.username || 'User'
  const initials = displayName.charAt(0).toUpperCase()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-72 p-4 hidden md:block">
      <div className="glass-strong h-full rounded-3xl flex flex-col overflow-hidden">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6">
          <Link href="/tracker" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-[#8CAF78] to-[#5C7F4A] rounded-xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
              <div className="relative bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A] p-2.5 rounded-xl shadow-lg">
                <Leaf className="h-6 w-6 text-white" />
              </div>
            </div>
            <span className="text-2xl font-semibold gradient-text tracking-tight">
              Combustion
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 stagger-children">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-300',
                  isActive
                    ? 'bg-[#8CAF78]/10 text-[#5C7F4A]'
                    : 'text-gray-600 hover:bg-[#8CAF78]/5 hover:text-gray-800'
                )}
              >
                <div className={cn(
                  'p-2 rounded-xl transition-all duration-300',
                  isActive
                    ? 'bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A] text-white shadow-md'
                    : 'bg-gray-100/80 text-gray-500'
                )}
                style={isActive ? { boxShadow: '0 4px 12px rgba(140, 175, 120, 0.3)' } : undefined}
                >
                  <item.icon className="h-4 w-4" />
                </div>
                <span className="font-medium">{item.name}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#8CAF78]" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Zen info */}
        <div className="mx-3 mb-3 p-4 rounded-2xl glass">
          <div className="flex items-center gap-2 mb-2">
            <TreePine className="w-4 h-4 text-[#8CAF78]" />
            <span className="text-xs font-medium text-gray-600">Deep Focus</span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="w-full h-1.5 rounded-full bg-[#8CAF78]/20"
              />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">6 sessions = 1 deep focus</p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#8CAF78]/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A] flex items-center justify-center text-white text-xs font-medium shadow-md">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{displayName}</p>
              <p className="text-xs text-gray-400">v1.0.0</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
