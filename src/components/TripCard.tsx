import { useState } from 'react'
import { Check, Download, Printer } from 'lucide-react'
import { guides } from '../data/guides'
import { departures, stayMinutes, duration, legInfo, hotel, storm, type Depart, type Stop } from '../data/trip'
import { download } from '../lib/ics'
import { offlineReady } from '../lib/offline'

function lines(stops: Stop[], depart: Depart) {
  const out = ['WINTER LOOP TRIP CARD', departures[depart].short + ', 2026 · Eastern time', '', `${hotel.name}, ${hotel.address}. ${hotel.phone}. ${hotel.checkIn}`]
  for (const day of [1, 2]) {
    out.push('', `DAY ${day}: ${day === 1 ? departures[depart].start : departures[depart].end}`)
    for (const s of stops.filter((x) => x.day === day)) {
      out.push(`${s.time}${s.until !== s.time ? ` to ${s.until}` : ''}  ${s.title}`, `  ${s.query}`)
      if (s.leg) out.push(`  ${s.leg.label}, leaving ${s.leg.leave}, ${s.leg.road}, ${duration(legInfo(s.leg).minutes)}`)
      if (stayMinutes(s)) out.push('  Visit · ' + duration(stayMinutes(s)))
      out.push(`  ${s.text}`)
      for (const [minutes, detail] of guides[s.id]?.steps ?? []) out.push(`  ${minutes} min · ${detail}`)
      if (s.booking) out.push(`  ${s.booking}`)
    }
  }
  out.push('', 'Return via Brattleboro and Keene on VT-9 and NH-9.', storm, 'Roads: mass511.com, 511ny.org, newengland511.org')
  return out.map((x) => x.replaceAll('‑', '-').replaceAll(' ', ' '))
}

export function TripCard({ stops, depart }: { stops: Stop[]; depart: Depart }) {
  const [saved, setSaved] = useState(false)
  const text = lines(stops, depart)
  return (
    <>
      <div className="roads trip-card-bar">
        <div>
          <h3>Offline Trip Card</h3>
          <p className="muted">{offlineReady ? 'After one visit, this page also opens without signal.' : 'Save a copy before you lose signal.'}</p>
        </div>
        <div className="btns">
          <button type="button" className="btn-secondary btn-mid" onClick={() => { download('winter-loop-trip-card.txt', text.join('\r\n'), 'text/plain;charset=utf-8'); setSaved(true) }}>
            {saved ? <Check size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}{saved ? 'Card Saved' : 'Save Trip Card'}
          </button>
          <button type="button" className="btn-secondary btn-mid" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print Card</button>
        </div>
        <span className="sr" role="status">{saved ? 'Trip card saved' : ''}</span>
      </div>
      <pre className="print-card" aria-hidden="true">{text.join('\n')}</pre>
    </>
  )
}
