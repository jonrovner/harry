import { EntryDetailsPanel } from './components/entries/EntryDetailsPanel'
import { EntriesList } from './components/entries/EntriesList'
import { FindingsPanel } from './components/findings/FindingsPanel'
import { AppShell } from './components/layout/AppShell'
import { TimelineView } from './components/timeline/TimelineView'
import { HarUpload } from './components/upload/HarUpload'
import { runAnalysis } from './engine/runAnalysis'
import { selectVisibleRequests, useAnalysisStore } from './store/analysisStore'

function App() {
  const {
    currentRun,
    selectedRequestId,
    onlyAuthRelevant,
    isAnalyzing,
    lastError,
    setRun,
    setError,
    setAnalyzing,
    setSelectedRequest,
    toggleAuthFilter,
  } = useAnalysisStore()

  const visibleRequests = selectVisibleRequests(currentRun?.requests, onlyAuthRelevant)
  const visibleRequestIds = new Set(visibleRequests.map((entry) => entry.id))
  const visibleTimeline = (currentRun?.timeline ?? []).filter((event) => visibleRequestIds.has(event.requestId))
  const selectedEntry = visibleRequests.find((entry) => entry.id === selectedRequestId)

  async function handleUpload(file: File) {
    setAnalyzing(true)
    setError(undefined)

    try {
      const content = await file.text()
      const run = runAnalysis({
        content,
        fileName: file.name,
        sizeBytes: file.size,
      })
      setRun(run)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to analyze HAR file.'
      setError(message)
    }
  }

  return (
    <AppShell>
      <HarUpload isAnalyzing={isAnalyzing} onUpload={handleUpload} />

      <section className="md:col-span-12 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        <div>
          <p className="text-sm text-slate-200">
            {currentRun
              ? `Source: ${currentRun.input.fileName} • Requests: ${currentRun.requests.length}`
              : 'Upload a HAR file to start analyzing auth behavior.'}
          </p>
          {lastError ? <p className="mt-1 text-sm text-rose-300">{lastError}</p> : null}
        </div>
        <button
          type="button"
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-slate-800"
          onClick={toggleAuthFilter}
        >
          Auth filter: {onlyAuthRelevant ? 'On' : 'Off'}
        </button>
      </section>

      <EntriesList
        entries={visibleRequests}
        selectedRequestId={selectedRequestId}
        onSelect={setSelectedRequest}
      />
      <EntryDetailsPanel entry={selectedEntry} />

      <TimelineView events={visibleTimeline} />
      <FindingsPanel findings={currentRun?.findings ?? []} />
    </AppShell>
  )
}

export default App
