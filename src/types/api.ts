import type { PresetId } from './preset'

export interface PolishRequest {
  sourceText: string
  presetId: PresetId
}

export interface PolishResponse {
  polishedText: string
  presetId: PresetId
}

export interface ApiError {
  type: 'network' | 'timeout' | 'api-error' | 'retry-exhausted'
  message: string
}
