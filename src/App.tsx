import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Controls from './components/Controls'
import HistoryList from './components/HistoryList'
import SettingsPanel from './components/SettingsPanel'
import TimerDisplay from './components/TimerDisplay'
import { useAudioEngine, useAlarmPlayer, useAmbientAudio } from './hooks/useAudio'
import { useLocalStorage } from './hooks/useLocalStorage'
import { usePomodoro } from './hooks/usePomodoro'
import { useTimer, type TimerControls } from './hooks/useTimer'
import {
  ALARM_SOUNDS,
  AMBIENT_SOUNDS,
  HISTORY_LIMIT,
  type Mode,
  type Phase,
  type ThemeId,
} from './utils/constants'
import { updateFaviconBadge } from './utils/favicon'
import { formatTime } from './utils/time'
import type { HistoryEntry } from './utils/types'

const DEFAULT_SETTINGS = {
  mode: 'pomodoro' as Mode,
  theme: 'modern' as ThemeId,
  pomodoro: {
    workMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    longBreakEvery: 4,
  },
  simpleMinutes: 10,
  enablePlusOne: true,
  alarmSound: ALARM_SOUNDS[0]!.id,
  alarmVolume: 0.6,
  ambientSound: AMBIENT_SOUNDS[0]!.id,
  ambientVolume: 0.3,
  autoStartAmbient: false,
  notificationsEnabled: false,
}

type Settings = typeof DEFAULT_SETTINGS

type PanelTab = 'settings' | 'history'

const phaseLabel = (phase: Phase) => {
  if (phase === 'work') return 'Work'
  if (phase === 'shortBreak') return 'Short break'
  return 'Long break'
}

const makeId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `session-${Date.now()}-${Math.random().toString(16).slice(2)}`

