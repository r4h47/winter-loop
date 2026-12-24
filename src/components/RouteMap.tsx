import { useEffect, useMemo, useRef, useState } from 'react'
import { ExternalLink, Fuel, Maximize, Minus, Plus } from 'lucide-react'
import map from '../data/map.json'
import { directions, routeParts, duration, legInfo, totals, type Day, type PointKey, type Stop } from '../data/trip'
import { arrange } from '../lib/markers'
import { useCamera } from '../lib/camera'
import { plazaList, project, type Track } from '../lib/plazas'
import type { useLive } from '../lib/location'
import { Photo } from './Photo'
import { PlazaPanel } from './PlazaPanel'

export type View = 'all' | 'day1' | 'day2'
type Props = { stops: Stop[]; view: View; setView: (v: View) => void; selected: string; onSelect: (id: string) => void; onOpen: (id: string) => void; today: Day | null; track: Track | null; setTrack: (t: Track | null) => void; gps: ReturnType<typeof useLive> }

const short: Record<string, string> = { boston: 'Boston', stockbridge: 'Stockbridge', pittsfield: 'Pittsfield', plaza: 'Albany', latham: 'Latham', saratoga: 'Saratoga', placid: 'Mirror Lake', heart: 'Heart Lake', willoughby: 'Willoughby', silk: 'Silk Road', monument: 'Bennington', manchester: 'Manchester' }
/* Southern Quebec, so zooming out does not show the border as a coastline. */
const north45 = project(-72, 44.99)[1]
const views: [View, string][] = [['all', 'Full Route'], ['day1', 'Day 1'], ['day2', 'Day 2']]

