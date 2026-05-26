import type { NormalizedRequest } from '../../types/models'

interface EntriesListProps {
  entries: NormalizedRequest[]
  selectedRequestId?: string
  onSelect: (requestId: string) => void
}

export function EntriesList({ entries, selectedRequestId, onSelect }: EntriesListProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:col-span-7">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-serif text-xl text-white">Entries</h2>
        <span className="text-xs uppercase tracking-wide text-slate-400">{entries.length} requests</span>
      </div>
      <div className="max-h-[460px] overflow-auto rounded-md border border-slate-800">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-3 py-2">Method</th>
              <th className="px-3 py-2">URL</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">ms</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const selected = entry.id === selectedRequestId
              return (
                <tr
                  key={entry.id}
                  className={`cursor-pointer border-t border-slate-800 transition ${
                    selected ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
                  }`}
                  onClick={() => onSelect(entry.id)}
                >
                  <td className="px-3 py-2 font-medium text-cyan-300">{entry.method}</td>
                  <td className="max-w-[24rem] truncate px-3 py-2 text-slate-300">{entry.url}</td>
                  <td className="px-3 py-2 text-slate-200">{entry.status ?? '-'}</td>
                  <td className="px-3 py-2 text-slate-300">{entry.durationMs !== undefined ? Math.round(entry.durationMs) : '-'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
