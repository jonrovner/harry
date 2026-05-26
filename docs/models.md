# Models

```ts
// ---------------------------------------------------------------------------
// Shared literals
// ---------------------------------------------------------------------------

export type Severity = "info" | "warning" | "error"

export type SupportedProtocol = "oauth2" | "oidc" | "saml"

export type SupportedProvider = "auth0" | "okta" | "azure-ad" | "unknown"

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS"

export type EntryTag =
  | "authorize"
  | "token"
  | "redirect"
  | "callback"
  | "cookie"
  | "iframe"
  | "protected-api"
  | "security-signal"
  | "asset"
  | "analytics"
  | "socket"
  | "noise"

// ---------------------------------------------------------------------------
// HAR ingestion models
// ---------------------------------------------------------------------------

export interface HarFileInput {
  fileName: string
  sizeBytes: number
  importedAt: string
  source: "local-file"
}

export interface HarArchive {
  log: {
    version?: string
    creator?: {
      name?: string
      version?: string
    }
    browser?: {
      name?: string
      version?: string
    }
    pages?: Array<{ id?: string; title?: string; startedDateTime?: string }>
    entries: HarEntry[]
  }
}

export interface HarEntry {
  startedDateTime: string
  time?: number
  request: {
    method: string
    url: string
    headers?: Array<{ name: string; value: string }>
    queryString?: Array<{ name: string; value: string }>
    cookies?: Array<{ name: string; value: string }>
    postData?: {
      mimeType?: string
      text?: string
      params?: Array<{ name: string; value?: string; fileName?: string }>
    }
  }
  response: {
    status?: number
    statusText?: string
    headers?: Array<{ name: string; value: string }>
    cookies?: Array<{ name: string; value: string }>
    content?: {
      mimeType?: string
      size?: number
      text?: string
    }
  }
  serverIPAddress?: string
  connection?: string
  timings?: Record<string, number>
}

// ---------------------------------------------------------------------------
// Normalized pipeline models
// ---------------------------------------------------------------------------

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

export interface ParsedSessionCookie {
  name: string
  secure: boolean
  httpOnly: boolean
  sameSite?: "Strict" | "Lax" | "None"
  expiresAt?: string
  domain?: string
  path?: string
  sourceRequestId: string
}

export interface ParsedToken {
  tokenType: "access_token" | "id_token" | "refresh_token" | "unknown"
  rawPreview: string
  format: "jwt" | "opaque" | "unknown"
  header?: Record<string, unknown>
  payload?: Record<string, unknown>
  expiresAt?: string
  issuedAt?: string
  audience?: string[]
  issuer?: string
  sourceRequestId: string
}

export interface TimelineEvent {
  id: string
  requestId: string
  timestamp: string
  label: string
  protocol?: SupportedProtocol
  provider?: SupportedProvider
  tags: EntryTag[]
  status?: number
}

// ---------------------------------------------------------------------------
// Detector and analyzer outputs
// ---------------------------------------------------------------------------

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

export interface TokenAnalysisIssue {
  requestId: string
  tokenType: ParsedToken["tokenType"]
  severity: Severity
  issue: string
  evidence: string[]
}

export interface TokenAnalysisResult {
  tokens: ParsedToken[]
  issues: TokenAnalysisIssue[]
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

// ---------------------------------------------------------------------------
// Findings and exports
// ---------------------------------------------------------------------------

export interface Finding {
  id: string
  type: string
  severity: Severity
  category?:
    | "protocol"
    | "provider"
    | "token"
    | "cookie"
    | "saml"
    | "session"
    | "security-signal"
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
  timeline?: Array<Pick<TimelineEvent, "id" | "timestamp" | "label" | "status">>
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
  sanitized: SanitizedAnalysis
}

// ---------------------------------------------------------------------------
// Optional AI layer (sanitized only)
// ---------------------------------------------------------------------------

export type AiProvider = "openai" | "anthropic" | "ollama"

export interface AiAnalysisRequest {
  provider: AiProvider
  model: string
  userPrompt?: string
  analysis: SanitizedAnalysis
}

export interface AiAnalysisResponse {
  summary: string
  prioritizedFindings: Array<{
    findingId: string
    rationale: string
  }>
  suggestedNextSteps: string[]
}
```
