export type PresetId =
  | 'academic'
  | 'business-email'
  | 'social-media'
  | 'tech-doc'
  | 'creative'
  | 'translation'

export interface Preset {
  id: PresetId
  name: string
  icon: string
  systemPrompt: string
}
