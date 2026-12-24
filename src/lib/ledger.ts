import { createClient } from '@supabase/supabase-js'
import { readCosts, type CostState } from './costs'

// The publishable key identifies the application. Row-level security authorizes the account.
const client = createClient('https://phmiuopqrqzsnshpchlh.supabase.co', 'sb_publishable_ruJcHiJH65oQYraEJGEBUg_rK7Z_tG2', {
  auth: { persistSession: false, detectSessionInUrl: false, autoRefreshToken: true },
})

export type Ledger = { costs: CostState; revision: number; updated: string }
const fields = 'revision,updated_at,costs'

function parse(row: { costs: unknown; revision: number; updated_at: string } | null): Ledger {
  const costs = readCosts(row?.costs)
  if (!row || !costs) throw Error('No access to this trip. Use the verified editor account.')
  return { costs, revision: row.revision, updated: row.updated_at }
}

export function signOut() {
  return client.auth.signOut({ scope: 'local' })
}

export async function openLedger(email: string, password: string) {
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw Error('Sign-in failed. Check the email, password and account confirmation.')
  try {
    return await loadLedger()
  } catch (e) {
    await signOut()
    throw e
  }
}

export async function loadLedger() {
  const { data, error } = await client.from('trip_ledger').select(fields).eq('id',1).abortSignal(AbortSignal.timeout(15000)).maybeSingle()
  if (error) throw Error('Unable to refresh the ledger. Check your connection and sign in again if necessary.')
  return parse(data)
}

export async function saveLedger({ costs, revision }: Ledger) {
  const { data, error } = await client.from('trip_ledger').update({ costs }).eq('id',1).eq('revision',revision)
    .select(fields).abortSignal(AbortSignal.timeout(15000)).maybeSingle()
  if (error) throw Error('Changes are still unsaved. Check your connection and retry.')
  if (!data) throw Error('Another device saved changes. Copy your breakdown, then reload the saved version before editing.')
  return parse(data)
}
