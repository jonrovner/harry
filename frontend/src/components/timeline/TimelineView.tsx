import type { TimelineEvent } from '../../types/models'

interface TimelineViewProps {
  events: TimelineEvent[]
}

export function TimelineView({ events }: TimelineViewProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:col-span-6">
      <h2 className="mb-3 font-serif text-xl text-white">Timeline</h2>
      <ul className="space-y-2">
        {events.slice(0, 30).map((event) => (
          <li key={event.id} className="rounded-md border border-slate-800 bg-slate-950 p-2">
            <p className="text-sm font-medium text-slate-100">{event.label}</p>
            <p className="text-xs text-slate-400">
              {new Date(event.timestamp).toLocaleTimeString()} • status {event.status ?? '-'}
            </p>
          </li>
        ))}
      </ul>
      {events.length > 30 ? (
        <p className="mt-2 text-xs text-slate-400">Showing first 30 events for readability.</p>
      ) : null}
    </section>
  )
}
