import { useState } from 'react'
import { ArrowRight, KeyRound, LockKeyhole, Phone } from 'lucide-react'
import { useSuperadmin } from '@/context/SuperadminContext'

export default function LoginPage() {
  const { login, error, clearError } = useSuperadmin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState(null)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setLocalError(null)
    clearError()
    try {
      await login(email, password)
    } catch (cause) {
      setLocalError(cause.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/logo2.jpg" alt="Devolve" className="h-16 w-16 rounded-xl object-cover ring-2 ring-white/15" />
          <p className="mt-4 text-lg font-bold tracking-wide text-white uppercase">Devolve ERP</p>
          <p className="text-sm text-ink-400">Superadmin control console</p>
        </div>

        <form onSubmit={submit} className="card space-y-5 p-7">
          <div className="flex items-center gap-3 border-b border-ink-200 pb-4">
            <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-700">
              <KeyRound size={20} />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-ink-900">Sign in</h1>
              <p className="text-xs text-ink-500">Approve or deactivate system access.</p>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="superadmin@devolve.co.zw"
              className="h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-800 outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••••••"
              className="h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-800 outline-none focus:border-brand-500"
            />
          </div>

          {(localError || error) && (
            <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
              {localError || error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? 'Signing in...' : 'Sign in'}
            {!busy && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-ink-400">
          <LockKeyhole size={13} /> Restricted to the Devolve superadmin.
        </p>
        <p className="mt-2 flex items-center justify-center gap-2 text-xs text-ink-400">
          <Phone size={13} /> +263788031274 / +263715484082
        </p>
      </div>
    </main>
  )
}
