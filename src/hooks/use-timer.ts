'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface UseTimerOptions {
  initialSeconds?: number
  onComplete?: () => void
  autoDeactivateHours?: number
}

interface UseTimerReturn {
  seconds: number
  isRunning: boolean
  start: () => void
  stop: () => void
  reset: () => void
  setTime: (seconds: number) => void
  startTime: Date | null
}

export function useTimer(options: UseTimerOptions = {}): UseTimerReturn {
  const { initialSeconds = 0, onComplete, autoDeactivateHours = 8 } = options

  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [startTime, setStartTime] = useState<Date | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    if (!isRunning) {
      setIsRunning(true)
      setStartTime(new Date())
    }
  }, [isRunning])

  const stop = useCallback(() => {
    setIsRunning(false)
    clearTimer()
  }, [clearTimer])

  const reset = useCallback(() => {
    setIsRunning(false)
    clearTimer()
    setSeconds(initialSeconds)
    setStartTime(null)
  }, [clearTimer, initialSeconds])

  const setTime = useCallback((newSeconds: number) => {
    setSeconds(Math.max(0, newSeconds))
  }, [])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          const newValue = prev + 1
          // Check for auto-deactivation
          if (autoDeactivateHours > 0 && newValue >= autoDeactivateHours * 3600) {
            setIsRunning(false)
            if (onComplete) onComplete()
          }
          return newValue
        })
      }, 1000)
    }

    return () => clearTimer()
  }, [isRunning, autoDeactivateHours, onComplete, clearTimer])

  return {
    seconds,
    isRunning,
    start,
    stop,
    reset,
    setTime,
    startTime,
  }
}
