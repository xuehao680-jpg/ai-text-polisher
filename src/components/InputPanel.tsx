interface InputPanelProps {
  value: string
  onChange: (text: string) => void
  maxChars: number
}

export default function InputPanel({ value, onChange, maxChars }: InputPanelProps) {
  const isOverLimit = value.length > maxChars

  return (
    <section className="flex-1 flex flex-col bg-paper rounded-xl shadow-[0_1px_3px_0_rgba(0,0,0,0.06),0_1px_2px_-1px_rgba(0,0,0,0.04)] border border-border-light overflow-hidden">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2 select-none">
        <label className="text-xs font-medium tracking-wider uppercase text-ink-faded/70">
          原始文本
        </label>
        <span
          className={`text-xs font-mono tabular-nums transition-colors ${
            isOverLimit ? 'text-accent font-medium' : 'text-ink-faded/50'
          }`}
        >
          {value.length} / {maxChars}
        </span>
      </div>

      {/* Textarea */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="在此粘贴或输入你的文本…"
        className={`
          flex-1 min-h-[240px] w-full px-5 pb-5
          text-sm sm:text-base leading-relaxed
          font-body text-ink placeholder:text-ink-faded/30
          bg-transparent resize-none
          focus:outline-none
          transition-colors
          ${isOverLimit ? 'text-accent' : ''}
        `}
      />

      {/* Over-limit warning */}
      {isOverLimit && (
        <div className="px-5 pb-4 animate-fade-in">
          <p className="text-xs text-accent flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            文本已超出 {maxChars} 字限制，请裁剪后重试
          </p>
        </div>
      )}
    </section>
  )
}
