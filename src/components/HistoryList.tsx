import { useMemo, useState } from 'react'
import type { Mode } from '../utils/constants'
import type { HistoryEntry } from '../utils/types'
import { startOfDay, startOfWeek } from '../utils/time'

type HistoryListProps = {
  entries: HistoryEntry[]
  onClear: () => void
}

const HistoryList = ({ entries, onClear }: HistoryListProps) => {
  const [range, setRange] = useState<'today' | 'week' | 'all'>('today')
  const [modeFilter, setModeFilter] = useState<'all' | Mode>('all')

  const filtered = useMemo(() => {
    const now = new Date()
    const dayStart = startOfDay(now).getTime()
    const weekStart = startOfWeek(now).getTime()

    return entries.filter((entry) => {
      const end = new Date(entry.endedAt).getTime()
      if (range === 'today' && end < dayStart) return false
      if (range === 'week' && end < weekStart) return false
      if (modeFilter !== 'all' && entry.mode !== modeFilter) return false
      return true
    })
  }, [entries, modeFilter, range])

  const summary = useMemo(() => {
    const now = new Date()
    const todayStart = startOfDay(now).getTime()
    const weekStart = startOfWeek(now).getTime()
    const today = entries.filter((entry) => new Date(entry.endedAt).getTime() >= todayStart)
    const week = entries.filter((entry) => new Date(entry.endedAt).getTime() >= weekStart)

    const totalToday = today.reduce((sum, entry) => sum + entry.focusedMinutes, 0)
    const totalWeek = week.reduce((sum, entry) => sum + entry.focusedMinutes, 0)

    return { totalToday, totalWeek, totalSessions: entries.length }
  }, [entries])

  return (
    <div className="space-y-4">
      <div className="card px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="uppercase tracking-[0.2em] text-[color:var(--muted)]">Filters</span>
          <div className="flex gap-2">
            {['today', 'week', 'all'].map((value) => (
              <button
                key={value}
                className={`rounded-full px-3 py-1 text-xs focus-ring ${range === value ? 'btn-accent' : 'btn-outline'}`}
                onClick={() => setRange(value as 'today' | 'week' | 'all')}
              >
                {value === 'today' ? 'Today' : value === 'week' ? '7 days' : 'All'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {['all', 'pomodoro', 'simple'].map((value) => (
              <button
                key={value}
                className={`rounded-full px-3 py-1 text-xs focus-ring ${modeFilter === value ? 'btn-accent' : 'btn-outline'}`}
                onClick={() => setModeFilter(value as 'all' | Mode)}
              >
                {value === 'all' ? 'All modes' : value}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-[color:var(--muted)]">Focus today</p>
            <p className="font-semibold">{summary.totalToday} min</p>
          </div>
          <div>
            <p className="text-xs text-[color:var(--muted)]">Focus this week</p>
            <p className="font-semibold">{summary.totalWeek} min</p>
          </div>
          <div>
            <p className="text-xs text-[color:var(--muted)]">Total sessions</p>
            <p className="font-semibold">{summary.totalSessions}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="card px-4 py-6 text-center text-sm text-[color:var(--muted)]">No sessions yet.</div>
        )}
        {filtered.map((entry) => (
          <div key={entry.id} className="card px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{entry.label}</p>
                <p className="text-xs text-[color:var(--muted)]">
                  {new Date(entry.startedAt).toLocaleString()} — {new Date(entry.endedAt).toLocaleTimeString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{entry.durationMinutes} min</p>
                <p className="text-xs text-[color:var(--muted)]">{entry.status}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {entries.length > 0 && (
        <button
          className="btn-outline rounded-full px-4 py-2 text-xs font-semibold focus-ring"
          onClick={onClear}
        >
          Clear history
        </button>
      )}
    </div>
  )
}

export default HistoryList
