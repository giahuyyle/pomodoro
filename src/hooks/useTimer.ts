import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type TimerState = {
  totalMs: number
  remainingMs: number
  isRunning: boolean
}

export type TimerControls = {
  start: () => void
  pause: () => void
  resume: () => void
  reset: (newTotalMs?: number) => void
  addMinute: () => void
}

const TICK_INTERVAL = 200

export const useTimer = (totalMs: number, onComplete: () => void): [TimerState, TimerControls] => {
  const [remainingMs, setRemainingMs] = useState(totalMs)
  const [isRunning, setIsRunning] = useState(false)
  const endAtRef = useRef<number | null>(null)
  const completedRef = useRef(false)

  useEffect(() => {
    if (!isRunning) {
      setRemainingMs(totalMs)
      endAtRef.current = null
      completedRef.current = false
    }
  }, [totalMs])

  useEffect(() => {
    if (!isRunning || endAtRef.current === null) {
      return
    }

    const id = window.setInterval(() => {
      const now = Date.now()
      const remaining = Math.max(0, endAtRef.current! - now)
      setRemainingMs(remaining)
      if (remaining === 0 && !completedRef.current) {
        completedRef.current = true
        setIsRunning(false)
        onComplete()
      }
    }, TICK_INTERVAL)

    return () => window.clearInterval(id)
  }, [isRunning, onComplete])

  const start = useCallback(() => {
    if (isRunning || remainingMs <= 0) {
      return
    }
    completedRef.current = false
    endAtRef.current = Date.now() + remainingMs
    setIsRunning(true)
  }, [isRunning, remainingMs])

  const pause = useCallback(() => {
    if (!isRunning || endAtRef.current === null) {
      return
    }
    const remaining = Math.max(0, endAtRef.current - Date.now())
    setRemainingMs(remaining)
    setIsRunning(false)
  }, [isRunning])

  const resume = useCallback(() => {
    if (isRunning || remainingMs <= 0) {
      return
    }
    completedRef.current = false
    endAtRef.current = Date.now() + remainingMs
    setIsRunning(true)
  }, [isRunning, remainingMs])

  const reset = useCallback(
    (newTotalMs?: number) => {
      setIsRunning(false)
      const nextTotal = newTotalMs ?? totalMs
      setRemainingMs(nextTotal)
      endAtRef.current = null
      completedRef.current = false
    },
    [totalMs]
  )

  const addMinute = useCallback(() => {
    setRemainingMs((prev) => prev + 60_000)
    if (isRunning && endAtRef.current) {
      endAtRef.current += 60_000
    }
  }, [isRunning])

  const controls = useMemo(
    () => ({ start, pause, resume, reset, addMinute }),
    [addMinute, pause, reset, resume, start]
  )

  return [{ totalMs, remainingMs, isRunning }, controls]
}
