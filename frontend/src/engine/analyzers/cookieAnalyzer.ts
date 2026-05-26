import type {
  CookieAnalysisResult,
  NormalizedRequest,
  ParsedSessionCookie,
} from '../../types/models'

function parseSetCookie(headerValue: string, requestId: string): ParsedSessionCookie | undefined {
  const [kv, ...attributes] = headerValue.split(';').map((part) => part.trim())
  const [name] = kv.split('=')

  if (!name) {
    return undefined
  }

  const attrText = attributes.join(';').toLowerCase()
  const sameSiteMatch = attrText.match(/samesite=(strict|lax|none)/i)
  const expiresMatch = attrText.match(/expires=([^;]+)/i)

  return {
    name,
    secure: attrText.includes('secure'),
    httpOnly: attrText.includes('httponly'),
    sameSite: sameSiteMatch?.[1]
      ? (sameSiteMatch[1].charAt(0).toUpperCase() +
          sameSiteMatch[1].slice(1).toLowerCase()) as ParsedSessionCookie['sameSite']
      : undefined,
    expiresAt: expiresMatch?.[1],
    sourceRequestId: requestId,
  }
}

export function analyzeCookies(requests: NormalizedRequest[]): CookieAnalysisResult {
  const cookies: ParsedSessionCookie[] = []
  const issues: CookieAnalysisResult['issues'] = []

  for (const request of requests) {
    const setCookie = request.responseHeaders?.['set-cookie']
    if (!setCookie) continue

    const parsed = parseSetCookie(setCookie, request.id)
    if (!parsed) continue

    cookies.push(parsed)

    if (!parsed.secure) {
      issues.push({
        requestId: request.id,
        cookieName: parsed.name,
        severity: 'error',
        issue: 'Cookie is missing Secure attribute.',
        evidence: [`set-cookie header for ${parsed.name} does not contain Secure.`],
      })
    }

    if (!parsed.sameSite) {
      issues.push({
        requestId: request.id,
        cookieName: parsed.name,
        severity: 'warning',
        issue: 'Cookie is missing SameSite attribute.',
        evidence: [`set-cookie header for ${parsed.name} does not define SameSite.`],
      })
    }
  }

  return { cookies, issues }
}
