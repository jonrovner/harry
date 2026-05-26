import type {
  CookieAnalysisResult,
  Finding,
  ProtocolDetectionResult,
  ProviderDetectionResult,
  SamlAnalysisResult,
  TokenAnalysisResult,
} from '../../types/models'

function issueToFinding(
  issue: { issue: string; severity: Finding['severity']; evidence: string[] },
  type: string,
  category: Finding['category'],
  requestIds: string[],
): Finding {
  return {
    id: crypto.randomUUID(),
    type,
    severity: issue.severity,
    category,
    observedIssue: issue.issue,
    evidence: issue.evidence,
    remediation: ['Review configuration and align with provider security recommendations.'],
    requestIds,
  }
}

export function buildFindings(input: {
  protocol: ProtocolDetectionResult
  provider: ProviderDetectionResult
  tokenAnalysis: TokenAnalysisResult
  cookieAnalysis: CookieAnalysisResult
  samlAnalysis: SamlAnalysisResult
}): Finding[] {
  const findings: Finding[] = []

  if (input.protocol.protocol) {
    findings.push({
      id: crypto.randomUUID(),
      type: 'protocol_detected',
      severity: 'info',
      category: 'protocol',
      observedIssue: `Detected protocol: ${input.protocol.protocol.toUpperCase()}.`,
      evidence: [
        `Confidence: ${Math.round(input.protocol.confidence * 100)}%`,
        ...(input.protocol.matchedSignals.length > 0
          ? [`Signals: ${input.protocol.matchedSignals.join(', ')}`]
          : ['Signals: none reported']),
      ],
      remediation: ['Use this as the baseline for protocol-specific deep checks.'],
    })
  } else {
    findings.push({
      id: crypto.randomUUID(),
      type: 'protocol_not_detected',
      severity: 'info',
      category: 'protocol',
      observedIssue: 'Unable to determine protocol from current HAR entries.',
      evidence: ['No strong OAuth2/OIDC/SAML patterns matched.'],
      remediation: ['Capture a full login flow HAR including redirects and token exchange.'],
    })
  }

  if (input.provider.provider && input.provider.provider !== 'unknown') {
    findings.push({
      id: crypto.randomUUID(),
      type: 'provider_detected',
      severity: 'info',
      category: 'provider',
      observedIssue: `Detected provider: ${input.provider.provider}.`,
      evidence: [
        `Confidence: ${Math.round(input.provider.confidence * 100)}%`,
        ...(input.provider.matchedSignals.length > 0
          ? [`Signals: ${input.provider.matchedSignals.join(', ')}`]
          : ['Signals: none reported']),
      ],
      remediation: ['Confirm this matches your expected tenant/domain configuration.'],
    })
  } else {
    findings.push({
      id: crypto.randomUUID(),
      type: 'provider_unknown',
      severity: 'info',
      category: 'provider',
      observedIssue: 'Identity provider could not be confidently identified.',
      evidence: ['No provider-specific hostnames matched known detectors.'],
      remediation: ['Add provider-specific rules or inspect custom domain mapping.'],
    })
  }

  for (const issue of input.tokenAnalysis.issues) {
    findings.push(issueToFinding(issue, 'token_issue', 'token', [issue.requestId]))
  }

  for (const issue of input.cookieAnalysis.issues) {
    findings.push(issueToFinding(issue, 'cookie_issue', 'cookie', [issue.requestId]))
  }

  if (input.samlAnalysis.detected) {
    findings.push({
      id: crypto.randomUUID(),
      type: 'saml_detected',
      severity: 'info',
      category: 'saml',
      observedIssue: 'SAML activity detected in HAR trace.',
      evidence: input.samlAnalysis.summary,
      remediation: ['Run deeper SAML assertion and signature checks in advanced analysis mode.'],
      requestIds: input.samlAnalysis.requestIds,
    })
  }

  return findings
}
