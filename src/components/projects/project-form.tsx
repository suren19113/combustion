'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { ColorPicker } from './color-picker'

interface Project {
  id?: string
  name: string
  clientName: string | null
  color: string
}

interface ProjectFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project | null
  onSubmit: (data: { name: string; clientName?: string; color: string }) => Promise<void>
}

export function ProjectForm({
  open,
  onOpenChange,
  project,
  onSubmit,
}: ProjectFormProps) {
  const [name, setName] = useState(project?.name || '')
  const [clientName, setClientName] = useState(project?.clientName || '')
  const [color, setColor] = useState(project?.color || '#6366f1')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (project) {
      setName(project.name || '')
      setClientName(project.clientName || '')
      setColor(project.color || '#6366f1')
    } else {
      setName('')
      setClientName('')
      setColor('#6366f1')
    }
  }, [project])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    try {
      await onSubmit({
        name: name.trim(),
        clientName: clientName.trim() || undefined,
        color,
      })
      onOpenChange(false)
      setName('')
      setClientName('')
      setColor('#6366f1')
    } catch (error) {
      console.error('Failed to save project:', error)
    } finally {
      setLoading(false)
    }
  }

  const isEditing = !!project?.id

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong rounded-3xl border-0 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold gradient-text">
            {isEditing ? 'Edit Project' : 'Create New Project'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-700 font-medium">Project Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter project name"
                required
                className="input-glass h-12 rounded-2xl border-0 px-4"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientName" className="text-gray-700 font-medium">Client Name (Optional)</Label>
              <Input
                id="clientName"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client name"
                className="input-glass h-12 rounded-2xl border-0 px-4"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700 font-medium">Color</Label>
              <ColorPicker value={color} onChange={setColor} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="glass-button rounded-2xl border-0 px-6"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !name.trim()}
              className="btn-gradient rounded-2xl px-6"
            >
              {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
