import CopyButton from './CopyButton'

interface OutputPanelProps {
  text: string
  isLoading: boolean
  error: string | null
}

export default function OutputPanel({ text, isLoading, error }: OutputPanelProps) {
  const renderContent = () => {
    // Empty state
    if (!text && !isLoading && !error) {
      return (
        <div className="flex-1 flex items-center justify-center px-5 pb-5">
          <div className="text-center max-w-xs">
            <div className="mb-3 text-3xl opacity-30">✎</div>
            <p className="text-sm text-ink-faded/40 leading-relaxed font-body italic">
              润色后的文本将在此显现
            </p>
          </div>
        </div>
      )
    }

    // Loading state
    if (isLoading) {
      return (
        <div className="flex-1 flex items-center justify-center px-5 pb-5">
          <div className="text-center">
            <svg className="animate-spin-slow w-8 h-8 mx-auto mb-3 text-accent/60" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.2" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <p className="text-sm text-ink-faded/60 font-body">正在润色，请稍候…</p>
          </div>
        </div>
      )
    }

    // Error state
    if (error) {
      return (
        <div className="flex-1 flex items-center justify-center px-5 pb-5">
          <div className="bg-accent-light border border-accent/15 rounded-lg px-4 py-3 flex items-start gap-2.5 max-w-sm animate-fade-in">
            <svg className="w-4 h-4 shrink-0 mt-0.5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <p className="text-sm text-ink/80 font-body leading-relaxed">{error}</p>
          </div>
        </div>
      )
    }

    // Result state
    return (
      <div className="flex-1 flex flex-col animate-fade-in">
        <div className="flex-1 px-5 pb-3 leading-relaxed text-sm sm:text-base text-ink/90 font-body whitespace-pre-wrap overflow-auto">
          {text}
        </div>
        <div className="flex items-center justify-end px-5 pb-4">
          <CopyButton text={text} />
        </div>
      </div>
    )
  }

  return (
    <section className="flex-1 flex flex-col bg-paper rounded-xl shadow-[0_1px_3px_0_rgba(0,0,0,0.06),0_1px_2px_-1px_rgba(0,0,0,0.04)] border border-border-light overflow-hidden">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2 select-none">
        <label className="text-xs font-medium tracking-wider uppercase text-ink-faded/70">
          改写结果
        </label>
      </div>

      {/* Content area */}
      {renderContent()}
    </section>
  )
}
