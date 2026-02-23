'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  Leaf,
  Coffee,
  TreePine,
  Volume2,
  VolumeX,
  SkipForward,
  CheckCircle2,
  Circle,
  Plus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { useProjects } from '@/hooks/use-projects'
import { cn } from '@/lib/utils'

const WORK_DURATION = 25 * 60 // 25 minutes in seconds
const BREAK_DURATION = 5 * 60 // 5 minutes in seconds
const POMODOROS_PER_DEEP_FOCUS = 6

type TimerMode = 'work' | 'break'
type TimerState = 'idle' | 'running' | 'paused'

interface Task {
  id: string
  title: string
  status: string
  priority: string
  estimatedPomodoros: number | null
  completedPomodoros: number
  project: {
    id: string
    name: string
    color: string
  }
}

interface PomodoroStats {
  currentSession: {
    pomodoroCount: number
    project?: { name: string; color: string } | null
  } | null
  todayPomodoros: number
  todayDeepFocus: number
  activeTasks: Task[]
}

interface TimerCardProps {
  onComplete?: () => void
}

export function TimerCard({ onComplete }: TimerCardProps) {
  const { projects } = useProjects()
  const [selectedProject, setSelectedProject] = useState<string>('none')
  const [selectedTask, setSelectedTask] = useState<string>('none')
  const [timeRemaining, setTimeRemaining] = useState(WORK_DURATION)
  const [timerState, setTimerState] = useState<TimerState>('idle')
  const [timerMode, setTimerMode] = useState<TimerMode>('work')
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const [stats, setStats] = useState<PomodoroStats | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showCelebration, setShowCelebration] = useState(false)
  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch stats on mount
  useEffect(() => {
    fetchStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchStats = async () => {
    try {
      const projectId = selectedProject !== 'none' ? selectedProject : ''
      const res = await fetch(`/api/pomodoro?projectId=${projectId}`)
      if (res.ok) {
        const data = await res.json()
        setStats(data)
        if (data.currentSession) {
          setCompletedPomodoros(data.currentSession.pomodoroCount)
        }
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  // Filter tasks by selected project
  const filteredTasks = stats?.activeTasks?.filter(
    (task) => selectedProject === 'none' || task.project.id === selectedProject
  ) || []

  // Reset task selection when project changes
  useEffect(() => {
    setSelectedTask('none')
  }, [selectedProject])

  const playSound = useCallback(() => {
    if (soundEnabled) {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 520
      oscillator.type = 'sine'
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.8)
    }
  }, [soundEnabled])

  const completePomodoro = useCallback(async () => {
    try {
      const res = await fetch('/api/pomodoro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'complete-pomodoro',
          projectId: selectedProject !== 'none' ? selectedProject : null,
          taskId: selectedTask !== 'none' ? selectedTask : null,
          duration: WORK_DURATION,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setCompletedPomodoros(data.deepFocusSession.pomodoroCount)

        if (data.isDeepFocusComplete) {
          setShowCelebration(true)
          setTimeout(() => setShowCelebration(false), 3000)
          setCompletedPomodoros(0)
        }

        fetchStats()
        onComplete?.()
      }
    } catch (error) {
      console.error('Failed to complete pomodoro:', error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProject, selectedTask, onComplete])

  const tick = useCallback(() => {
    setTimeRemaining((prev) => {
      if (prev <= 1) {
        playSound()

        if (timerMode === 'work') {
          completePomodoro()
          setTimerMode('break')
          return BREAK_DURATION
        } else {
          setTimerMode('work')
          return WORK_DURATION
        }
      }
      return prev - 1
    })
  }, [timerMode, playSound, completePomodoro])

  useEffect(() => {
    if (timerState === 'running') {
      intervalRef.current = setInterval(tick, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [timerState, tick])

  const startTimer = () => setTimerState('running')
  const pauseTimer = () => setTimerState('paused')

  const resetTimer = () => {
    setTimerState('idle')
    setTimerMode('work')
    setTimeRemaining(WORK_DURATION)
  }

  const skipPhase = () => {
    playSound()
    if (timerMode === 'work') {
      completePomodoro()
      setTimerMode('break')
      setTimeRemaining(BREAK_DURATION)
    } else {
      setTimerMode('work')
      setTimeRemaining(WORK_DURATION)
    }
  }

  const resetSession = async () => {
    try {
      await fetch('/api/pomodoro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset-session' }),
      })
      setCompletedPomodoros(0)
      resetTimer()
      fetchStats()
    } catch (error) {
      console.error('Failed to reset session:', error)
    }
  }

  const createQuickTask = async () => {
    if (!newTaskTitle.trim() || selectedProject === 'none') return

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          projectId: selectedProject,
        }),
      })

      if (res.ok) {
        const task = await res.json()
        setSelectedTask(task.id)
        setNewTaskTitle('')
        setShowNewTaskDialog(false)
        fetchStats()
      }
    } catch (error) {
      console.error('Failed to create task:', error)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = timerMode === 'work'
    ? ((WORK_DURATION - timeRemaining) / WORK_DURATION) * 100
    : ((BREAK_DURATION - timeRemaining) / BREAK_DURATION) * 100

  const currentTask = filteredTasks.find((t) => t.id === selectedTask)

  return (
    <Card className="glass-strong rounded-3xl border-0 overflow-hidden relative">
      {/* Celebration overlay */}
      {showCelebration && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
          <div className="text-center animate-in zoom-in-50 duration-500">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8CAF78] to-[#5C7F4A] flex items-center justify-center shadow-lg" style={{ boxShadow: '0 8px 32px rgba(140, 175, 120, 0.4)' }}>
              <TreePine className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold gradient-text mb-2">
              Deep Focus Complete
            </h2>
            <p className="text-[#6B8E5A]">Wonderful work! You&apos;ve completed a full session.</p>
          </div>
        </div>
      )}

      <CardContent className="p-4 sm:p-6 md:p-8">
        {/* Project and Task selectors */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3">
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="flex-1 glass rounded-2xl border-0 h-12">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-0 rounded-2xl">
                <SelectItem value="none" className="rounded-xl">No Project</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id} className="rounded-xl">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      {project.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="glass rounded-xl"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#8CAF78]" />
              ) : (
                <VolumeX className="w-5 h-5 text-gray-400" />
              )}
            </Button>
          </div>

          {/* Task selector - only show if project is selected */}
          {selectedProject !== 'none' && (
            <div className="flex items-center gap-2">
              <Select value={selectedTask} onValueChange={setSelectedTask}>
                <SelectTrigger className="flex-1 glass rounded-2xl border-0 h-12">
                  <SelectValue placeholder="Select task (optional)" />
                </SelectTrigger>
                <SelectContent className="glass-strong border-0 rounded-2xl max-h-[300px]">
                  <SelectItem value="none" className="rounded-xl">
                    <span className="text-gray-500">No specific task</span>
                  </SelectItem>
                  {filteredTasks.map((task) => (
                    <SelectItem key={task.id} value={task.id} className="rounded-xl">
                      <div className="flex items-center gap-2">
                        {task.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#8CAF78]" />
                        ) : task.status === 'in_progress' ? (
                          <Circle className="w-4 h-4 text-amber-500 fill-amber-500/30" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-300" />
                        )}
                        <span className="truncate max-w-[180px]">{task.title}</span>
                        {task.estimatedPomodoros && (
                          <span className="text-xs text-gray-400 ml-auto">
                            {task.completedPomodoros}/{task.estimatedPomodoros}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowNewTaskDialog(true)}
                className="glass rounded-xl"
                title="Quick add task"
              >
                <Plus className="w-5 h-5 text-[#8CAF78]" />
              </Button>
            </div>
          )}

          {/* Current task indicator */}
          {currentTask && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8CAF78]/10 border border-[#8CAF78]/20">
              <Leaf className="w-4 h-4 text-[#8CAF78]" />
              <span className="text-sm font-medium text-[#5C7F4A] truncate">
                Working on: {currentTask.title}
              </span>
              {currentTask.estimatedPomodoros && (
                <span className="text-xs text-[#8CAF78] ml-auto">
                  {currentTask.completedPomodoros}/{currentTask.estimatedPomodoros} sessions
                </span>
              )}
            </div>
          )}
        </div>

        {/* Mode indicator */}
        <div className="flex justify-center mb-6">
          <div className={cn(
            "inline-flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-500",
            timerMode === 'work'
              ? "bg-[#8CAF78]/15 text-[#5C7F4A] border border-[#8CAF78]/30"
              : "bg-amber-500/10 text-amber-700 border border-amber-500/30"
          )}>
            {timerMode === 'work' ? (
              <>
                <Leaf className="w-4 h-4" />
                <span className="font-medium">Focus Time</span>
              </>
            ) : (
              <>
                <Coffee className="w-4 h-4" />
                <span className="font-medium">Rest Time</span>
              </>
            )}
          </div>
        </div>

        {/* Timer display */}
        <div className="relative mb-6 sm:mb-8">
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 mx-auto">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 256 256">
              <circle
                cx="128"
                cy="128"
                r="120"
                fill="none"
                stroke="rgba(140, 175, 120, 0.1)"
                strokeWidth="8"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                fill="none"
                stroke={timerMode === 'work' ? 'url(#gradient-sage)' : 'url(#gradient-amber)'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="gradient-sage" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8CAF78" />
                  <stop offset="100%" stopColor="#5C7F4A" />
                </linearGradient>
                <linearGradient id="gradient-amber" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl sm:text-5xl md:text-6xl font-light timer-display font-mono">
                {formatTime(timeRemaining)}
              </span>
              <span className="text-xs sm:text-sm text-gray-400 mt-2">
                {timerMode === 'work' ? 'until rest' : 'until focus'}
              </span>
            </div>
          </div>
        </div>

        {/* Control buttons */}
        <div className="flex justify-center gap-2 sm:gap-4 mb-6 sm:mb-8">
          {timerState === 'running' ? (
            <Button
              onClick={pauseTimer}
              className="btn-gradient rounded-2xl px-6 py-4 sm:px-8 sm:py-6 text-base sm:text-lg font-medium"
            >
              <Pause className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
              Pause
            </Button>
          ) : (
            <Button
              onClick={startTimer}
              className="btn-gradient rounded-2xl px-6 py-4 sm:px-8 sm:py-6 text-base sm:text-lg font-medium"
            >
              <Play className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
              {timerState === 'paused' ? 'Resume' : 'Start'}
            </Button>
          )}

          <Button
            onClick={skipPhase}
            variant="ghost"
            className="glass-button rounded-2xl px-4 py-4 sm:px-6 sm:py-6"
            title="Skip to next phase"
          >
            <SkipForward className="w-5 h-5 text-gray-500" />
          </Button>

          <Button
            onClick={resetTimer}
            variant="ghost"
            className="glass-button rounded-2xl px-4 py-4 sm:px-6 sm:py-6"
            title="Reset timer"
          >
            <RotateCcw className="w-5 h-5 text-gray-500" />
          </Button>
        </div>

        {/* Pomodoro progress indicator */}
        <div className="glass rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TreePine className="w-4 h-4 sm:w-5 sm:h-5 text-[#8CAF78]" />
              <span className="font-medium text-sm sm:text-base text-gray-700">Deep Focus</span>
            </div>
            <span className="text-xs sm:text-sm text-gray-500">
              {completedPomodoros} / {POMODOROS_PER_DEEP_FOCUS}
            </span>
          </div>

          <div className="flex justify-center gap-2 sm:gap-3 mb-4">
            {Array.from({ length: POMODOROS_PER_DEEP_FOCUS }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-500",
                  i < completedPomodoros
                    ? "bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A] shadow-md"
                    : i === completedPomodoros && timerState === 'running' && timerMode === 'work'
                    ? "bg-[#8CAF78]/20 border-2 border-[#8CAF78] breathe"
                    : "bg-[#8CAF78]/10 border-2 border-[#8CAF78]/20"
                )}
                style={i < completedPomodoros ? {
                  boxShadow: '0 4px 12px rgba(140, 175, 120, 0.35)'
                } : undefined}
                title={`Session ${i + 1}`}
              >
                {i < completedPomodoros ? (
                  <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                ) : (
                  <span className="text-xs font-medium text-[#8CAF78]/60">{i + 1}</span>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-3 sm:gap-6 text-[10px] sm:text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-[#8CAF78] to-[#6B8E5A]" />
              <span>Done</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border-2 border-[#8CAF78] bg-[#8CAF78]/20" />
              <span>Current</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#8CAF78]/10 border border-[#8CAF78]/20" />
              <span>Next</span>
            </div>
          </div>
        </div>

        {/* Today's stats */}
        {stats && (
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="glass rounded-2xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Leaf className="w-5 h-5 text-[#8CAF78]" />
                <span className="text-2xl font-semibold text-[#5C7F4A]">{stats.todayPomodoros}</span>
              </div>
              <p className="text-sm text-gray-500">Sessions Today</p>
            </div>
            <div className="glass rounded-2xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <TreePine className="w-5 h-5 text-[#6B8E5A]" />
                <span className="text-2xl font-semibold text-[#5C7F4A]">{stats.todayDeepFocus}</span>
              </div>
              <p className="text-sm text-gray-500">Deep Focus</p>
            </div>
          </div>
        )}

        {/* Reset session button */}
        {completedPomodoros > 0 && (
          <div className="mt-6 text-center">
            <Button
              onClick={resetSession}
              variant="ghost"
              className="text-gray-400 hover:text-gray-600 text-sm"
            >
              Reset current session
            </Button>
          </div>
        )}
      </CardContent>

      {/* Quick add task dialog */}
      <Dialog open={showNewTaskDialog} onOpenChange={setShowNewTaskDialog}>
        <DialogContent className="glass-strong rounded-3xl border-0 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold gradient-text">
              Quick Add Task
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="What are you working on?"
              className="input-glass h-12 rounded-2xl border-0 px-4"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  createQuickTask()
                }
              }}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowNewTaskDialog(false)}
              className="glass-button rounded-2xl border-0 px-6"
            >
              Cancel
            </Button>
            <Button
              onClick={createQuickTask}
              disabled={!newTaskTitle.trim()}
              className="btn-gradient rounded-2xl px-6"
            >
              Add Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
