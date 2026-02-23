'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Pencil, Trash2, ExternalLink, FolderKanban, Leaf, TreePine, ListTodo } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Project } from '@/hooks/use-projects'

interface ProjectListProps {
  projects: Project[]
  onEdit: (project: Project) => void
  onDelete: (id: string) => Promise<boolean>
}

export function ProjectList({ projects, onEdit, onDelete }: ProjectListProps) {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    project: Project | null
  }>({ open: false, project: null })
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteDialog.project) return

    setDeleting(true)
    try {
      await onDelete(deleteDialog.project.id)
      setDeleteDialog({ open: false, project: null })
    } catch (error) {
      console.error('Failed to delete project:', error)
    } finally {
      setDeleting(false)
    }
  }

  if (projects.length === 0) {
    return (
      <Card className="glass-strong rounded-3xl border-0">
        <CardContent className="p-8">
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center">
              <FolderKanban className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">
              No projects yet
            </p>
            <p className="text-gray-300 text-sm mt-1">
              Create your first project to get started!
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
        {projects.map((project) => (
          <Card key={project.id} className="glass-strong rounded-3xl border-0 liquid-hover">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm"
                    style={{ backgroundColor: project.color }}
                  />
                  <div>
                    <h3 className="font-semibold text-gray-800">{project.name}</h3>
                    {project.clientName && (
                      <p className="text-sm text-gray-500">{project.clientName}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1" title="Pomodoro sessions">
                  <Leaf className="w-3.5 h-3.5 text-[#8CAF78]" />
                  <span>{project._count?.pomodoroSessions || 0}</span>
                </div>
                <div className="flex items-center gap-1" title="Deep focus sessions">
                  <TreePine className="w-3.5 h-3.5 text-[#6B8E5A]" />
                  <span>{project._count?.deepFocusSessions || 0}</span>
                </div>
                <div className="flex items-center gap-1" title="Tasks">
                  <ListTodo className="w-3.5 h-3.5 text-gray-400" />
                  <span>{project._count?.tasks || 0}</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {project._count?.timeEntries || 0} time entries
                </span>
                <div className="flex items-center gap-1">
                  <Link href={`/projects/${project.id}`}>
                    <Button variant="ghost" size="sm" className="rounded-xl hover:bg-white/50">
                      <ExternalLink className="w-4 h-4 text-gray-500" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(project)}
                    className="rounded-xl hover:bg-white/50"
                  >
                    <Pencil className="w-4 h-4 text-gray-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteDialog({ open: true, project })}
                    className="rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onOpenChange={(open) =>
          setDeleteDialog({ open, project: open ? deleteDialog.project : null })
        }
      >
        <DialogContent className="glass-strong rounded-3xl border-0 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">Delete Project</DialogTitle>
            <DialogDescription className="text-gray-500">
              Are you sure you want to delete &quot;{deleteDialog.project?.name}&quot;?
              Time entries associated with this project will not be deleted but
              will no longer be linked to any project.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialog({ open: false, project: null })}
              className="glass-button rounded-2xl border-0"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-2xl bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-0"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
