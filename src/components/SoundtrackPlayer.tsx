import { AMBIENT_SOUNDS, type AmbientSoundId } from '../utils/constants'

type SoundtrackPlayerProps = {
  value: AmbientSoundId
  volume: number
  isPlaying: boolean
  autoStart: boolean
  onChange: (value: AmbientSoundId) => void
  onVolumeChange: (value: number) => void
  onToggle: () => void
  onToggleAuto: (value: boolean) => void
}

const SoundtrackPlayer = ({
  value,
  volume,
  isPlaying,
  autoStart,
  onChange,
  onVolumeChange,
  onToggle,
  onToggleAuto,
}: SoundtrackPlayerProps) => {
  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        {AMBIENT_SOUNDS.map((sound) => (
          <label key={sound.id} className="flex items-center gap-3 text-sm">
            <input
              type="radio"
              name="ambient"
              className="accent-[color:var(--accent)]"
              checked={value === sound.id}
              onChange={() => onChange(sound.id)}
            />
            <span>{sound.name}</span>
          </label>
        ))}
      </div>
      <div>
        <label className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">Volume</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          className="mt-2 w-full"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-outline rounded-full px-4 py-2 text-sm font-semibold focus-ring" onClick={onToggle}>
          {isPlaying ? 'Pause' : 'Play'} soundtrack
        </button>
        <label className="flex items-center gap-2 text-xs text-[color:var(--muted)]">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(event) => onToggleAuto(event.target.checked)}
            className="accent-[color:var(--accent)]"
          />
          Auto-start with timer
        </label>
      </div>
    </div>
  )
}

export default SoundtrackPlayer
