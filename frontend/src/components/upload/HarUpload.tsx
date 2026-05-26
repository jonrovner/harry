import { useRef } from 'react'

interface HarUploadProps {
  isAnalyzing: boolean
  onUpload: (file: File) => Promise<void>
}

export function HarUpload({ isAnalyzing, onUpload }: HarUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:col-span-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-white">HAR Upload</h2>
          <p className="text-sm text-slate-300">Load a .har or .json export to begin local auth analysis.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            className="hidden"
            type="file"
            accept=".har,.json"
            onChange={async (event) => {
              const file = event.target.files?.[0]
              if (!file) {
                return
              }
              await onUpload(file)
              event.currentTarget.value = ''
            }}
          />
          <button
            type="button"
            disabled={isAnalyzing}
            className="rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            onClick={() => inputRef.current?.click()}
          >
            {isAnalyzing ? 'Analyzing...' : 'Upload HAR'}
          </button>
        </div>
      </div>
    </section>
  )
}
