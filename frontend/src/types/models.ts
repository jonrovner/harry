export type Severity = 'info' | 'warning' | 'error'

export type SupportedProtocol = 'oauth2' | 'oidc' | 'saml'

export type SupportedProvider = 'auth0' | 'okta' | 'azure-ad' | 'unknown'

export type HttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE'
  | 'HEAD'
  | 'OPTIONS'

export type EntryTag =
  | 'authorize'
  | 'token'
  | 'redirect'
  | 'callback'
  | 'cookie'
  | 'iframe'
  | 'protected-api'
  | 'security-signal'
  | 'asset'
  | 'analytics'
  | 'socket'
  | 'noise'

export interface HarHeader {
  name: string
  value: string
}

export interface HarCookie {
  name: string
  value: string
}

export interface HarEntry {
  startedDateTime: string
  time?: number
  request: {
    method: string
    url: string
    headers?: HarHeader[]
    cookies?: HarCookie[]
    postData?: {
      mimeType?: string
      text?: string
    }
  }
  response: {
    status?: number
    statusText?: string
    headers?: HarHeader[]
    cookies?: HarCookie[]
    content?: {
      mimeType?: string
      text?: string
      size?: number
    }
  }
}

export interface HarArchive {
  log: {
    entries: HarEntry[]
  }
}

export interface HarFileInput {
  fileName: string
  importedAt: string
  sizeBytes: number
  source: 'local-file'
}

export interface NormalizedRequest {
  id: string
  timestamp: string
  method: HttpMethod | string
  url: string
  status?: number
  durationMs?: number
  requestHeaders?: Record<string, string>
  responseHeaders?: Record<string, string>
  requestBodyPreview?: string
  responseBodyPreview?: string
  tags: EntryTag[]
}

export interface TimelineEvent {
  id: string
  requestId: string
  timestamp: string
  label: string
  status?: number
  protocol?: SupportedProtocol
  provider?: SupportedProvider
  tags: EntryTag[]
}

export interface ProtocolDetectionResult {
  protocol?: SupportedProtocol
  confidence: number
  matchedSignals: string[]
}

export interface ProviderDetectionResult {
  provider?: SupportedProvider
  confidence: number
  matchedSignals: string[]
}

export interface ParsedToken {
  tokenType: 'access_token' | 'id_token' | 'refresh_token' | 'unknown'
  format: 'jwt' | 'opaque' | 'unknown'
  rawPreview: string
  payload?: Record<string, unknown>
  expiresAt?: string
  issuedAt?: string
  sourceRequestId: string
}

export interface TokenAnalysisIssue {
  requestId: string
  tokenType: ParsedToken['tokenType']
  severity: Severity
  issue: string
  evidence: string[]
}

export interface TokenAnalysisResult {
  tokens: ParsedToken[]
  issues: TokenAnalysisIssue[]
}

export interface ParsedSessionCookie {
  name: string
  secure: boolean
  httpOnly: boolean
  sameSite?: 'Strict' | 'Lax' | 'None'
  expiresAt?: string
  sourceRequestId: string
}

export interface CookieAnalysisIssue {
  requestId: string
  cookieName: string
  severity: Severity
  issue: string
  evidence: string[]
}

export interface CookieAnalysisResult {
  cookies: ParsedSessionCookie[]
  issues: CookieAnalysisIssue[]
}

export interface SamlAnalysisResult {
  detected: boolean
  requestIds: string[]
  summary: string[]
}

export interface Finding {
  id: string
  type: string
  severity: Severity
  category?: 'protocol' | 'provider' | 'token' | 'cookie' | 'saml' | 'security-signal'
  observedIssue: string
  evidence: string[]
  remediation: string[]
  requestIds?: string[]
}

export interface SanitizedAnalysis {
  generatedAt: string
  sourceFileName: string
  provider?: SupportedProvider
  protocol?: SupportedProtocol
  findings: Finding[]
  timeline?: Array<Pick<TimelineEvent, 'id' | 'timestamp' | 'label' | 'status'>>
}

export interface AnalysisRun {
  runId: string
  input: HarFileInput
  requests: NormalizedRequest[]
  protocol: ProtocolDetectionResult
  provider: ProviderDetectionResult
  tokenAnalysis: TokenAnalysisResult
  cookieAnalysis: CookieAnalysisResult
  samlAnalysis: SamlAnalysisResult
  findings: Finding[]
  timeline: TimelineEvent[]
  sanitized: SanitizedAnalysis
}

export interface HarUploadResult {
  input: HarFileInput
  archive: HarArchive
}
