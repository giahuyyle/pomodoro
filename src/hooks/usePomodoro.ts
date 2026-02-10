import { useCallback } from 'react'
import type { Phase } from '../utils/constants'

export type PomodoroSettings = {
  workMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  longBreakEvery: number
}

export type PomodoroState = {
  phase: Phase
  workSession: number
}

export const usePomodoro = (settings: PomodoroSettings) => {
  const nextPhase = useCallback(
    (state: PomodoroState): PomodoroState => {
      if (state.phase === 'work') {
        const nextWork = state.workSession + 1
        const isLongBreak = nextWork % settings.longBreakEvery === 0
        return {
          phase: isLongBreak ? 'longBreak' : 'shortBreak',
          workSession: nextWork,
        }
      }
      return { phase: 'work', workSession: state.workSession }
    },
    [settings.longBreakEvery]
  )

  const getPhaseMinutes = useCallback(
    (phase: Phase) => {
      if (phase === 'work') return settings.workMinutes
      if (phase === 'longBreak') return settings.longBreakMinutes
      return settings.shortBreakMinutes
    },
    [settings]
  )

  return { nextPhase, getPhaseMinutes }
}
