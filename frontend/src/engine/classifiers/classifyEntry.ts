import type { EntryTag, NormalizedRequest } from '../../types/models'

function hasAny(source: string, patterns: string[]): boolean {
  const lower = source.toLowerCase()
  return patterns.some((pattern) => lower.includes(pattern))
}

export function classifyEntry(entry: NormalizedRequest): EntryTag[] {
  const candidates: EntryTag[] = []
  const url = entry.url.toLowerCase()

  if (hasAny(url, ['/authorize', 'oauth/authorize'])) candidates.push('authorize')
  if (hasAny(url, ['/token', 'oauth/token'])) candidates.push('token')
  if (hasAny(url, ['/callback', 'redirect_uri'])) candidates.push('callback')
  if (entry.status && entry.status >= 300 && entry.status < 400) candidates.push('redirect')
  if (entry.requestHeaders?.cookie || entry.responseHeaders?.['set-cookie']) candidates.push('cookie')
  if (hasAny(url, ['iframe'])) candidates.push('iframe')
  if (hasAny(url, ['/api']) && entry.status === 401) candidates.push('protected-api')
  if (hasAny(url, ['csp', 'pkce', 'nonce', 'state'])) candidates.push('security-signal')

  if (hasAny(url, ['.js', '.css', '.png', '.jpg', '.jpeg', '.svg', '.woff', '.woff2'])) {
    candidates.push('asset')
  }
  if (hasAny(url, ['analytics', 'segment', 'mixpanel', 'google-analytics'])) {
    candidates.push('analytics')
  }
  if (hasAny(url, ['socket', 'ws://', 'wss://'])) {
    candidates.push('socket')
  }

  if (candidates.length === 0) {
    candidates.push('noise')
  }

  return Array.from(new Set(candidates))
}
