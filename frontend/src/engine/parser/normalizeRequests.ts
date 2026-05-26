import type { HarEntry, NormalizedRequest } from '../../types/models'

function toHeaderMap(headers: HarEntry['request']['headers']): Record<string, string> {
  return (headers ?? []).reduce<Record<string, string>>((acc, header) => {
    acc[header.name.toLowerCase()] = header.value
    return acc
  }, {})
}

export function normalizeRequests(entries: HarEntry[]): NormalizedRequest[] {
  return entries.map((entry, index) => ({
    id: `req-${index + 1}`,
    timestamp: entry.startedDateTime,
    method: entry.request.method.toUpperCase(),
    url: entry.request.url,
    status: entry.response.status,
    durationMs: entry.time,
    requestHeaders: toHeaderMap(entry.request.headers),
    responseHeaders: toHeaderMap(entry.response.headers),
    requestBodyPreview: entry.request.postData?.text?.slice(0, 2000),
    responseBodyPreview: entry.response.content?.text,
    tags: [],
  }))
}