export function RouteMap({ stops, view, setView, selected, onSelect, onOpen, today, track, setTrack, gps }: Props) {
  const [picked, setPicked] = useState('')
  const [near, setNear] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { live } = gps
  const me = live.kind === 'on' ? live.at : null
  const road = useMemo(() => plazaList(track ?? view, stops, me, today), [track, view, stops, me, today])

  const inView = (d: Day) => view === 'all' || view === `day${d}`
  const points = useMemo(() => {
    const seen = new Map<PointKey, Stop[]>()
    for (const s of stops) seen.set(s.point, [...(seen.get(s.point) ?? []), s])
    return [...seen.entries()]
  }, [stops])

  // Fit the visible stops to the canvas.
  const fit = useMemo(() => {
    const { w, h } = size
    if (!w) return null
    if (track) {
      // Plaza mode: frame the plazas and you, or just you and the next one.
      const whole = track === 'storm' ? [map.points.placid, map.points.boston] : points.filter(([,ss]) => ss.some(s => track === 'all' || track === `day${s.day}`)).map(([k]) => map.points[k])
      const focus = near && me ? [me, ...(road.next ? [road.next.at] : [])] : [...whole, ...road.list.map((p) => p.at), ...(me && road.onRoute ? [me] : [])]
      const xs = focus.map((p) => p[0])
      const ys = focus.map((p) => p[1])
      const [cx, cy] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
      const spanX = Math.max(90, Math.max(...xs) - Math.min(...xs))
      const spanY = Math.max(90, Math.max(...ys) - Math.min(...ys))
      const k = Math.min((w - (track === 'all' && w < 600 ? 56 : w < 600 ? 110 : 180)) / spanX, (h - 150) / spanY)
      return { k, x: w / 2 - k * cx, y: h / 2 - k * cy }
    }
    const narrow = w < 600
    const keys = points.filter(([, ss]) => ss.some((s) => view === 'all' || view === `day${s.day}`)).map(([k]) => map.points[k])
    const xs = keys.map((p) => p[0])
    const ys = keys.map((p) => p[1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const padL = narrow ? 28 : 64
    const padR = padL
    const padY = narrow ? 36 : 56
    const padB = narrow ? 80 : 92
    const k = Math.min((w - padL - padR) / (x1 - x0), (h - padY - padB) / (y1 - y0))
    return { k, x: padL + (w - padL - padR - k * (x1 - x0)) / 2 - k * x0, y: padY + (h - padY - padB - k * (y1 - y0)) / 2 - k * y0 }
  }, [size, view, points, road, near, me, track])

  const cam = useCamera(box, fit, size, `${view}|${track}|${near}`, road.list.find((p) => track && p.id === picked)?.at ?? (track ? (me ?? road.list[0]?.at) : undefined) ?? map.points[stops.find((s) => s.id === selected)?.point ?? 'stockbridge'])
  const t = cam.frame
  const stopPins = points.flatMap(([key, ss], i) => {
    const stop = ss.find(s => s.id === selected && inView(s.day)) ?? ss.find(s => inView(s.day))
    if (!stop || track) return []
    return [{ key, stop, n: i + 1, label: short[key], at: map.points[key], priority: stop.id === selected ? 5 : ['boston','placid','willoughby','manchester','latham'].includes(key) ? 3 : 2 }]
  })
  const fuelPins = road.list.filter((p, i, list) => list.findIndex(q => q.lon === p.lon && q.lat === p.lat) === i || p.state === 'next' || p.id === picked)
    .filter((p, _, list) => !list.some(q => q !== p && q.lon === p.lon && q.lat === p.lat && (q.id === picked || (p.id !== picked && q.state === 'next'))))
    .map(p => ({ ...p, key: p.id, label: track || p.state === 'next' ? p.name : '', priority: p.id === picked || p.state === 'next' ? 4 : 1 }))
  const pins = t && arrange([...stopPins, ...fuelPins], t, size)
  const move = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)` })
  const list = stops.filter(s => inView(s.day))
  const places = list.filter(s => view !== 'all' || s.id !== 'breakfast').flatMap(s => [...(s.via ?? []), s.query])
  const parts = routeParts(stops, view)
  const legs = stops.flatMap((s) => (s.leg ? s.leg.legs.map((k) => ({ k, day: s.day })) : [])).sort((a, b) => Number(inView(a.day)) - Number(inView(b.day)))
  const sum = totals(stops.filter((s) => inView(s.day)))
  const cur = list.find((s) => s.id === selected) ?? list[1]
  const drawn = track === 'storm' ? [...legs.map((l) => ({ ...l, on: false })), { k: 'storm' as const, day: 1 as Day, on: true }] : legs.map((l) => ({ ...l, on: inView(l.day) }))

  return (
    <section id="map" className="section soft" aria-labelledby="map-h" tabIndex={-1}>
      <div className="wrap">
        <h2 id="map-h">Route Map</h2>
        <div className="toolbar">
          <div className="chips" role="group" aria-label="Map view">
            {views.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={!track && view === v} onClick={() => setView(v)}>{l}</button>)}
            <button type="button" className="chip chip-icon" aria-pressed={!!track} onClick={() => setTrack(track ? null : view)}><Fuel size={16} aria-hidden="true" />Service Plazas</button>
          </div>
          {track ? (me && <div className="chips" role="group" aria-label="Plaza map zoom">{([[false, 'All Plazas'], [true, 'Near Me']] as const).map(([v, l]) => <button key={l} type="button" className="chip" aria-pressed={near === v} onClick={() => setNear(v)}>{l}</button>)}</div>) : <p className="map-sum num" aria-live="polite"><b>{Math.round(sum.miles)}&nbsp;miles</b>, about {duration(sum.minutes)} of driving</p>}
        </div>
        <div className="map-grid">
          <div>
            <div className="map-frame">
            <div className="map-canvas" ref={box} role="group" tabIndex={0} aria-label={`${track ? 'Service plazas' : 'Stops and service plazas'} on the route. Arrow keys move the map, plus and minus zoom.`} data-drag={cam.dragging || undefined} data-zoomed={cam.z > 1 || undefined} {...cam.handlers}>
              <svg width="100%" height="100%" aria-hidden="true" focusable="false">
                {t && (
                  <g className="map-g" style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.k})` }}>
                    <rect x={-1800} y={-1500} width={5000} height={1500 + north45} className="m-land" />
                    <path d={map.land} className="m-land" />
                    <path d={map.borders} className="m-border" />
                    {drawn.map((l) => <path key={l.k} d={map.legs[l.k].d} className={`m-leg d${l.day}${l.on ? '' : ' off'}`} />)}
                  </g>
                )}
                {pins && [...pins].map(([id, p]) => <line key={id} x1={p.ox} y1={p.oy} x2={p.x} y2={p.y} stroke="var(--muted)" />)}
              </svg>
              {pins && fuelPins.map(p => {
                const pin = pins.get(p.key)
                if (!pin) return null
                return (
                  <button key={p.id} type="button" className={`pin plaza small ${pin.side}`} style={move(pin.x, pin.y)} data-state={p.state} aria-label={p.name + (p.state === 'next' ? ', next ahead' : '')} aria-pressed={picked === p.id} onClick={() => {
                    setPicked(p.id)
                    if (!track) setTrack(view)
                  }}>
                    <span className="dot"><Fuel size={14} aria-hidden="true" /></span>{pin.side && <span className="pin-label">{p.name}</span>}
                  </button>
                )
              })}
              {t && track && me && <span className="me" style={move(me[0] * t.k + t.x, me[1] * t.k + t.y)} role="img" aria-label="You are here"><i /></span>}
              {pins && stopPins.map(p => {
                const pin = pins.get(p.key)
                if (!pin) return null
                return (
                  <button key={p.key} type="button" className={`pin ${pin.side}`} style={move(pin.x, pin.y)} data-day={p.stop.day} aria-pressed={p.stop.id === cur.id} onClick={() => onSelect(p.stop.id)}>
                    <span className="dot num">{p.n}</span>{' '}<span className={pin.side ? 'pin-label' : 'sr'}>{p.label}</span><span className="sr">, {p.stop.title}, Day {p.stop.day}</span>
                  </button>
                )
              })}
            </div>
            <div className="zoom" role="group" aria-label="Map zoom">
              <button type="button" aria-label="Zoom in" disabled={!cam.canIn} onClick={() => cam.step(1.6)}><Plus size={20} aria-hidden="true" /></button>
              <button type="button" aria-label="Zoom out" disabled={!cam.canOut} onClick={() => cam.step(1 / 1.6)}><Minus size={20} aria-hidden="true" /></button>
              <button type="button" aria-label="Reset map view" disabled={!cam.moved} onClick={cam.reset}><Maximize size={18} aria-hidden="true" /></button>
            </div>
            </div>
            <p className="legend" hidden={track === 'storm'}>
              {[1, 2].map((d) => <span key={d}><svg width="32" height="6" aria-hidden="true"><line x1="3" y1="3" x2="29" y2="3" className={`m-leg d${d}`} /></svg>Day {d}</span>)}
              <span><Fuel size={16} aria-hidden="true" />Service plaza</span>
            </p>
          </div>
          {track ? (
            <PlazaPanel track={track} setTrack={(x) => { setPicked(''); setTrack(x) }} {...road} live={live} start={gps.start} stop={() => { setNear(false); gps.stop() }} picked={picked} onPick={setPicked} />
          ) : <div className="map-side" aria-live="polite">
            <label className="stop-picker">Selected stop
              <select name="map-stop" value={cur.id} onChange={e => onSelect(e.target.value)}>
                {list.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </label>
            {cur.photo && <Photo name={cur.photo.name} alt={cur.photo.alt} sizes="(min-width: 1128px) 360px, calc(100vw - 48px)" />}
            <p className="num muted">Day {cur.day}, {cur.time}{cur.until !== cur.time && ` to ${cur.until}`}</p>
            <h3>{cur.title}</h3>
            <p>{cur.where}</p>
            {cur.leg && <p className="num">{Math.round(legInfo(cur.leg).miles)}&nbsp;miles, {duration(legInfo(cur.leg).minutes)}</p>}
            <div className="btns">
              <button type="button" className="btn-primary" onClick={() => onOpen(cur.id)}>Open in Itinerary</button>
              <a className="btn-secondary" href={directions(places)} target="_blank" rel="noreferrer">Open in Google Maps<ExternalLink size={16} aria-hidden="true" /><span className="sr">: {views.find(([v]) => v === view)?.[1]} directions, opens in a new tab</span></a>
            </div>
            <details className="map-parts">
              <summary>Directions in shorter sections</summary>
              <p className="muted">Google Maps can drop stops on long routes. Open these sections in order to keep every waypoint.</p>
              {parts.map(p => <a className="text-btn" key={p.label} href={p.url} target="_blank" rel="noreferrer">{p.label}<ExternalLink size={16} aria-hidden="true" /></a>)}
            </details>
          </div>}
        </div>
      </div>
    </section>
  )
}
