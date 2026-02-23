'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ProjectList } from '@/components/projects/project-list'
import { ProjectForm } from '@/components/projects/project-form'
import { useProjects, Project } from '@/hooks/use-projects'

export default function ProjectsPage() {
  const { projects, loading, createProject, updateProject, deleteProject } = useProjects()
  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setFormOpen(true)
  }

  const handleSubmit = async (data: { name: string; clientName?: string; color: string }) => {
    if (editingProject) {
      await updateProject(editingProject.id, data)
    } else {
      await createProject(data)
    }
    setEditingProject(null)
  }

  const handleFormClose = (open: boolean) => {
    setFormOpen(open)
    if (!open) {
      setEditingProject(null)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <Header
          title="Projects"
          description="Manage your projects and organize your time"
        />
        <Button onClick={() => setFormOpen(true)} className="btn-gradient rounded-2xl px-6 h-11">
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card
              key={i}
              className="glass-strong rounded-3xl border-0"
            >
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 glass rounded-full shimmer" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 glass rounded-full w-3/4 shimmer" />
                    <div className="h-3 glass rounded-full w-1/2 shimmer" />
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div className="h-3 glass rounded-full w-16 shimmer" />
                  <div className="flex gap-1">
                    <div className="h-8 w-8 glass rounded-xl shimmer" />
                    <div className="h-8 w-8 glass rounded-xl shimmer" />
                    <div className="h-8 w-8 glass rounded-xl shimmer" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <ProjectList
          projects={projects}
          onEdit={handleEdit}
          onDelete={deleteProject}
        />
      )}

      <ProjectForm
        open={formOpen}
        onOpenChange={handleFormClose}
        project={editingProject}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
