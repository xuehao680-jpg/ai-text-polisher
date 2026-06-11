import { sceneIds, getSceneById } from '../config/scenes'
import type { PresetId } from '../types/preset'

interface HeaderProps {
  selectedPreset: PresetId
  onPresetChange: (id: PresetId) => void
  onPolish: () => void
  isLoading: boolean
  disabled: boolean
}

export default function Header({
  selectedPreset,
  onPresetChange,
  onPolish,
  isLoading,
  disabled,
}: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 bg-parchment/90 backdrop-blur-sm border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand — elegant serif, refined spacing */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-lg leading-none" aria-hidden="true">🖋</span>
          <h1 className="font-serif text-base sm:text-lg font-semibold tracking-tight text-ink/90">
            Text Polisher
          </h1>
        </div>

        {/* Controls — minimal select + button */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <select
            value={selectedPreset}
            onChange={(e) => onPresetChange(e.target.value as PresetId)}
            className="appearance-none bg-paper border border-border rounded-lg px-3 py-1.5 sm:py-2 pr-7
              text-sm font-body text-ink/80
              focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30
              transition-colors cursor-pointer
              bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236B6258%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')]
              bg-no-repeat bg-[right_8px_center]"
          >
            {sceneIds.map((id) => (
              <option key={id} value={id}>
                {getSceneById(id).icon} {getSceneById(id).name}
              </option>
            ))}
          </select>

          <button
            onClick={onPolish}
            disabled={disabled || isLoading}
            className="px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg text-sm font-medium font-body
              bg-accent text-white
              hover:bg-accent-hover active:scale-[0.97]
              disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100
              transition-all duration-200
              flex items-center gap-2 leading-none"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin-slow w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span>润色中</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                </svg>
                <span>润色</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
