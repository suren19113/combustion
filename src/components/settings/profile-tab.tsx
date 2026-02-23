'use client'

import { useState, useEffect } from 'react'
import { User, Lock, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface UserData {
  id: string
  name: string | null
  username: string
}

export function ProfileTab() {
  const [, setUser] = useState<UserData | null>(null)
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/user')
        if (response.ok) {
          const data = await response.json()
          setUser(data)
          setName(data.name || '')
          setUsername(data.username)
        }
      } catch (error) {
        console.error('Failed to fetch user:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  const handleSaveProfile = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username }),
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data)
        setMessage({ type: 'success', text: 'Profile updated successfully' })
        // Notify sidebar to refresh user data
        window.dispatchEvent(new Event('user-updated'))
      } else {
        const errorData = await response.json()
        setMessage({ type: 'error', text: errorData.error || 'Failed to update profile' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update profile' })
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' })
      return
    }

    if (password.length < 4) {
      setMessage({ type: 'error', text: 'Password must be at least 4 characters' })
      return
    }

    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (response.ok) {
        setPassword('')
        setConfirmPassword('')
        setMessage({ type: 'success', text: 'Password changed successfully' })
      } else {
        setMessage({ type: 'error', text: 'Failed to change password' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to change password' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2].map((i) => (
          <Card key={i} className="glass-strong rounded-3xl border-0">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="h-6 glass rounded-full w-1/3 shimmer" />
                <div className="h-4 glass rounded-full w-2/3 shimmer" />
                <div className="h-12 glass rounded-2xl shimmer" />
                <div className="h-12 glass rounded-2xl shimmer" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6 stagger-children">
      {message && (
        <div
          className={`flex items-center gap-3 p-4 rounded-2xl ${
            message.type === 'success'
              ? 'glass bg-green-50/50 text-green-700'
              : 'glass bg-red-50/50 text-red-700'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          {message.text}
        </div>
      )}

      {/* Profile Information */}
      <Card className="glass-strong rounded-3xl border-0">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-400">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-800">Profile Information</CardTitle>
              <CardDescription className="text-gray-500">Update your personal information</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-gray-700 font-medium">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="input-glass h-12 rounded-2xl border-0 px-4"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username" className="text-gray-700 font-medium">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="input-glass h-12 rounded-2xl border-0 px-4"
            />
          </div>
          <Button
            onClick={handleSaveProfile}
            disabled={saving}
            className="btn-gradient rounded-2xl px-6 h-11"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="glass-strong rounded-3xl border-0">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-800">Change Password</CardTitle>
              <CardDescription className="text-gray-500">Update your password</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-700 font-medium">New Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="input-glass h-12 rounded-2xl border-0 px-4"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="input-glass h-12 rounded-2xl border-0 px-4"
            />
          </div>
          <Button
            onClick={handleChangePassword}
            disabled={saving || !password || !confirmPassword}
            className="btn-gradient rounded-2xl px-6 h-11"
          >
            {saving ? 'Changing...' : 'Change Password'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
