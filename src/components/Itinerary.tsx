import { useState, useRef, type KeyboardEvent } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Camera, Car, ExternalLink, MapPin, Ticket } from 'lucide-react'
import { guides } from '../data/guides'
import { blocks, stayMinutes, buffer, departures, duration, legInfo, mapsUrl, type Block, type Day, type Depart, type Stop } from '../data/trip'
import { Photo } from './Photo'

type Props = {
  stops: Stop[]
  day: Day
  setDay: (d: Day) => void
  block: Block | 'All'
  setBlock: (b: Block | 'All') => void
  depart: Depart
  selected: string
  onShowMap: (id: string) => void
}

export function Itinerary({ stops, day, setDay, block, setBlock, depart, selected, onShowMap }: Props) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent) => {
    const next = e.key === 'ArrowRight' || e.key === 'End' ? 2 : e.key === 'ArrowLeft' || e.key === 'Home' ? 1 : null
    if (!next) return
    e.preventDefault()
    setDay(next)
    tabs.current[next - 1]?.focus()
  }
  const list = stops.filter((s) => s.day === day)
  const shown = blocks.filter((b) => block === 'All' || b === block)

  return (
    <section id="itinerary" className="section" aria-labelledby="itinerary-h" tabIndex={-1}>
      <div className="wrap">
        <h2 id="itinerary-h">Day-by-Day Itinerary</h2>
        <div className="toolbar">
          <div role="tablist" aria-label="Trip day" className="tabs" onKeyDown={onKey}>
            {([1, 2] as Day[]).map((d) => (
              <button key={d} ref={(el) => { tabs.current[d - 1] = el }} type="button" role="tab" id={`tab-${d}`} aria-selected={day === d} aria-controls="day-panel" tabIndex={day === d ? 0 : -1} onClick={() => setDay(d)}>
                <b>Day {d}</b>
                <span className="num">{d === 1 ? departures[depart].start : departures[depart].end}</span>
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Filter by time of day">
            {(['All', ...blocks] as const).map((b) => (
              <button key={b} type="button" className="chip" aria-pressed={block === b} onClick={() => setBlock(b)}>{b === 'All' ? 'All Day' : b}</button>
            ))}
          </div>
        </div>
        <div id="day-panel" role="tabpanel" aria-labelledby={`tab-${day}`} tabIndex={0} className="day">
          {day === 2 && <p className="lede num">Leave Latham at 6 AM. Allow over four hours from Heart Lake to Lake Willoughby via Crown Point. Expect Boston around 11 PM, an hour later than the original target, before extra stops or snow delays.</p>}
          {shown.map((b) => {
            const items = list.filter((s) => s.block === b)
            if (!items.length) return null
            return (
              <div className="block" key={b}>
                <h3>{b}</h3>
                <ol>{items.map((s) => <StopRow key={s.id} stop={s} on={selected === s.id} onShowMap={onShowMap} />)}</ol>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function StopRow({ stop: s, on, onShowMap }: { stop: Stop; on: boolean; onShowMap: (id: string) => void }) {
  const guide = guides[s.id]
  const [slide, setSlide] = useState(0)
  const photos = s.photo ? [s.photo, ...(guide?.photos ?? []).map(([name, alt]) => ({name,alt}))] : []
  const info = s.leg && legInfo(s.leg)
  return (
    <li className={`stop${s.photo ? ' has-photo' : ''}`} id={`stop-${s.id}`} tabIndex={-1} data-on={on || undefined}>
      <p className="num stop-time"><time>{s.time.replace(' ', ' ')}</time><small>{s.until !== s.time ? `to ${s.until.replace(' ', ' ')}` : s.id === 'home' ? 'arrive' : 'depart'}</small>{stayMinutes(s) > 0 && <small className="visit-time">{duration(stayMinutes(s))}</small>}</p>
      <div className="stop-main">
        {s.leg && info && (
          <p className="leg">
            <Car size={16} aria-hidden="true" />
            <span><b>{s.leg.label}, leaving {s.leg.leave?.replace(' ', '\u00a0')}</b>, {s.leg.road}. <span className="num">{Math.round(info.miles)}&nbsp;mi, {duration(info.minutes)} drive{buffer(s) > 0 ? `, ${duration(buffer(s))} spare` : ', no spare time'}.</span></span>
          </p>
        )}
        <h4>{s.title}<em className="badge status num">{s.status}</em></h4>
        <p className="stop-text">{s.text}</p>
        {(s.booking || s.tip) && (
          <dl className="notes">
            {s.booking && <div><dt><Ticket size={16} aria-hidden="true" /><span>Before You Go</span></dt><dd>{s.booking}</dd></div>}
            {s.tip && <div><dt><Camera size={16} aria-hidden="true" /><span>Local Tip</span></dt><dd>{s.tip}</dd></div>}
          </dl>
        )}
        {guide && <details className="guide">
          <summary><ChevronDown size={16} aria-hidden="true" />What to see & do<span className="sr"> at {s.title}</span></summary>
          <dl>{guide.steps.map(([minutes, text]) => <div key={text}><dt className="num">{minutes} min</dt><dd>{text}</dd></div>)}</dl>
          {s.id === 'latham' && <p className="muted num">Overnight in Latham · 12 hr 45 min from arrival to checkout.</p>}
          {guide.nearby && <a className="text-btn" href={mapsUrl(guide.nearby[1])} target="_blank" rel="noreferrer">{guide.nearby[0]} <MapPin size={16} aria-hidden="true" /></a>}
          {guide.more && <a className="text-btn" href={guide.more[1]} target="_blank" rel="noreferrer">{guide.more[0]} <ExternalLink size={16} aria-hidden="true" /></a>}
        </details>}
        <p className="stop-links">
          <button type="button" className="text-btn" onClick={() => onShowMap(s.id)}><MapPin size={16} aria-hidden="true" />Show on Map<span className="sr">: {s.title}</span></button>
          <a className="text-btn" href={mapsUrl(s.query)} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden="true" />Google Maps<span className="sr">: {s.title}, opens in a new tab</span></a>
          {s.links?.map(([l, u]) => <a key={u} className="text-btn" href={u} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden="true" />{l}<span className="sr">, opens in a new tab</span></a>)}
        </p>
      </div>
      {s.photo && <div className="stop-photo">
        <Photo {...photos[slide]} sizes="(min-width: 1128px) 340px, (min-width: 744px) 220px, calc(100vw - 48px)" />
        {photos.length > 1 && <div className="gallery">
          <button className="icon-btn outline" type="button" aria-label={'Previous photo of ' + s.title} onClick={() => setSlide((slide+photos.length-1)%photos.length)}><ChevronLeft size={16} aria-hidden="true" /></button>
          <span className="num muted" aria-live="polite">{slide + 1} / {photos.length} · {photos[slide].alt}</span>
          <button className="icon-btn outline" type="button" aria-label={'Next photo of ' + s.title} onClick={() => setSlide((slide+1)%photos.length)}><ChevronRight size={16} aria-hidden="true" /></button>
        </div>}
      </div>}
    </li>
  )
}
