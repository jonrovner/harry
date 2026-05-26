import type { AnalysisRun, SanitizedAnalysis } from '../../types/models'

export function sanitizeAnalysis(run: Omit<AnalysisRun, 'sanitized'>): SanitizedAnalysis {
  return {
    generatedAt: new Date().toISOString(),
    sourceFileName: run.input.fileName,
    provider: run.provider.provider,
    protocol: run.protocol.protocol,
    findings: run.findings,
    timeline: run.timeline.map((event) => ({
      id: event.id,
      timestamp: event.timestamp,
      label: event.label,
      status: event.status,
    })),
  }
}
