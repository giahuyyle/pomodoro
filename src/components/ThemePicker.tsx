import { THEMES, type ThemeId } from '../utils/constants'

type ThemePickerProps = {
  value: ThemeId
  onChange: (theme: ThemeId) => void
}

const ThemePicker = ({ value, onChange }: ThemePickerProps) => {
  return (
    <div className="grid gap-3">
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          className={`card w-full text-left px-4 py-3 transition focus-ring ${
            value === theme.id ? 'shadow-glow' : 'hover:-translate-y-0.5'
          }`}
          onClick={() => onChange(theme.id)}
          aria-pressed={value === theme.id}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold">{theme.name}</span>
            {value === theme.id && <span className="text-xs text-[color:var(--muted)]">Active</span>}
          </div>
          <p className="mt-1 text-xs text-[color:var(--muted)]">{theme.description}</p>
        </button>
      ))}
    </div>
  )
}

export default ThemePicker
