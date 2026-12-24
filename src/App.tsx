import { useEffect, useMemo, useState } from 'react'
import { CalendarMenu } from './components/CalendarMenu'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { TripDay } from './components/TripDay'
import { Itinerary } from './components/Itinerary'
import { RouteMap, type View } from './components/RouteMap'
import { Stays } from './components/Stays'
import { Packing } from './components/Packing'
import type { Ledger } from './lib/ledger'
import { Costs } from './components/Costs'
import { stops, blocks, credits, totals, type Block, type Day, type Depart } from './data/trip'
import { defaultCosts, GROUP, isCosts, planRange, readCosts } from './lib/costs'
import { planFromHash, planLink } from './lib/share'
import './lib/offline'
import { usd } from './lib/money'
import { tripDayToday } from './lib/clock'
import { useLive } from './lib/location'
import type { Track } from './lib/plazas'
import { scrollToId, useStored } from './lib/hooks'

type Ui = { track: Track | null; day: Day; block: Block | 'All'; stop: string; view: View; depart: Depart }

const initial = (): Ui => {
  const q = new URLSearchParams(location.search)
  const view = q.get('view')
  const track = q.get('plazas')
  return {
    track: track === 'all' || track === 'day1' || track === 'day2' || track === 'storm' ? track : null,
    day: q.get('day') === '2' ? 2 : 1,
    block: blocks.find((b) => b === q.get('time')) ?? 'All',
    stop: stops.find((s) => s.id === q.get('stop'))?.id ?? 'stockbridge',
    view: view === 'day1' || view === 'day2' ? view : 'all',
    depart: '28',
  }
}

