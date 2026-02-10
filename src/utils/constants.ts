export type ThemeId = 'modern' | 'classic' | 'ghibli' | 'matcha'
export type Mode = 'pomodoro' | 'simple'
export type Phase = 'work' | 'shortBreak' | 'longBreak'
export type AlarmSoundId = 'bell' | 'chime' | 'digital' | 'soft' | 'bowl'
export type AmbientSoundId = 'rain' | 'white' | 'lofi'

export const THEMES: { id: ThemeId; name: string; description: string }[] = [
  { id: 'modern', name: 'Modern', description: 'Bright, energetic, minimalist' },
  { id: 'classic', name: 'Classic', description: 'Warm, cozy, heritage tones' },
  { id: 'ghibli', name: 'Ghibli-inspired', description: 'Soft nature palette, storybook' },
  { id: 'matcha', name: 'Matcha', description: 'Fresh greens, calm focus' },
]

export const ALARM_SOUNDS: { id: AlarmSoundId; name: string }[] = [
  { id: 'bell', name: 'Bell' },
  { id: 'chime', name: 'Chime' },
  { id: 'digital', name: 'Digital Beep' },
  { id: 'soft', name: 'Soft Knock' },
  { id: 'bowl', name: 'Temple Bowl' },
]

export const AMBIENT_SOUNDS: { id: AmbientSoundId; name: string }[] = [
  { id: 'rain', name: 'Rain Noise' },
  { id: 'white', name: 'White Noise' },
  { id: 'lofi', name: 'Lo-fi Loop' },
]

export const AMBIENT_SOUND_FILES: Record<AmbientSoundId, string> = {
  rain: '/audio/rain.mp3',
  white: '/audio/white_noise.mp3',
  lofi: '/audio/lofi.mp3',
}

export const HISTORY_LIMIT = 200
