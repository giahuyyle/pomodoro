import { useCallback, useEffect, useRef, useState } from 'react'
import type { AlarmSoundId, AmbientSoundId } from '../utils/constants'
import { AMBIENT_SOUND_FILES } from '../utils/constants'

const createAudioContext = () => new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()

export const useAudioEngine = () => {
  const contextRef = useRef<AudioContext | null>(null)
  const [unlocked, setUnlocked] = useState(false)

  const getContext = useCallback(() => {
    if (!contextRef.current) {
      contextRef.current = createAudioContext()
    }
    return contextRef.current
  }, [])

  const unlock = useCallback(async () => {
    const ctx = getContext()
    if (ctx.state !== 'running') {
      await ctx.resume()
    }
    setUnlocked(true)
  }, [getContext])

  useEffect(() => {
    return () => {
      contextRef.current?.close().catch(() => undefined)
    }
  }, [])

  return { getContext, unlock, unlocked }
}

const playTone = (ctx: AudioContext, frequency: number, duration: number, gain: GainNode, type: OscillatorType, startAt: number) => {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = frequency
  osc.connect(gain)
  osc.start(startAt)
  osc.stop(startAt + duration)
}

export const useAlarmPlayer = (getContext: () => AudioContext) => {
  const playAlarm = useCallback(
    (id: AlarmSoundId, volume: number) => {
      const ctx = getContext()
      const gain = ctx.createGain()
      gain.gain.value = volume
      gain.connect(ctx.destination)

      const now = ctx.currentTime
      const sequence: Array<{ freq: number; duration: number; type: OscillatorType; gap?: number }> =
        id === 'bell'
          ? [
              { freq: 880, duration: 0.28, type: 'sine', gap: 0.06 },
              { freq: 660, duration: 0.24, type: 'sine', gap: 0.08 },
              { freq: 990, duration: 0.32, type: 'triangle' },
            ]
          : id === 'chime'
          ? [
              { freq: 523.25, duration: 0.25, type: 'sine', gap: 0.05 },
              { freq: 659.25, duration: 0.25, type: 'sine', gap: 0.05 },
              { freq: 783.99, duration: 0.35, type: 'sine' },
            ]
          : id === 'digital'
          ? [
              { freq: 1200, duration: 0.12, type: 'square', gap: 0.04 },
              { freq: 1200, duration: 0.12, type: 'square', gap: 0.04 },
              { freq: 900, duration: 0.18, type: 'square' },
            ]
          : id === 'soft'
          ? [
              { freq: 330, duration: 0.2, type: 'triangle', gap: 0.08 },
              { freq: 330, duration: 0.2, type: 'triangle' },
            ]
          : [
              { freq: 392, duration: 0.35, type: 'sine', gap: 0.06 },
              { freq: 262, duration: 0.4, type: 'sine' },
            ]

      let cursor = now
      sequence.forEach((tone) => {
        playTone(ctx, tone.freq, tone.duration, gain, tone.type, cursor)
        cursor += tone.duration + (tone.gap ?? 0)
      })
    },
    [getContext]
  )

  return { playAlarm }
}

export const useAmbientAudio = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const ensureAudio = useCallback((sound: AmbientSoundId) => {
    if (!audioRef.current) {
      audioRef.current = new Audio(AMBIENT_SOUND_FILES[sound])
      audioRef.current.loop = true
      audioRef.current.preload = 'auto'
    } else if (audioRef.current.src !== AMBIENT_SOUND_FILES[sound]) {
      audioRef.current.pause()
      audioRef.current.src = AMBIENT_SOUND_FILES[sound]
      audioRef.current.load()
    }
    return audioRef.current
  }, [])

  const start = useCallback(async (sound: AmbientSoundId, volume: number) => {
    const audio = ensureAudio(sound)
    audio.volume = volume
    try {
      await audio.play()
      setIsPlaying(true)
    } catch {
      setIsPlaying(false)
    }
  }, [ensureAudio])

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
    setIsPlaying(false)
  }, [])

  const setVolume = useCallback((volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [])

  useEffect(() => () => stop(), [stop])

  return { start, stop, setVolume, isPlaying }
}
