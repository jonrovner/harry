import type { PropsWithChildren } from 'react'

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-6 py-5">
          <p className="text-xs uppercase tracking-[0.24em] text-cyan-300">Local-First Security Tooling</p>
          <h1 className="font-serif text-2xl text-white md:text-3xl">Auth HAR Analyzer</h1>
          <p className="max-w-2xl text-sm text-slate-300">
            Analyze OAuth2, OIDC, and basic SAML flows locally. No raw HAR payload leaves your browser.
          </p>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-7xl gap-4 px-6 py-6 md:grid-cols-12">{children}</main>
    </div>
  )
}
