import { formatTime } from '../utils/time'

type TimerDisplayProps = {
  remainingMs: number
  totalMs: number
  label: string
  subtitle: string
}

const RADIUS = 120
const STROKE = 12
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const TimerDisplay = ({ remainingMs, totalMs, label, subtitle }: TimerDisplayProps) => {
  const progress = totalMs === 0 ? 0 : 1 - remainingMs / totalMs
  const offset = CIRCUMFERENCE * (1 - progress)

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        <svg width={280} height={280} className="block">
          <circle
            className="progress-track"
            cx={140}
            cy={140}
            r={RADIUS}
            strokeWidth={STROKE}
            fill="none"
          />
          <circle
            className="progress-ring"
            cx={140}
            cy={140}
            r={RADIUS}
            strokeWidth={STROKE}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" role="timer" aria-live="polite">
          <span className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">{label}</span>
          <span className="font-display text-5xl sm:text-6xl">{formatTime(remainingMs)}</span>
          <span className="mt-2 text-sm text-[color:var(--muted)]">{subtitle}</span>
        </div>
      </div>
    </div>
  )
}

export default TimerDisplay
