import type { AlarmSoundId, AmbientSoundId, Mode, ThemeId } from '../utils/constants'
import type { PomodoroSettings } from '../hooks/usePomodoro'
import SoundPicker from './SoundPicker'
import SoundtrackPlayer from './SoundtrackPlayer'
import ThemePicker from './ThemePicker'

const numberValue = (value: string, fallback: number) => {
  const parsed = Number(value)
  return Number.isNaN(parsed) ? fallback : parsed
}

type SettingsPanelProps = {
  mode: Mode
  onModeChange: (mode: Mode) => void
  pomodoro: PomodoroSettings
  onPomodoroChange: (next: PomodoroSettings) => void
  simpleMinutes: number
  onSimpleMinutesChange: (value: number) => void
  enablePlusOne: boolean
  onTogglePlusOne: (value: boolean) => void
  notificationsEnabled: boolean
  onToggleNotifications: (value: boolean) => void
  theme: ThemeId
  onThemeChange: (theme: ThemeId) => void
  alarmSound: AlarmSoundId
  alarmVolume: number
  onAlarmSoundChange: (value: AlarmSoundId) => void
  onAlarmVolumeChange: (value: number) => void
  onTestAlarm: () => void
  ambientSound: AmbientSoundId
  ambientVolume: number
  ambientPlaying: boolean
  autoStartAmbient: boolean
  onAmbientSoundChange: (value: AmbientSoundId) => void
  onAmbientVolumeChange: (value: number) => void
  onToggleAmbient: () => void
  onAutoStartAmbient: (value: boolean) => void
}

const SettingsPanel = ({
  mode,
  onModeChange,
  pomodoro,
  onPomodoroChange,
  simpleMinutes,
  onSimpleMinutesChange,
  enablePlusOne,
  onTogglePlusOne,
  notificationsEnabled,
  onToggleNotifications,
  theme,
  onThemeChange,
  alarmSound,
  alarmVolume,
  onAlarmSoundChange,
  onAlarmVolumeChange,
  onTestAlarm,
  ambientSound,
  ambientVolume,
  ambientPlaying,
  autoStartAmbient,
  onAmbientSoundChange,
  onAmbientVolumeChange,
  onToggleAmbient,
  onAutoStartAmbient,
}: SettingsPanelProps) => {
  return (
    <div className="space-y-6">
      <section className="card px-4 py-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">Timer setup</h3>
        <div className="mt-4 flex gap-3">
          {(['pomodoro', 'simple'] as Mode[]).map((value) => (
            <button
              key={value}
              className={`rounded-full px-4 py-2 text-xs font-semibold focus-ring ${
                mode === value ? 'btn-accent' : 'btn-outline'
              }`}
              onClick={() => onModeChange(value)}
            >
              {value === 'pomodoro' ? 'Pomodoro' : 'Simple'}
            </button>
          ))}
        </div>
        {mode === 'pomodoro' ? (
          <div className="mt-4 grid gap-3 text-sm">
            <label className="flex items-center justify-between gap-3">
              Work (minutes)
              <input
                type="number"
                min={5}
                max={90}
                value={pomodoro.workMinutes}
                onChange={(event) =>
                  onPomodoroChange({
                    ...pomodoro,
                    workMinutes: numberValue(event.target.value, pomodoro.workMinutes),
                  })
                }
                className="w-20 rounded-lg border border-slate-200 px-2 py-1"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              Short break
              <input
                type="number"
                min={3}
                max={30}
                value={pomodoro.shortBreakMinutes}
                onChange={(event) =>
                  onPomodoroChange({
                    ...pomodoro,
                    shortBreakMinutes: numberValue(event.target.value, pomodoro.shortBreakMinutes),
                  })
                }
                className="w-20 rounded-lg border border-slate-200 px-2 py-1"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              Long break
              <input
                type="number"
                min={10}
                max={45}
                value={pomodoro.longBreakMinutes}
                onChange={(event) =>
                  onPomodoroChange({
                    ...pomodoro,
                    longBreakMinutes: numberValue(event.target.value, pomodoro.longBreakMinutes),
                  })
                }
                className="w-20 rounded-lg border border-slate-200 px-2 py-1"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              Long break every
              <input
                type="number"
                min={2}
                max={6}
                value={pomodoro.longBreakEvery}
                onChange={(event) =>
                  onPomodoroChange({
                    ...pomodoro,
                    longBreakEvery: numberValue(event.target.value, pomodoro.longBreakEvery),
                  })
                }
                className="w-20 rounded-lg border border-slate-200 px-2 py-1"
              />
            </label>
          </div>
        ) : (
          <div className="mt-4 text-sm">
            <label className="flex items-center justify-between gap-3">
              Countdown (minutes)
              <input
                type="number"
                min={1}
                max={180}
                value={simpleMinutes}
                onChange={(event) => onSimpleMinutesChange(numberValue(event.target.value, simpleMinutes))}
                className="w-20 rounded-lg border border-slate-200 px-2 py-1"
              />
            </label>
          </div>
        )}
        <div className="mt-4 flex items-center gap-2 text-xs text-[color:var(--muted)]">
          <input
            type="checkbox"
            checked={enablePlusOne}
            onChange={(event) => onTogglePlusOne(event.target.checked)}
            className="accent-[color:var(--accent)]"
          />
          Allow +1 minute boost
        </div>
      </section>

      <section className="card px-4 py-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">Theme</h3>
        <div className="mt-4">
          <ThemePicker value={theme} onChange={onThemeChange} />
        </div>
      </section>

      <section className="card px-4 py-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">Alerts</h3>
          <label className="flex items-center gap-2 text-xs text-[color:var(--muted)]">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(event) => onToggleNotifications(event.target.checked)}
              className="accent-[color:var(--accent)]"
            />
            Desktop notifications
          </label>
        </div>
        <div className="mt-4">
          <SoundPicker
            value={alarmSound}
            volume={alarmVolume}
            onChange={onAlarmSoundChange}
            onVolumeChange={onAlarmVolumeChange}
            onTest={onTestAlarm}
          />
        </div>
      </section>

      <section className="card px-4 py-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">Soundtrack</h3>
        <div className="mt-4">
          <SoundtrackPlayer
            value={ambientSound}
            volume={ambientVolume}
            isPlaying={ambientPlaying}
            autoStart={autoStartAmbient}
            onChange={onAmbientSoundChange}
            onVolumeChange={onAmbientVolumeChange}
            onToggle={onToggleAmbient}
            onToggleAuto={onAutoStartAmbient}
          />
        </div>
      </section>
    </div>
  )
}

export default SettingsPanel
