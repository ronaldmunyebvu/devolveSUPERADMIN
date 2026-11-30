import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  History,
  LogOut,
  Phone,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react'
import { useSuperadmin } from '@/context/SuperadminContext'

const formatDate = (value, withTime = true) => {
  if (!value) return '—'
  return new Date(value).toLocaleString('en-GB', {
    timeZone: 'Africa/Harare',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

function Panel({ title, subtitle, icon: Icon, children, tone = 'brand' }) {
  return (
    <section className="card flex flex-col p-5">
      <div className="mb-4 flex items-start gap-3">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg ${
            tone === 'danger' ? 'bg-brand-50 text-brand-700' : 'bg-ink-100 text-ink-700'
          }`}
        >
          <Icon size={18} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
          <p className="text-xs leading-relaxed text-ink-500">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3">{children}</div>
    </section>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {children}
    </label>
  )
}

const inputClass =
  'h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-800 outline-none focus:border-brand-500'
const buttonClass =
  'flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-colors disabled:opacity-60'

export default function DashboardPage() {
  const { session, logout, refresh, approve, deactivate, restart } = useSuperadmin()
  const access = session?.access
  const historyRows = session?.history || []
  const [busy, setBusy] = useState(null)
  const [notice, setNotice] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [until, setUntil] = useState('')
  const [restartDate, setRestartDate] = useState('2026-11-23')
  const [approveNote, setApproveNote] = useState('')
  const [deactivateNote, setDeactivateNote] = useState('')
  const [restartNote, setRestartNote] = useState('')

  useEffect(() => {
    const timer = setInterval(() => {
      refresh().catch(() => {})
    }, 60_000)
    return () => clearInterval(timer)
  }, [refresh])

  async function run(name, values, message) {
    setBusy(name)
    setNotice(null)
    setActionError(null)
    try {
      const actions = { approve, deactivate, restart }
      await actions[name](values)
      setNotice(message)
      if (name === 'approve') setApproveNote('')
      if (name === 'deactivate') setDeactivateNote('')
      if (name === 'restart') setRestartNote('')
    } catch (cause) {
      setActionError(cause.message)
    } finally {
      setBusy(null)
    }
  }

  const locked = Boolean(access?.locked)
  const span = access ? new Date(access.expiresAt) - new Date(access.startedAt) : 0
  const elapsed = access ? Date.now() - new Date(access.startedAt) : 0
  const progress = span > 0 ? Math.min(100, Math.max(0, (elapsed / span) * 100)) : 0
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <img src="/logo2.jpg" alt="Devolve" className="size-10 rounded-lg object-cover" />
            <div>
              <p className="text-sm font-bold tracking-wide text-ink-900 uppercase">Devolve ERP</p>
              <p className="text-xs text-ink-500">Superadmin console · {session?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => refresh().catch((cause) => setActionError(cause.message))}
              className="flex h-9 items-center gap-2 rounded-lg border border-ink-200 px-3 text-xs font-semibold text-ink-700 hover:bg-ink-50"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex h-9 items-center gap-2 rounded-lg bg-ink-900 px-3 text-xs font-semibold text-white hover:bg-ink-800"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-5 py-7">
        {notice && (
          <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 size={16} /> {notice}
          </p>
        )}
        {actionError && (
          <p className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
            <AlertTriangle size={16} /> {actionError}
          </p>
        )}

        <section className="card overflow-hidden">
          <div className="h-1 brand-rule" />
          <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex items-center gap-2">
                {locked ? (
                  <ShieldOff className="text-brand-600" size={22} />
                ) : (
                  <ShieldCheck className="text-emerald-600" size={22} />
                )}
                <h1 className="text-lg font-semibold text-ink-900">
                  {locked ? 'Devolve ERP is locked' : 'Devolve ERP is active'}
                </h1>
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600">
                {locked
                  ? access.message
                  : 'Staff can use the system. It will lock automatically when the access window ends.'}
              </p>
              {locked && (
                <p className="mt-2 text-xs font-semibold text-brand-700 uppercase">
                  Reason: {access.reason === 'deactivated' ? 'Deactivated by superadmin' : '30-day access window expired'}
                </p>
              )}
              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-ink-100">
                <div
                  className={`h-full rounded-full ${locked ? 'bg-brand-600' : 'bg-emerald-500'}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-500">
                {locked
                  ? 'Access window closed. Approve or restart to reopen it.'
                  : `${access?.daysRemaining ?? 0} day(s) of access remaining.`}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-ink-50 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-ink-500">
                  <Clock3 size={13} /> Started
                </dt>
                <dd className="mt-1 font-semibold text-ink-800">{formatDate(access?.startedAt, false)}</dd>
              </div>
              <div className="rounded-lg bg-ink-50 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-ink-500">
                  <CalendarClock size={13} /> Expires
                </dt>
                <dd className="mt-1 font-semibold text-ink-800">{formatDate(access?.expiresAt)}</dd>
              </div>
              <div className="col-span-2 rounded-lg bg-ink-50 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-ink-500">
                  <Phone size={13} /> Numbers shown on the lock screen
                </dt>
                <dd className="mt-1 font-semibold text-ink-800">
                  {(access?.contacts || []).map((number) => (
                    <a key={number} href={`tel:${number}`} className="mr-3 text-brand-700 hover:underline">
                      {number}
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-3">
          <Panel
            title="Approve / renew access"
            subtitle="Unlocks the ERP immediately. Sets start to now and expires 30 days from approval."
            icon={ShieldCheck}
          >
            <Field label="Approve until (optional)">
              <input
                type="date"
                min={tomorrow}
                value={until}
                onChange={(event) => setUntil(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Note (optional)">
              <input
                value={approveNote}
                onChange={(event) => setApproveNote(event.target.value)}
                placeholder="e.g. Payment confirmed"
                className={inputClass}
              />
            </Field>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() =>
                run('approve', { until: until || null, note: approveNote }, 'Access approved. The ERP is unlocked.')
              }
              className={`${buttonClass} mt-auto bg-emerald-600 hover:bg-emerald-700`}
            >
              <CheckCircle2 size={16} /> {busy === 'approve' ? 'Approving...' : 'Approve access'}
            </button>
          </Panel>

          <Panel
            title="Deactivate system"
            subtitle="Locks every ERP account straight away, even before the expiry date."
            icon={ShieldOff}
            tone="danger"
          >
            <Field label="Reason (optional)">
              <input
                value={deactivateNote}
                onChange={(event) => setDeactivateNote(event.target.value)}
                placeholder="e.g. Subscription not renewed"
                className={inputClass}
              />
            </Field>
            <p className="text-xs leading-relaxed text-ink-500">
              Staff will see: “{access?.message || 'Please contact the superadmin for approval.'}”
            </p>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => {
                if (window.confirm('Deactivate Devolve ERP now? All staff will be locked out.')) {
                  run('deactivate', { note: deactivateNote }, 'System deactivated.')
                }
              }}
              className={`${buttonClass} mt-auto bg-brand-600 hover:bg-brand-700`}
            >
              <ShieldOff size={16} /> {busy === 'deactivate' ? 'Deactivating...' : 'Deactivate now'}
            </button>
          </Panel>

          <Panel
            title="Restart access window"
            subtitle="Counts a fresh 30-day window from the selected start date."
            icon={CalendarClock}
          >
            <Field label="Start date">
              <input
                type="date"
                value={restartDate}
                onChange={(event) => setRestartDate(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Note (optional)">
              <input
                value={restartNote}
                onChange={(event) => setRestartNote(event.target.value)}
                placeholder="e.g. New licence period"
                className={inputClass}
              />
            </Field>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() =>
                run('restart', { startedAt: restartDate, note: restartNote }, 'Access window restarted.')
              }
              className={`${buttonClass} mt-auto bg-ink-900 hover:bg-ink-800`}
            >
              <RefreshCw size={16} /> {busy === 'restart' ? 'Restarting...' : 'Restart window'}
            </button>
          </Panel>
        </div>

        <section className="card p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-ink-100 text-ink-700">
              <History size={18} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink-900">Decision history</h2>
              <p className="text-xs text-ink-500">Every approval, deactivation and restart is recorded.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Action</th>
                  <th>By</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {historyRows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-ink-500">No decisions recorded yet.</td>
                  </tr>
                )}
                {historyRows.map((row) => (
                  <tr key={row.id}>
                    <td>{formatDate(row.createdAt)}</td>
                    <td>
                      <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-semibold capitalize text-ink-700">
                        {row.action}
                      </span>
                    </td>
                    <td>{row.actor}</td>
                    <td>{row.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
