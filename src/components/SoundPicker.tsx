import { ALARM_SOUNDS, type AlarmSoundId } from '../utils/constants'

type SoundPickerProps = {
  value: AlarmSoundId
  volume: number
  onChange: (value: AlarmSoundId) => void
  onVolumeChange: (value: number) => void
  onTest: () => void
}

const SoundPicker = ({ value, volume, onChange, onVolumeChange, onTest }: SoundPickerProps) => {
  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        {ALARM_SOUNDS.map((sound) => (
          <label key={sound.id} className="flex items-center gap-3 text-sm">
            <input
              type="radio"
              name="alarm"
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
      <button className="btn-outline rounded-full px-4 py-2 text-sm font-semibold focus-ring" onClick={onTest}>
        Test sound
      </button>
    </div>
  )
}

export default SoundPicker
