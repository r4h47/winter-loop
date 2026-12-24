import { useEffect, useState, type FormEvent } from 'react'
import { Cloud, LockKeyhole } from 'lucide-react'
import type { Ledger } from '../lib/ledger'

type Props = { onBusy: (busy: boolean) => void; ledger: Ledger | null; onLoad: (r: Ledger | null) => void; dirty: boolean }

export function LedgerAccess({ledger, onLoad, dirty, onBusy}: Props) {
  const [expanded, setExpanded] = useState(() => new URLSearchParams(location.search).get('editor') === '1')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const perform = async (status: string, work: (api: typeof import('../lib/ledger')) => Promise<Ledger | null>) => {
    onBusy(true)
    setBusy(status)
    setError('')
    try {
      const result = await work(await import('../lib/ledger'))
      onLoad(result)
      setExpanded(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please check your connection and try again.')
    } finally { setBusy(''); onBusy(false) }
  }
  const login = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    void perform('Signing in…', api => api.openLedger(String(form.get('email')).trim(), String(form.get('password'))))
  }
  return (
    <div className="ledger" id="ledger">
      <div className="ledger-line">
        <div>
          <h3>{ledger ? <Cloud size={18} aria-hidden="true" /> : <LockKeyhole size={16} aria-hidden="true" />}{ledger ? 'Hosted trip costs' : 'Private trip ledger'}</h3>
          <p role="status" className="muted num">{busy || (ledger ? (dirty ? 'Unsaved changes. Save before leaving this page.' : 'Saved on the server · ' + new Date(ledger.updated).toLocaleString()) : 'Sign in to save expenses on the server. On another device, sign in or refresh to see the latest amounts. Guest edits stay separate.')}</p>
        </div>
        {ledger ? <div className="btns">
          <button type="button" className="btn-primary btn-mid" disabled={!dirty || !!busy} onClick={() => perform('Saving…', api => api.saveLedger(ledger))}>Save changes</button>
          <button type="button" className="btn-secondary btn-mid" disabled={!!busy} onClick={() => {
            if (!dirty || window.confirm('Discard unsaved edits and load the latest saved version?')) void perform('Refreshing…', api => api.loadLedger())
          }}>Refresh</button>
          <button type="button" className="text-btn" disabled={!!busy} onClick={() => {
            if (!dirty || window.confirm('Discard unsaved edits and sign out?')) void perform('Signing out…', async api => { await api.signOut(); return null })
          }}>Sign out</button>
        </div> : <button type="button" className="btn-secondary btn-mid" aria-expanded={expanded} disabled={!!busy} onClick={()=>setExpanded(!expanded)}>{expanded ? 'Close sign-in' : 'Editor sign-in'}</button>}
      </div>
      {!ledger && expanded && <form className="login" onSubmit={login}>
        <label>Email<input type="email" autoComplete="username" required name="email" /></label>
        <label>Password<input type="password" autoComplete="current-password" required name="password" /></label>
        <button className="btn-primary" disabled={!!busy} type="submit">Sign in</button>
      </form>}
      {error && <p role="alert" className="error">{error}</p>}
    </div>
  )
}
