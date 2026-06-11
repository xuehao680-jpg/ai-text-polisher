import { useState } from 'react'
import type { PresetId } from './types/preset'
import type { ApiError } from './types/api'
import { polishText } from './api/polish'
import Header from './components/Header'
import InputPanel from './components/InputPanel'
import OutputPanel from './components/OutputPanel'

function App() {
  const [sourceText, setSourceText] = useState('')
  const [selectedPreset, setSelectedPreset] = useState<PresetId>('academic')
  const [polishedText, setPolishedText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePolish = async () => {
    if (!sourceText.trim()) return
    setIsLoading(true)
    setError(null)
    setPolishedText('')
    try {
      const result = await polishText({ sourceText, presetId: selectedPreset })
      setPolishedText(result.polishedText)
    } catch (e) {
      const apiError = e as ApiError
      setError(apiError.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-parchment font-body text-ink antialiased">
      <Header
        selectedPreset={selectedPreset}
        onPresetChange={setSelectedPreset}
        onPolish={handlePolish}
        isLoading={isLoading}
        disabled={!sourceText.trim() || sourceText.length > 3000}
      />
      <main className="flex flex-col lg:flex-row gap-5 sm:gap-6 p-4 sm:p-6 pt-24 max-w-6xl mx-auto min-h-screen">
        <div className="flex-1 flex animate-enter animate-enter-delay-1 opacity-0">
          <InputPanel
            value={sourceText}
            onChange={setSourceText}
            maxChars={3000}
          />
        </div>
        <div className="flex-1 flex animate-enter animate-enter-delay-3 opacity-0">
          <OutputPanel
            text={polishedText}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </main>
    </div>
  )
}

export default App
