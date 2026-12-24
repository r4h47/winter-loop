import { hotel, costRows, stops, totals, type CostId } from '../data/trip'
import { settleBalances } from './money'

export type Receipt = { id: string; label: string; amount: string; payer: number; shared: boolean[] }
export type CostState = {
  hotelPaid: boolean
  people: number
  names: string[]
  amounts: Record<CostId, string>
  payers: Record<CostId, number>
  shared: Record<CostId, boolean[]>
  receipts: Receipt[]
  mode: 'plan' | 'actual'
}
export type Level = 'low' | 'mid' | 'high'
export const MAX = 6
export const roster = ['Rahat', 'Tashin', 'Tansir', 'Forhad', 'Opu']
export const GROUP = roster.length
const placeholder = (i: number) => `Traveler ${i + 1}`
export const levels: [Level, string][] = [['low', 'Plan Low'], ['mid', 'Midpoint'], ['high', 'Plan High']]

/** The original fuel range was for a 770-mile loop. Hotel and other costs are fixed. */
export const bounds = (id: CostId, miles: number) => {
  const r = costRows.find((x) => x.id === id)!
  if (id !== 'gas') return r
  return { low: Math.round(r.low * miles / 770), high: Math.round(r.high * miles / 770) }
}
export const planRange = (miles: number, room: string) =>
  costRows.reduce((a, r) => { const b = bounds(r.id, miles); return { low: a.low + b.low, high: a.high + b.high } }, { low: toCents(room) / 100 - hotel.estimate, high: toCents(room) / 100 - hotel.estimate })

const perRow = <T,>(f: (id: CostId) => T) => Object.fromEntries(costRows.map((r) => [r.id, f(r.id)])) as Record<CostId, T>

export const preset = (l: Level, miles: number, room = String(hotel.estimate)) =>
  perRow((id) => { if (id === 'motel') return room; const b = bounds(id, miles); return String(l === 'mid' ? (b.low + b.high) / 2 : b[l]) })

const everyone = () => Array.from({ length: MAX }, () => true)

export const defaultCosts: CostState = {
  hotelPaid: false,
  people: GROUP,
  names: Array.from({ length: MAX }, (_, i) => roster[i] ?? placeholder(i)),
  amounts: preset('high', Math.round(totals(stops).miles)),
  payers: { motel: -1, gas: 1, tolls: 2, activities: 3, food: 4 },
  shared: perRow(everyone),
  receipts: [],
  mode: 'plan',
}

const bools = (v: unknown): v is boolean[] => Array.isArray(v) && v.length === MAX && v.every((x) => typeof x === 'boolean')
const seat = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < MAX

/** Accepts saved or shared data from any version of the site; returns null when it is unusable. */
export function readCosts(v: unknown): CostState | null {
  if (typeof v !== 'object' || v === null) return null
  const c = v as Partial<CostState>
  if (!Number.isInteger(c.people) || c.people! < 1 || c.people! > MAX) return null
  if (!Array.isArray(c.names) || c.names.length !== MAX || !c.names.every((n) => typeof n === 'string')) return null
  // Older links can bring a two-room estimate. Keep the roster and actual receipts.
  if (c.amounts && 'skating' in c.amounts && c.amounts.activities === undefined) {
    const level = c.amounts.food === '150' ? 'low' : c.amounts.food === '175' ? 'mid' : 'high'
    return readCosts({ ...c, amounts: preset(level, Math.round(totals(stops).miles)), payers: defaultCosts.payers, shared: defaultCosts.shared })
  }
  if (!costRows.every((r) => typeof c.amounts?.[r.id] === 'string' && (seat(c.payers?.[r.id]) || (r.id === 'motel' && c.payers?.motel === -1)))) return null
  return {
    hotelPaid: c.hotelPaid === true,
    people: c.people!,
    names: c.names.map((n, i) => (n === placeholder(i) ? (roster[i] ?? n) : n.slice(0, 24))),
    amounts: perRow((id) => c.amounts![id].slice(0, 10)),
    payers: perRow((id) => c.payers![id]),
    shared: perRow((id) => (bools(c.shared?.[id]) ? c.shared![id] : everyone())),
    receipts: (Array.isArray(c.receipts) ? c.receipts : [])
      .filter((r) => r && typeof r.id === 'string' && typeof r.label === 'string' && typeof r.amount === 'string' && seat(r.payer) && bools(r.shared))
      .slice(0, 60),
    mode: c.mode === 'actual' ? 'actual' : 'plan',
  }
}
export const isCosts = (v: unknown): v is CostState => readCosts(v) !== null

export const toCents = (s: string) => {
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? Math.round(Math.min(n, 99999) * 100) : 0
}

export const name = (c: CostState, i: number) => c.names[i].trim() || roster[i] || placeholder(i)

export const sharers = (shared: boolean[], people: number) => {
  const on = shared.slice(0, people).flatMap((x, i) => (x ? [i] : []))
  return on.length ? on : Array.from({ length: people }, (_, i) => i)
}

/** Splits every item among the people who shared it, in whole cents. */
export function tally(c: CostState) {
  const items = costRows.filter(r => c.mode === 'plan' || r.id === 'motel').map((r) => ({ label: r.label as string, cents: c.mode === 'actual' && !c.hotelPaid ? 0 : toCents(c.amounts[r.id]), payer: c.payers[r.id], shared: c.shared[r.id] }))
  if (c.mode === 'actual') items.push(...c.receipts.map((r) => ({ label: r.label, cents: toCents(r.amount), payer: r.payer, shared: r.shared })))
  const owes = Array.from({ length: c.people }, () => 0)
  const paid = Array.from({ length: c.people }, () => 0)
  const rows = items.map((x, n) => {
    const payer = Math.min(x.payer, c.people - 1)
    const who = sharers(x.shared, c.people)
    const base = Math.floor(x.cents / who.length)
    const extra = x.cents - base * who.length
    who.forEach((p, k) => { owes[p] += base + ((k + n) % who.length < extra ? 1 : 0) })
    if (payer >= 0) paid[payer] += x.cents
    return { ...x, payer, who }
  })
  const pending = rows.some(r => r.cents && r.payer < 0)
  return { rows, owes, pending, total: owes.reduce((a, b) => a + b, 0), moves: pending ? [] : settleBalances(paid.map((p, i) => p - owes[i])) }
}
