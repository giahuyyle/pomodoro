export const pad2 = (value: number) => value.toString().padStart(2, '0')

export const formatTime = (ms: number) => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${pad2(minutes)}:${pad2(seconds)}`
}

export const formatMinutes = (minutes: number) => `${minutes} min`

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const startOfWeek = (date: Date) => {
  const day = date.getDay()
  const diff = (day + 6) % 7
  const base = new Date(date)
  base.setDate(base.getDate() - diff)
  return startOfDay(base)
}

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