const App = () => {
  const [settings, setSettings] = useLocalStorage<Settings>('pomodoro.settings', DEFAULT_SETTINGS)
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('pomodoro.history', [])
  const [phase, setPhase] = useState<Phase>('work')
  const [workSession, setWorkSession] = useState(0)
  const [panelTab, setPanelTab] = useState<PanelTab>('settings')
  const [panelOpen, setPanelOpen] = useState(false)

  const { getPhaseMinutes, nextPhase } = usePomodoro(settings.pomodoro)

  const totalMinutes = settings.mode === 'pomodoro' ? getPhaseMinutes(phase) : settings.simpleMinutes
  const totalMs = totalMinutes * 60_000

  const sessionStartRef = useRef<string | null>(null)
  const autoAmbientRef = useRef(false)
  const timerControlsRef = useRef<TimerControls | null>(null)

  const audio = useAudioEngine()
  const { playAlarm } = useAlarmPlayer(audio.getContext)
  const ambient = useAmbientAudio()
  const { start: startAmbient, stop: stopAmbient, setVolume: setAmbientVolume, isPlaying: ambientPlaying } = ambient

  const handleComplete = useCallback(() => {
    const endedAt = new Date().toISOString()
    const startedAt = sessionStartRef.current ?? new Date(Date.now() - totalMs).toISOString()
    const focusedMinutes = settings.mode === 'pomodoro' && phase !== 'work' ? 0 : totalMinutes

    const entry: HistoryEntry = {
      id: makeId(),
      mode: settings.mode,
      phase: settings.mode === 'pomodoro' ? phase : null,
      label: settings.mode === 'pomodoro' ? `${phaseLabel(phase)} session` : 'Simple countdown',
      startedAt,
      endedAt,
      durationMinutes: totalMinutes,
      focusedMinutes,
      status: 'completed',
    }

    setHistory((prev) => [entry, ...prev].slice(0, HISTORY_LIMIT))
    sessionStartRef.current = null

    if (settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Session complete', {
        body: `${entry.label} finished.`,
      })
    }

    playAlarm(settings.alarmSound, settings.alarmVolume)

    if (settings.mode === 'pomodoro') {
      const next = nextPhase({ phase, workSession })
      setPhase(next.phase)
      setWorkSession(next.workSession)
      const nextTotal = getPhaseMinutes(next.phase) * 60_000
      timerControlsRef.current?.reset(nextTotal)
    } else {
      timerControlsRef.current?.reset(totalMs)
    }

    if (autoAmbientRef.current) {
      stopAmbient()
      autoAmbientRef.current = false
    }
  }, [
    getPhaseMinutes,
    nextPhase,
    phase,
    playAlarm,
    setHistory,
    settings.alarmSound,
    settings.alarmVolume,
    settings.mode,
    settings.notificationsEnabled,
    totalMinutes,
    totalMs,
    workSession,
    stopAmbient,
  ])

  const [timerState, timerControls] = useTimer(totalMs, handleComplete)

  useEffect(() => {
    timerControlsRef.current = timerControls
  }, [timerControls])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
  }, [settings.theme])

  useEffect(() => {
    const defaultIcon = '/favicon.svg'
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) return

    if (timerState.remainingMs < totalMs) {
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff6b57'
      updateFaviconBadge(timerState.remainingMs, accent)
      document.title = `${formatTime(timerState.remainingMs)} · Pomodoro Studio`
    } else {
      link.href = defaultIcon
      document.title = 'Pomodoro Studio'
    }
  }, [timerState.remainingMs, totalMs])

  useEffect(() => {
    setAmbientVolume(settings.ambientVolume)
  }, [setAmbientVolume, settings.ambientVolume])

  useEffect(() => {
    if (ambientPlaying) {
      startAmbient(settings.ambientSound, settings.ambientVolume)
    }
  }, [ambientPlaying, settings.ambientSound, settings.ambientVolume, startAmbient])

  useEffect(() => {
    if (settings.mode === 'pomodoro') {
      setPhase('work')
      setWorkSession(0)
      timerControls.reset(getPhaseMinutes('work') * 60_000)
    } else {
      timerControls.reset(settings.simpleMinutes * 60_000)
    }
    sessionStartRef.current = null
  }, [getPhaseMinutes, settings.mode, settings.simpleMinutes, timerControls.reset])

  const canResume = !timerState.isRunning && timerState.remainingMs < totalMs && timerState.remainingMs > 0

  const markSessionStart = () => {
    if (!sessionStartRef.current) {
      sessionStartRef.current = new Date().toISOString()
    }
  }

  const handleStart = async () => {
    await audio.unlock()
    markSessionStart()
    timerControls.start()
    if (settings.autoStartAmbient && !ambientPlaying) {
      startAmbient(settings.ambientSound, settings.ambientVolume)
      autoAmbientRef.current = true
    }
  }

  const handlePause = () => {
    timerControls.pause()
    if (autoAmbientRef.current) {
      stopAmbient()
      autoAmbientRef.current = false
    }
  }

  const handleResume = async () => {
    await audio.unlock()
    markSessionStart()
    timerControls.resume()
    if (settings.autoStartAmbient && !ambientPlaying) {
      startAmbient(settings.ambientSound, settings.ambientVolume)
      autoAmbientRef.current = true
    }
  }

  const recordInterrupted = (status: 'skipped' | 'reset') => {
    if (!sessionStartRef.current) return

    const entry: HistoryEntry = {
      id: makeId(),
      mode: settings.mode,
      phase: settings.mode === 'pomodoro' ? phase : null,
      label: settings.mode === 'pomodoro' ? `${phaseLabel(phase)} session` : 'Simple countdown',
      startedAt: sessionStartRef.current,
      endedAt: new Date().toISOString(),
      durationMinutes: totalMinutes,
      focusedMinutes: settings.mode === 'pomodoro' && phase !== 'work' ? 0 : totalMinutes,
      status,
    }

    setHistory((prev) => [entry, ...prev].slice(0, HISTORY_LIMIT))
    sessionStartRef.current = null
  }

  const handleReset = () => {
    if (timerState.remainingMs < totalMs) {
      recordInterrupted('reset')
    }
    timerControls.reset(totalMs)
    if (autoAmbientRef.current) {
      stopAmbient()
      autoAmbientRef.current = false
    }
  }

  const handleSkip = () => {
    if (settings.mode !== 'pomodoro' || phase === 'work') return
    recordInterrupted('skipped')
    setPhase('work')
    timerControls.reset(settings.pomodoro.workMinutes * 60_000)
  }

  const handleAddMinute = () => timerControls.addMinute()

  const handleToggleAmbient = async () => {
    await audio.unlock()
    if (ambientPlaying) {
      stopAmbient()
    } else {
      startAmbient(settings.ambientSound, settings.ambientVolume)
    }
    autoAmbientRef.current = false
  }

  const handleClearHistory = () => {
    if (window.confirm('Clear all session history?')) {
      setHistory([])
    }
  }

  const handleToggleNotifications = async (enabled: boolean) => {
    const hasNotifications = typeof window !== 'undefined' && typeof Notification !== 'undefined'
    if (!hasNotifications) {
      globalThis.alert?.('Notifications are not supported in this browser.')
      setSettings((prev) => ({ ...prev, notificationsEnabled: false }))
      return
    }

    if (enabled) {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setSettings((prev) => ({ ...prev, notificationsEnabled: false }))
        return
      }
    }
    setSettings((prev) => ({ ...prev, notificationsEnabled: enabled }))
  }

  const label = settings.mode === 'pomodoro' ? phaseLabel(phase) : 'Simple'
  const subtitle =
    settings.mode === 'pomodoro'
      ? phase === 'work'
        ? `Work ${Math.min(workSession + 1, settings.pomodoro.longBreakEvery)}/${settings.pomodoro.longBreakEvery}`
        : `Break after work ${workSession}`
      : `${totalMinutes} minute focus`

  const PanelContent = useMemo(
    () => (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          {(['settings', 'history'] as PanelTab[]).map((tab) => (
            <button
              key={tab}
              className={`rounded-full px-4 py-2 text-xs font-semibold focus-ring ${
                panelTab === tab ? 'btn-accent' : 'btn-outline'
              }`}
              onClick={() => setPanelTab(tab)}
            >
              {tab === 'settings' ? 'Settings' : 'History'}
            </button>
          ))}
        </div>
        {panelTab === 'settings' ? (
          <SettingsPanel
            mode={settings.mode}
            onModeChange={(mode) => setSettings((prev) => ({ ...prev, mode }))}
            pomodoro={settings.pomodoro}
            onPomodoroChange={(pomodoro) => setSettings((prev) => ({ ...prev, pomodoro }))}
            simpleMinutes={settings.simpleMinutes}
            onSimpleMinutesChange={(value) => setSettings((prev) => ({ ...prev, simpleMinutes: value }))}
            enablePlusOne={settings.enablePlusOne}
            onTogglePlusOne={(value) => setSettings((prev) => ({ ...prev, enablePlusOne: value }))}
            notificationsEnabled={settings.notificationsEnabled}
            onToggleNotifications={handleToggleNotifications}
            theme={settings.theme}
            onThemeChange={(theme) => setSettings((prev) => ({ ...prev, theme }))}
            alarmSound={settings.alarmSound}
            alarmVolume={settings.alarmVolume}
            onAlarmSoundChange={(alarmSound) => setSettings((prev) => ({ ...prev, alarmSound }))}
            onAlarmVolumeChange={(alarmVolume) => setSettings((prev) => ({ ...prev, alarmVolume }))}
            onTestAlarm={async () => {
              await audio.unlock()
              playAlarm(settings.alarmSound, settings.alarmVolume)
            }}
            ambientSound={settings.ambientSound}
            ambientVolume={settings.ambientVolume}
            ambientPlaying={ambientPlaying}
            autoStartAmbient={settings.autoStartAmbient}
            onAmbientSoundChange={(ambientSound) => setSettings((prev) => ({ ...prev, ambientSound }))}
            onAmbientVolumeChange={(ambientVolume) => setSettings((prev) => ({ ...prev, ambientVolume }))}
            onToggleAmbient={handleToggleAmbient}
            onAutoStartAmbient={(value) => setSettings((prev) => ({ ...prev, autoStartAmbient: value }))}
          />
        ) : (
          <HistoryList entries={history} onClear={handleClearHistory} />
        )}
      </div>
    ),
    [
      ambientPlaying,
      audio.unlock,
      handleToggleAmbient,
      handleToggleNotifications,
      history,
      panelTab,
      playAlarm,
      settings.alarmSound,
      settings.alarmVolume,
      settings.ambientSound,
      settings.ambientVolume,
      settings.autoStartAmbient,
      settings.enablePlusOne,
      settings.mode,
      settings.notificationsEnabled,
      settings.pomodoro,
      settings.simpleMinutes,
      settings.theme,
    ]
  )

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[color:var(--muted)]">Pomodoro Studio</p>
          <h1 className="text-2xl font-semibold">Stay focused, breathe easy.</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="btn-outline rounded-full px-4 py-2 text-xs font-semibold focus-ring lg:hidden"
            onClick={() => setPanelOpen(true)}
          >
            Open panel
          </button>
          <button
            className="btn-outline rounded-full px-4 py-2 text-xs font-semibold focus-ring"
            onClick={handleToggleAmbient}
            aria-pressed={ambientPlaying}
          >
            {ambientPlaying ? 'Pause ambience' : 'Play ambience'}
          </button>
        </div>
      </header>

      <main className="mx-auto mt-8 grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="card px-6 py-8 sm:px-10 animate-fadeUp">
          <div className="flex flex-col items-center gap-6">
            <TimerDisplay remainingMs={timerState.remainingMs} totalMs={totalMs} label={label} subtitle={subtitle} />
            <Controls
              mode={settings.mode}
              phase={phase}
              isRunning={timerState.isRunning}
              canResume={canResume}
              enablePlusOne={settings.enablePlusOne}
              onStart={handleStart}
              onPause={handlePause}
              onResume={handleResume}
              onReset={handleReset}
              onSkip={handleSkip}
              onAddMinute={handleAddMinute}
            />
          </div>
        </section>

        <aside className="hidden lg:block animate-fadeUp">
          {PanelContent}
        </aside>
      </main>

      {panelOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 lg:hidden">
          <div className="card w-full max-w-lg rounded-b-none px-6 py-6 animate-fadeUp">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Control panel</h2>
              <button className="btn-outline rounded-full px-3 py-1 text-xs focus-ring" onClick={() => setPanelOpen(false)}>
                Close
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto pb-6">{PanelContent}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
