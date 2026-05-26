import type { Finding } from '../../types/models'

interface FindingsPanelProps {
  findings: Finding[]
}

const severityStyle: Record<Finding['severity'], string> = {
  info: 'border-blue-300/30 bg-blue-300/10 text-blue-100',
  warning: 'border-amber-300/30 bg-amber-300/10 text-amber-100',
  error: 'border-rose-300/30 bg-rose-300/10 text-rose-100',
}

export function FindingsPanel({ findings }: FindingsPanelProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:col-span-6">
      <h2 className="mb-3 font-serif text-xl text-white">Findings</h2>
      <div className="space-y-3">
        {findings.length === 0 ? (
          <p className="text-sm text-slate-400">No findings yet. Upload a HAR to run analysis.</p>
        ) : (
          findings.map((finding) => (
            <article key={finding.id} className={`rounded-md border p-3 ${severityStyle[finding.severity]}`}>
              <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wide">
                <span>{finding.severity}</span>
                <span>{finding.type}</span>
              </div>
              <p className="mb-2 text-sm font-semibold">{finding.observedIssue}</p>
              <p className="text-xs">Evidence: {finding.evidence.join(' | ')}</p>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
