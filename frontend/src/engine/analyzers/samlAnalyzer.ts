import { XMLParser } from 'fast-xml-parser'

import type { NormalizedRequest, SamlAnalysisResult } from '../../types/models'

export function analyzeSaml(requests: NormalizedRequest[]): SamlAnalysisResult {
  const parser = new XMLParser({ ignoreAttributes: false })
  const requestIds: string[] = []
  const summary: string[] = []

  for (const request of requests) {
    const body = request.responseBodyPreview
    if (!body || !body.includes('SAML')) {
      continue
    }

    requestIds.push(request.id)

    try {
      parser.parse(body)
      summary.push(`Parsed potential SAML payload in request ${request.id}.`)
    } catch {
      summary.push(`Detected SAML-like payload but XML parsing failed in request ${request.id}.`)
    }
  }

  return {
    detected: requestIds.length > 0,
    requestIds,
    summary,
  }
}