export default function App() {
  const [ui, setUi] = useState(initial)
  const [stored, setCosts] = useStored('winter-loop:costs', defaultCosts, isCosts)
  const costs = useMemo(() => readCosts(stored) ?? defaultCosts, [stored])
  const [ledger, setLedger] = useState<Ledger | null>(null)
  const [dirty, setDirty] = useState(false)
  const shownCosts = ledger?.costs ?? costs
  const [incoming, setIncoming] = useState<ReturnType<typeof planFromHash>>(null)
  const patch = (p: Partial<Ui>) => setUi((u) => ({ ...u, ...p }))

  const route = totals(stops)
  const miles = Math.round(route.miles)
  const range = planRange(miles, shownCosts.amounts.motel)
  const price = `${usd(Math.round(range.low / GROUP))}–${usd(Math.round(range.high / GROUP))}`
  useEffect(() => { if (stored.amounts.activities === undefined) setCosts(costs) }, [stored, costs, setCosts])

  useEffect(() => {
    const q = new URLSearchParams()
    if (new URLSearchParams(location.search).get('editor') === '1') q.set('editor', '1')
    if (ui.day === 2) q.set('day', '2')
    if (ui.block !== 'All') q.set('time', ui.block)
    if (ui.view !== 'all') q.set('view', ui.view)
    if (ui.track) q.set('plazas', ui.track)
    if (ui.stop !== 'stockbridge') q.set('stop', ui.stop)
    const s = q.toString()
    history.replaceState(null, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`)
  }, [ui])

  const gps = useLive()
  const setDay = (day: Day) => {
    gps.stop()
    patch({ day, track: null, view: `day${day}`, stop: stops.find((s) => s.id === ui.stop)?.day === day ? ui.stop : stops.find((s) => s.day === day && s.leg)!.id })
  }
  const setView = (view: View) => {
    patch({ track: null })
    if (view === 'all') { gps.stop(); patch({ view }) }
    else setDay(view === 'day1' ? 1 : 2)
  }
  const select = (id: string) => {
    const s = stops.find((x) => x.id === id)
    if (s) patch({ stop: id, day: s.day, view: ui.view === 'all' ? 'all' : `day${s.day}` })
  }
  const open = (id: string) => {
    const s = stops.find((x) => x.id === id)
    if (!s) return
    patch({ stop: id, day: s.day, block: 'All' })
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(`stop-${id}`)))
  }
  const showMap = (id: string) => {
    const s = stops.find((x) => x.id === id)
    gps.stop()
    if (s) patch({ stop: id, view: `day${s.day}`, track: null })
    scrollToId('map')
  }
  const setTrack = (track: Track | null) => {
    if (!track) gps.stop()
    patch(track ? { track, view: track === 'all' ? 'all' : track === 'day1' ? 'day1' : 'day2' } : { track })
  }
  const showPlazas = (day: Day) => {
    setTrack(`day${day}`)
    gps.start()
    scrollToId('map')
  }
  const hotelAmount = incoming && 'hotelCents' in incoming ? (incoming.hotelCents / 100).toFixed(2) : null
  const closeIncoming = () => {
    setIncoming(null)
    history.replaceState(null, '', location.pathname + location.search)
  }
  useEffect(() => {
    const onHash = () => {
      const plan = planFromHash()
      if (plan && 'hotelCents' in plan) {
        const motel = (plan.hotelCents / 100).toFixed(2)
        if (!costs.hotelPaid || costs.amounts.motel === motel) {
          setCosts({ ...costs, hotelPaid: true, amounts: { ...costs.amounts, motel } })
          closeIncoming()
          return
        }
      }
      setIncoming(plan)
    }
    onHash()
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [costs, setCosts])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav link={() => ledger ? location.origin + location.pathname : planLink({ costs })} calendar={<CalendarMenu stops={stops} depart={ui.depart} />} />
      {!ledger && incoming && (
        <div className="incoming" role="region" aria-label="Shared plan">
          <div className="wrap">
            <p>{hotelAmount ? `Replace the saved hotel cost with ${hotelAmount}? Other expenses will stay the same.` : 'Loading this shared plan replaces the costs saved in this browser.'}</p>
            <div className="btns">
              <button type="button" className="btn-primary btn-mid" onClick={() => { setCosts('costs' in incoming ? incoming.costs : { ...costs, hotelPaid: true, amounts: { ...costs.amounts, motel: hotelAmount! } }); closeIncoming() }}>Load Shared Plan</button>
              <button type="button" className="btn-secondary btn-mid" onClick={closeIncoming}>Keep Mine</button>
            </div>
          </div>
        </div>
      )}
      <main id="main" tabIndex={-1}>
        <Hero depart={ui.depart} miles={miles} price={price} />
        <TripDay onPlazas={showPlazas} stops={stops} depart={ui.depart} />
        <Itinerary stops={stops} day={ui.day} setDay={setDay} block={ui.block} setBlock={(block) => patch({ block })} depart={ui.depart} selected={ui.stop} onShowMap={showMap} />
        <RouteMap stops={stops} view={ui.view} setView={setView} selected={ui.stop} onSelect={select} onOpen={open} track={ui.track} setTrack={setTrack} today={tripDayToday(ui.depart)} gps={gps} />
        <Stays costs={shownCosts} depart={ui.depart} stops={stops} />
        <Packing />
        <Costs key={ledger ? 'hosted' : 'guest'} costs={shownCosts} ledger={ledger} dirty={dirty}
          onLoad={row => { setLedger(row); setDirty(false) }}
          setCosts={ledger ? update => {
            setDirty(true)
            setLedger(row => row && { ...row, costs: update(row.costs) })
          } : setCosts} miles={miles} />
      </main>
      <footer className="footer">
        <div className="wrap">
          <p>Check road conditions and opening hours before departure. Drive times exclude traffic, snow and rest breaks. Some photographs show the stops in other seasons.</p>
          <p className="credits">Photos, cropped, via Wikimedia Commons: {credits.map(([t, a, l, f], i) => <span key={t}>{i > 0 && '; '}<a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replaceAll(' ', '_'))}`} target="_blank" rel="noreferrer">{t}</a> by {a}, {l}</span>)}. Routes © OpenStreetMap contributors, via Valhalla. State lines from the U.S. Census Bureau. Forecast by Open-Meteo. Prayer times by AlAdhan.</p>
        </div>
      </footer>
    </>
  )
}
