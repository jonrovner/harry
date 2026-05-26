import type { NormalizedRequest, ProviderDetectionResult } from '../../types/models'

const providerRules: Array<{ provider: ProviderDetectionResult['provider']; signals: string[] }> = [
  { provider: 'auth0', signals: ['auth0.com'] },
  { provider: 'okta', signals: ['okta.com', 'oktacdn.com'] },
  { provider: 'azure-ad', signals: ['login.microsoftonline.com', 'aadcdn'] },
]

export function detectProvider(requests: NormalizedRequest[]): ProviderDetectionResult {
  const urls = requests.map((request) => request.url.toLowerCase())

  for (const rule of providerRules) {
    const matchedSignals = rule.signals.filter((signal) => urls.some((url) => url.includes(signal)))
    if (matchedSignals.length > 0) {
      return {
        provider: rule.provider,
        confidence: Math.min(0.95, 0.55 + matchedSignals.length * 0.2),
        matchedSignals,
      }
    }
  }

  return { provider: 'unknown', confidence: 0.2, matchedSignals: [] }
}
