import type { Mode, Phase } from './constants'

export type HistoryEntry = {
  id: string
  mode: Mode
  phase: Phase | null
  label: string
  startedAt: string
  endedAt: string
  durationMinutes: number
  focusedMinutes: number
  status: 'completed' | 'skipped' | 'reset'
}
