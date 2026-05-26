import { analyzeCookies } from './analyzers/cookieAnalyzer'
import { analyzeSaml } from './analyzers/samlAnalyzer'
import { analyzeTokens } from './analyzers/tokenAnalyzer'
import { classifyEntry } from './classifiers/classifyEntry'
import { detectProtocol } from './classifiers/detectProtocol'
import { detectProvider } from './classifiers/detectProvider'
import { normalizeRequests } from './parser/normalizeRequests'
import { parseHar } from './parser/parseHar'
import { buildFindings } from './rules/buildFindings'
import { sanitizeAnalysis } from './sanitizer/sanitizeAnalysis'
import type { AnalysisRun, HarUploadResult, TimelineEvent } from '../types/models'

function toTimeline(
  requests: AnalysisRun['requests'],
  protocol: AnalysisRun['protocol']['protocol'],
  provider: AnalysisRun['provider']['provider'],
): TimelineEvent[] {
  return requests.map((request) => ({
    id: `timeline-${request.id}`,
    requestId: request.id,
    timestamp: request.timestamp,
    label: `${request.method} ${new URL(request.url).pathname || '/'}`,
    status: request.status,
    protocol,
    provider,
    tags: request.tags,
  }))
}

export function runAnalysis(params: {
  content: string
  fileName: string
  sizeBytes: number
}): AnalysisRun {
  const parsed: HarUploadResult = parseHar(params.content, params.fileName, params.sizeBytes)
  const requests = normalizeRequests(parsed.archive.log.entries).map((request) => ({
    ...request,
    tags: classifyEntry(request),
  }))

  const protocol = detectProtocol(requests)
  const provider = detectProvider(requests)
  const tokenAnalysis = analyzeTokens(requests)
  const cookieAnalysis = analyzeCookies(requests)
  const samlAnalysis = analyzeSaml(requests)
  const findings = buildFindings({
    protocol,
    provider,
    tokenAnalysis,
    cookieAnalysis,
    samlAnalysis,
  })
  const timeline = toTimeline(requests, protocol.protocol, provider.provider)

  const runWithoutSanitized = {
    runId: crypto.randomUUID(),
    input: parsed.input,
    requests,
    protocol,
    provider,
    tokenAnalysis,
    cookieAnalysis,
    samlAnalysis,
    findings,
    timeline,
  }

  return {
    ...runWithoutSanitized,
    sanitized: sanitizeAnalysis(runWithoutSanitized),
  }
}
