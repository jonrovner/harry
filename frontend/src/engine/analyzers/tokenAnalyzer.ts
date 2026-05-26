import { decodeJwt } from 'jose'

import type { NormalizedRequest, ParsedToken, TokenAnalysisResult } from '../../types/models'

function extractBearerToken(entry: NormalizedRequest): string | undefined {
  const authHeader = entry.requestHeaders?.authorization
  if (!authHeader) return undefined

  const [scheme, token] = authHeader.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) return undefined

  return token
}

export function analyzeTokens(requests: NormalizedRequest[]): TokenAnalysisResult {
  const tokens: ParsedToken[] = []
  const issues: TokenAnalysisResult['issues'] = []

  for (const request of requests) {
    const token = extractBearerToken(request)
    if (!token) continue

    try {
      const payload = decodeJwt(token)
      const expiresAt = payload.exp ? new Date(payload.exp * 1000).toISOString() : undefined
      const issuedAt = payload.iat ? new Date(payload.iat * 1000).toISOString() : undefined

      tokens.push({
        tokenType: 'access_token',
        format: 'jwt',
        rawPreview: token.slice(0, 12),
        payload,
        expiresAt,
        issuedAt,
        sourceRequestId: request.id,
      })

      if (!payload.exp) {
        issues.push({
          requestId: request.id,
          tokenType: 'access_token',
          severity: 'warning',
          issue: 'JWT is missing exp claim.',
          evidence: ['Authorization header contains a JWT without exp.'],
        })
      }
    } catch {
      tokens.push({
        tokenType: 'access_token',
        format: 'opaque',
        rawPreview: token.slice(0, 12),
        sourceRequestId: request.id,
      })
    }
  }

  return { tokens, issues }
}
