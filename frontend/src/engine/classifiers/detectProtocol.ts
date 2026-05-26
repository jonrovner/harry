import type { NormalizedRequest, ProtocolDetectionResult } from '../../types/models'

export function detectProtocol(requests: NormalizedRequest[]): ProtocolDetectionResult {
  const signals = new Set<string>()

  for (const request of requests) {
    const url = request.url.toLowerCase()

    if (url.includes('openid') || url.includes('id_token')) {
      signals.add('oidc_signal')
    }
    if (url.includes('/oauth/') || url.includes('/authorize') || url.includes('/token')) {
      signals.add('oauth2_signal')
    }
    if (url.includes('saml') || request.responseBodyPreview?.includes('SAMLRequest')) {
      signals.add('saml_signal')
    }
  }

  if (signals.has('oidc_signal')) {
    return { protocol: 'oidc', confidence: 0.9, matchedSignals: Array.from(signals) }
  }

  if (signals.has('oauth2_signal')) {
    return { protocol: 'oauth2', confidence: 0.85, matchedSignals: Array.from(signals) }
  }

  if (signals.has('saml_signal')) {
    return { protocol: 'saml', confidence: 0.75, matchedSignals: Array.from(signals) }
  }

  return { confidence: 0, matchedSignals: [] }
}
