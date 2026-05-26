import type { SanitizedAnalysis } from '../../types/models'

export type AiProvider = 'openai' | 'anthropic' | 'ollama'

export interface AiAnalysisRequest {
  provider: AiProvider
  model: string
  userPrompt?: string
  analysis: SanitizedAnalysis
}

export interface AiAnalysisResponse {
  summary: string
  prioritizedFindings: Array<{ findingId: string; rationale: string }>
  suggestedNextSteps: string[]
}
