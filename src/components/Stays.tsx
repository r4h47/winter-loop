import { Clock, Coffee, ExternalLink, MapPin } from 'lucide-react'
import { hotel, mapsUrl, storm, stormUrl, roads, type Depart, type Stop } from '../data/trip'
import { GROUP, toCents, type CostState } from '../lib/costs'
import { usd } from '../lib/money'
import { Conditions } from './Conditions'
import { Photo } from './Photo'
import { TripCard } from './TripCard'

type Props = { costs: CostState; depart: Depart; stops: Stop[] }

export function Stays({ costs, depart, stops }: Props) {
  const amount = toCents(costs.amounts.motel) / 100
  return (
    <section id="stays" className="section" aria-labelledby="stays-h" tabIndex={-1}>
      <div className="wrap">
        <h2 id="stays-h">Stays & Logistics</h2>
        <p className="lede">One night in Latham for five adults. One room confirmed for December 28–29.</p>
        <div className="motels">
          <div className="motel">
            <h3 className="motel-name">{hotel.name}</h3>
            <ul className="facts">
              <li><MapPin size={16} aria-hidden="true" /><span>{hotel.address}</span></li>
              <li><Coffee size={16} aria-hidden="true" /><span>Free hot breakfast, parking and Wi-Fi</span></li>
            </ul>
            <a className="text-btn" href={mapsUrl(hotel.address)} target="_blank" rel="noreferrer">Google Maps<ExternalLink size={16} aria-hidden="true" /></a>
          </div>
          <div className="motel num">
            <h3 className="motel-name">Arrival & departure</h3>
            <ul className="facts">
              <li><Clock size={16} aria-hidden="true" /><span>{hotel.checkIn}</span></li>
              <li>Expect to arrive at 5:15 PM. Call ahead after 9 PM.</li>
            </ul>
            <a className="text-btn" href="tel:+15187836161">Call {hotel.phone}</a>
          </div>
          <div className="motel num">
            <h3 className="motel-name">Payment & deposit</h3>
            <p className="price"><b>{usd(amount)} {costs.hotelPaid ? 'paid' : 'estimate'}</b> · {usd(amount / GROUP)} each</p>
            <p className="motel-note">Taxes and XCover included. Bring a credit card for the separate $50 refundable deposit. Allow up to 14 days for the return.</p>
            <a className="text-btn" href="#costs">View cost split</a>
          </div>
        </div>
        <div className="roads">
          <h3>Winter Road Conditions</h3>
          <ul className="chips">
            {roads.map(([l, area, u]) => <li key={u}><a className="chip" href={u} target="_blank" rel="noreferrer">{l}<span className="road-area">{area}</span><ExternalLink size={16} aria-hidden="true" /><span className="sr">, opens in a new tab</span></a></li>)}
          </ul>
        </div>
        <Conditions depart={depart} />
        <TripCard stops={stops} depart={depart} />
        <div className="logistics">
          <Photo name="monument" alt="The Bennington Battle Monument above autumn trees and the Green Mountain foothills" sizes="(min-width: 1128px) 500px, calc(100vw - 48px)" />
          <dl>
            <div><dt>Tuesday breakfast</dt><dd>Check out at 6 AM. The buffet starts at 6:30 AM, so ask about takeaway or pack breakfast on Monday.</dd></div>
            <div><dt>Travel protection</dt><dd className="num">XCover runs December 28–29. Keep the policy and booking confirmation offline.Check the policy for cancellation, delay and baggage limits.</dd></div>
            <div><dt>Winter driving</dt><dd>{storm} <a className="text-btn" href={stormUrl} target="_blank" rel="noreferrer">Storm directions<ExternalLink size={16} aria-hidden="true" /></a></dd></div>
            <div><dt>Driver changes</dt><dd>Tuesday includes about 13½ hours behind the wheel. Rotate drivers, take breaks and allow for a later return if needed.</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
