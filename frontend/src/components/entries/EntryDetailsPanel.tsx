import type { NormalizedRequest } from '../../types/models'

interface EntryDetailsPanelProps {
  entry?: NormalizedRequest
}

function parseRequestUrlParts(url: string): {
  domain: string
  path: string
  queryParams: Array<{ key: string; value: string }>
} {
  const parseFromQueryString = (queryString: string): Array<{ key: string; value: string }> => {
    const params = new URLSearchParams(queryString)
    return Array.from(params.entries()).map(([key, value]) => ({ key, value }))
  }

  try {
    const parsed = new URL(url)
    return {
      domain: parsed.host,
      path: parsed.pathname || '/',
      queryParams: parseFromQueryString(parsed.search),
    }
  } catch {
    const queryStart = url.indexOf('?')
    const hashStart = url.indexOf('#')

    const pathEnd = [queryStart, hashStart]
      .filter((index) => index !== -1)
      .sort((a, b) => a - b)[0]
    const path = (pathEnd === undefined ? url : url.slice(0, pathEnd)) || '/'

    const rawQuery =
      queryStart === -1
        ? ''
        : hashStart === -1
          ? url.slice(queryStart + 1)
          : url.slice(queryStart + 1, hashStart)

    return {
      domain: '(invalid URL)',
      path,
      queryParams: parseFromQueryString(rawQuery),
    }
  }
}

function formatBodyPreview(preview?: string, headers?: Record<string, string>): string {
  if (!preview) {
    return '(empty)'
  }

  const trimmed = preview.trim()
  if (!trimmed) {
    return '(empty)'
  }

  const contentType = headers?.['content-type']?.toLowerCase() ?? ''

  const looksLikeJson =
    contentType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[')

  if (looksLikeJson) {
    try {
      return JSON.stringify(JSON.parse(trimmed), null, 2)
    } catch {
      return preview
    }
  }

  const looksLikeFormBody =
    contentType.includes('application/x-www-form-urlencoded') ||
    (trimmed.includes('=') && trimmed.includes('&') && !trimmed.includes('{'))

  if (!looksLikeFormBody) {
    return preview
  }

  const params = Array.from(new URLSearchParams(trimmed).entries())
  if (params.length === 0) {
    return preview
  }

  return params
    .map(([key, value]) => `${key}: ${value || '(empty)'}`)
    .join('\n')
}

export function EntryDetailsPanel({ entry }: EntryDetailsPanelProps) {
  const urlParts = entry ? parseRequestUrlParts(entry.url) : undefined
  const requestBodyText = entry
    ? formatBodyPreview(entry.requestBodyPreview, entry.requestHeaders)
    : '(empty)'
  const responseBodyText = entry
    ? formatBodyPreview(entry.responseBodyPreview, entry.responseHeaders)
    : '(empty)'

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:col-span-5">
      <h2 className="mb-3 font-serif text-xl text-white">Request Details</h2>
      {!entry ? (
        <p className="text-sm text-slate-400">Select an entry to inspect request and response details.</p>
      ) : (
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Request</p>
            <div className="space-y-1 text-slate-200">
              <p>
                {entry.method} {urlParts?.path ?? '/'}
              </p>
              <p className="text-xs text-slate-400">Domain: {urlParts?.domain ?? '(unknown)'}</p>
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">Query Params</p>
            {(urlParts?.queryParams.length ?? 0) === 0 ? (
              <p className="text-xs text-slate-400">(none)</p>
            ) : (
              <div className="max-h-40 overflow-auto rounded-md bg-slate-950 p-2 text-xs text-slate-300">
                <ul className="space-y-1">
                  {urlParts?.queryParams.map((param, index) => (
                    <li key={`${param.key}-${index}`} className="break-all">
                      <span className="text-cyan-200">{param.key}</span>
                      <span className="text-slate-500"> = </span>
                      <span>{param.value || '(empty)'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">Request Headers</p>
              <pre className="max-h-52 overflow-auto rounded-md bg-slate-950 p-2 text-xs text-slate-300">
                {JSON.stringify(entry.requestHeaders ?? {}, null, 2)}
              </pre>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">Response Headers</p>
              <pre className="max-h-52 overflow-auto rounded-md bg-slate-950 p-2 text-xs text-slate-300">
                {JSON.stringify(entry.responseHeaders ?? {}, null, 2)}
              </pre>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">Request Body</p>
              <pre className="max-h-52 overflow-auto rounded-md bg-slate-950 p-2 text-xs text-slate-300">
                {requestBodyText}
              </pre>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">Response Body</p>
              <pre className="max-h-52 overflow-auto rounded-md bg-slate-950 p-2 text-xs text-slate-300">
                {responseBodyText}
              </pre>
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">Tags</p>
            <div className="flex flex-wrap gap-2">
              {entry.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-2 py-0.5 text-xs text-cyan-200">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
