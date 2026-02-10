import type { Mode, Phase } from '../utils/constants'

type ControlsProps = {
  mode: Mode
  phase: Phase
  isRunning: boolean
  canResume: boolean
  enablePlusOne: boolean
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onSkip: () => void
  onAddMinute: () => void
}

const Controls = ({
  mode,
  phase,
  isRunning,
  canResume,
  enablePlusOne,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
  onAddMinute,
}: ControlsProps) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {!isRunning && !canResume && (
        <button className="btn-primary rounded-full px-6 py-3 text-sm font-semibold focus-ring" onClick={onStart}>
          Start
        </button>
      )}
      {isRunning && (
        <button className="btn-outline rounded-full px-6 py-3 text-sm font-semibold focus-ring" onClick={onPause}>
          Pause
        </button>
      )}
      {!isRunning && canResume && (
        <button className="btn-primary rounded-full px-6 py-3 text-sm font-semibold focus-ring" onClick={onResume}>
          Resume
        </button>
      )}
      <button className="btn-outline rounded-full px-6 py-3 text-sm font-semibold focus-ring" onClick={onReset}>
        Reset
      </button>
      {mode === 'pomodoro' && phase !== 'work' && (
        <button className="btn-accent rounded-full px-6 py-3 text-sm font-semibold focus-ring" onClick={onSkip}>
          Skip break
        </button>
      )}
      {enablePlusOne && (
        <button className="btn-outline rounded-full px-6 py-3 text-sm font-semibold focus-ring" onClick={onAddMinute}>
          +1 min
        </button>
      )}
    </div>
  )
}

export default Controls
