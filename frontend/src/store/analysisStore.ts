import { create } from 'zustand'

import type { AnalysisRun, NormalizedRequest } from '../types/models'

const STATIC_ASSET_EXTENSIONS = ['.js', '.css', '.png', '.jpg', '.jpeg', '.svg', '.woff', '.woff2']

function isStaticAssetRequest(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase()
    return STATIC_ASSET_EXTENSIONS.some((extension) => pathname.endsWith(extension))
  } catch {
    const pathOnly = url.split('?')[0]?.toLowerCase() ?? ''
    return STATIC_ASSET_EXTENSIONS.some((extension) => pathOnly.endsWith(extension))
  }
}

interface AnalysisState {
  currentRun?: AnalysisRun
  selectedRequestId?: string
  onlyAuthRelevant: boolean
  isAnalyzing: boolean
  lastError?: string
  setRun: (run: AnalysisRun) => void
  setAnalyzing: (value: boolean) => void
  setError: (message?: string) => void
  setSelectedRequest: (requestId?: string) => void
  toggleAuthFilter: () => void
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  currentRun: undefined,
  selectedRequestId: undefined,
  onlyAuthRelevant: true,
  isAnalyzing: false,
  lastError: undefined,
  setRun: (run) =>
    set({
      currentRun: run,
      selectedRequestId: run.requests[0]?.id,
      isAnalyzing: false,
      lastError: undefined,
    }),
  setAnalyzing: (value) => set({ isAnalyzing: value }),
  setError: (message) => set({ lastError: message, isAnalyzing: false }),
  setSelectedRequest: (requestId) => set({ selectedRequestId: requestId }),
  toggleAuthFilter: () => set((state) => ({ onlyAuthRelevant: !state.onlyAuthRelevant })),
}))

export function selectVisibleRequests(
  requests: NormalizedRequest[] | undefined,
  onlyAuthRelevant: boolean,
): NormalizedRequest[] {
  if (!requests) {
    return []
  }

  if (!onlyAuthRelevant) {
    return requests
  }

  return requests.filter((entry) => {
    if (isStaticAssetRequest(entry.url)) {
      return false
    }

    return entry.tags.some((tag) =>
      [
        'authorize',
        'token',
        'redirect',
        'callback',
        'cookie',
        'iframe',
        'protected-api',
        'security-signal',
      ].includes(tag),
    )
  })
}
