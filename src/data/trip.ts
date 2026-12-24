import map from './map.json'

export type Day = 1 | 2
export type Block = 'Morning' | 'Afternoon' | 'Evening'
export type Depart = '28'
export type LegKey = keyof typeof map.legs
export type PointKey = keyof typeof map.points

export type Leg = { label: string; road: string; leave?: string; legs: LegKey[] }

export type Stop = {
  id: string
  day: Day
  block: Block
  time: string
  until: string
  status: string
  title: string
  where: string
  point: PointKey
  query: string
  text: string
  leg?: Leg
  booking?: string
  tip?: string
  photo?: { name: string; alt: string }
  via?: string[]
  links?: [string, string][]
}

export const blocks: Block[] = ['Morning', 'Afternoon', 'Evening']

function dates(a: string, b: string) {
  const days = [new Date(`${a}T06:00:00-05:00`), new Date(`${b}T06:00:00-05:00`)] as const
  const timeZone = 'America/New_York'
  const short = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone })
  const wd = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone })
  const full = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone })
  return { days, iso: [a, b], start: full.format(days[0]), end: full.format(days[1]), short: `${wd.format(days[0])}–${wd.format(days[1])}, ${short.formatRange(days[0], days[1])}` }
}

export const departures: Record<Depart, ReturnType<typeof dates>> = {
  '28': dates('2026-12-28', '2026-12-29'),
}

export const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
export const hotel = {
  name: 'Holiday Inn Express & Suites Albany North – Latham',
  address: '400 Old Loudon Road, Latham, NY 12110',
  phone: '518-783-6161',
  checkIn: 'Check in after 3 PM Monday. Check out by 11 AM Tuesday.',
  estimate: 140,
}
export const storm = 'If heavy snow threatens northern Vermont, skip the crossing. Check NY‑73 and take I‑87 South and I‑90 East from Lake Placid to Boston when roads permit.'
export const stormUrl = 'https://www.google.com/maps/dir/?api=1&origin=Lake+Placid+NY&destination=Boston+MA&waypoints=Queensbury+NY%7CAlbany+NY%7CLee+MA&travelmode=driving'
export const stops: Stop[] = [
  {
    id: 'boston', day: 1, block: 'Morning', time: '6:00 AM', until: '6:00 AM', status: 'I‑90 West', title: 'Leave Boston', where: 'Boston, MA', point: 'boston',
    photo: { name: 'boston', alt: 'Boston’s Back Bay reflected in the Charles River' },
    query: 'Boston, MA',
    text: 'Take the Mass Pike west to Exit 10 in Lee. Pack breakfast, water and fruit for the five of you.',
    booking: 'Check the E‑ZPass transponder and download maps for the Adirondacks and Northeast Kingdom.',
  },
  {
    id: 'stockbridge', day: 1, block: 'Morning', time: '8:30 AM', until: '9:00 AM', status: 'Outdoors', title: 'Stockbridge Main Street', where: 'Stockbridge, MA', point: 'stockbridge',
    query: '36 Main St, Stockbridge, MA 01262',
    text: 'Walk past the Red Lion Inn and the 19th-century storefronts. Look back down Main Street for a view of the hills behind the village.',
    leg: { label: 'From Boston', road: 'I‑90 West and MA‑102', legs: ['boston-stockbridge'] },
    photo: { name: 'red-lion', alt: 'The white clapboard Red Lion Inn in Stockbridge' },
  },
  {
    id: 'pittsfield', day: 1, block: 'Morning', time: '9:30 AM', until: '12:30 PM', status: 'Check hours', title: 'Onota Lake & halal lunch', where: 'Pittsfield, MA', point: 'pittsfield',
    photo: { name: 'pittsfield', alt: 'The sundial and paths in Park Square, Pittsfield' },
    query: 'Burbank Park, Onota Lake, Pittsfield, MA',
    text: 'Walk the shore at Burbank Park or head downtown to Park Square. Around 11 AM, try North Street for a gyro or falafel to go.',
    leg: { label: 'From Stockbridge', road: 'US‑7 North', legs: ['stockbridge-pittsfield'] },
    booking: 'Sofra is closed Mondays. Confirm halal options before ordering. Mint in Lee opens later and adds a detour.',
    links: [['North Street lunch', mapsUrl('halal food North Street Pittsfield MA')], ['Mint in Lee', mapsUrl('Mint Indian Lakeside Dining Lee MA')]],
  },
  {
    id: 'plaza', day: 1, block: 'Afternoon', time: '1:30 PM', until: '2:30 PM', status: 'Museum closed', title: 'Empire State Plaza', where: 'Albany, NY', point: 'plaza',
    query: 'Empire State Plaza Visitor Parking V Lot, Albany, NY',
    text: 'Walk along the reflecting pools for views of the Capitol and The Egg. Warm up in the indoor Concourse. The State Museum closes on Mondays.',
    leg: { label: 'From Pittsfield', road: 'US‑20 and I‑90 West', legs: ['pittsfield-plaza'] },
    booking: 'Follow signs for visitor parking. Allow time for security and check posted rates.',
    photo: { name: 'plaza', alt: 'The Capitol and The Egg at sunset across Empire State Plaza' },
  },
  {
    id: 'saratoga', day: 1, block: 'Afternoon', time: '3:15 PM', until: '4:35 PM', status: 'Outdoors', title: 'Saratoga Springs', where: 'Saratoga Springs, NY', point: 'saratoga',
    query: '268 Broadway, Saratoga Springs, NY 12866',
    text: 'Start in Congress Park at the Spirit of Life pavilion. Follow the stone bridges past the mineral springs, then stroll Broadway as the shops light up.',
    leg: { label: 'From Albany', road: 'I‑787 and I‑87 North', legs: ['plaza-saratoga'] },
    photo: { name: 'congress', alt: 'A columned stone pavilion beside the pond in Congress Park in summer' },
  },
  {
    id: 'latham', day: 1, block: 'Evening', time: '5:15 PM', until: '7:30 PM', status: 'Booked', title: 'Check in & halal dinner', where: 'Latham, NY', point: 'latham',
    query: hotel.address,
    text: 'Check in at the Holiday Inn Express. Try Zaitoon Kitchen for shawarma and naan, Zaffron Kitchen for kebabs, or Albany Halal Grill for a shared rice platter. Check the location and hours before heading out.',
    leg: { label: 'From Saratoga Springs', road: 'I‑87 South', legs: ['saratoga-latham'] },
    booking: 'Bring photo ID and a credit card for the refundable $50 deposit. Call the hotel if arriving after 9 PM.',
    links: [['Zaitoon', 'https://www.zaitoonkitchen518.com/'], ['Zaffron', mapsUrl('Zaffron Kitchen Latham NY')], ['Albany Halal Grill', mapsUrl('Albany Halal Grill NY')]],
  },
  {
    id: 'breakfast', day: 2, block: 'Morning', time: '6:00 AM', until: '6:00 AM', status: 'Early start', title: 'Check out of Latham', where: 'Latham, NY', point: 'latham',
    query: hotel.address,
    text: 'Pack breakfast the night before. The weekday buffet starts at 6:30 AM, after departure. Ask the desk about a takeaway bag.',
    booking: 'Check NY‑73 and VT‑5A before setting out. Fuel up in Latham.',
    links: [['511NY', 'https://511ny.org/'], ['New England 511', 'https://newengland511.org/']],
  },
  {
    id: 'placid', day: 2, block: 'Morning', time: '8:25 AM', until: '9:00 AM', status: 'Outdoors', title: 'Mirror Lake', where: 'Lake Placid, NY', point: 'placid',
    photo: { name: 'mirror', alt: 'View north from the public beach across Mirror Lake' },
    query: 'Mirror Lake Drive, Lake Placid, NY 12946',
    leg: { label: 'From Latham', road: 'I‑87 North to Exit 30, then NY‑73', legs: ['latham-placid'] },
    text: 'Walk the lakeside sidewalk for views of the High Peaks above the lodges. The library at 2471 Main Street is a warm-up option if you stay past 9:30 AM.',
    tip: storm, links: [['Storm return', stormUrl]],
  },
  {
    id: 'heart', day: 2, block: 'Morning', time: '9:20 AM', until: '9:45 AM', status: 'Check access', title: 'Heart Lake & Adirondak Loj', where: 'Lake Placid, NY', point: 'heart',
    photo: { name: 'heart', alt: 'The wooden dock and wooded shoreline at Heart Lake' },
    query: '1002 Adirondack Loj Rd, Lake Placid, NY 12946',
    leg: { label: 'From Mirror Lake', road: 'NY‑73 and Adirondack Loj Road', legs: ['placid-heart'] },
    text: 'Ask at the entrance about a brief photo stop by the log lodge on Heart Lake. If access is limited, turn back and save the time for Vermont.',
    booking: 'Parking fees may apply. Confirm visitor access before leaving the car.',
    links: [['Heart Lake parking', 'https://adk.org/explore/member-parking-at-heart-lake/']],
  },
  {
    id: 'willoughby', day: 2, block: 'Afternoon', time: '2:00 PM', until: '2:30 PM', status: 'Packed lunch', title: 'Lake Willoughby', where: 'Westmore, VT', point: 'willoughby',
    photo: { name: 'willoughby', alt: 'Lake Willoughby between Mount Hor and Mount Pisgah in autumn' },
    query: '44.716353,-72.030671', via: ['Lake Champlain Bridge, Crown Point, NY'],
    leg: { label: 'From Heart Lake', road: 'NY‑73, NY‑9N and NY‑185 over the Crown Point bridge, then VT‑17 toward I‑89, US‑2 and VT‑5A', legs: ['heart-willoughby'] },
    text: 'Stop for a packed lunch at the south end of the lake. Look up the gorge between Mount Pisgah and Mount Hor. Stay on public land near the lakeside cottages.',
    booking: 'Use the signed south-end lot on VT‑5A only if it is plowed. Skip the stop if access is blocked.',
    links: [['Vermont roads', 'https://newengland511.org/']],
  },
  {
    id: 'manchester', day: 2, block: 'Evening', time: '5:40 PM', until: '6:00 PM', status: 'After sunset', title: 'Manchester Village', where: 'Manchester, VT', point: 'manchester',
    query: 'Equinox Hotel, Manchester Village, VT', via: ['Woodstock, VT', 'Rutland, VT'],
    leg: { label: 'From Lake Willoughby', road: 'I‑91 South, US‑4 West to Rutland and US‑7 South', legs: ['willoughby-manchester'] },
    text: 'Take a short walk along the marble sidewalks by the Equinox Hotel and the white clapboard inns. Skip the walk if the sidewalks are icy.',
    photo: { name: 'equinox', alt: 'The Equinox Hotel on Main Street in summer' },
  },
  {
    id: 'silk', day: 2, block: 'Evening', time: '6:35 PM', until: '6:45 PM', status: 'After sunset', title: 'Silk Road Covered Bridge', where: 'Bennington, VT', point: 'silk',
    query: 'Silk Road Covered Bridge, Bennington, VT',
    leg: { label: 'From Manchester', road: 'US‑7 South', legs: ['manchester-silk'] },
    text: 'Drive through the red timber bridge over the Walloomsac River. Keep the crossing clear and stop only where parking is permitted.',
    photo: { name: 'bridge', alt: 'The red Silk Road covered bridge hung with a holiday wreath in winter' },
  },
  {
    id: 'bennington', day: 2, block: 'Evening', time: '6:55 PM', until: '7:45 PM', status: 'Exterior only', title: 'Battle Monument & dinner', where: 'Bennington, VT', point: 'monument',
    photo: { name: 'monument', alt: 'Bennington Battle Monument rising above the trees' },
    query: '15 Monument Cir, Bennington, VT 05201',
    leg: { label: 'From Silk Road', road: 'Monument Avenue', legs: ['silk-monument'] },
    text: 'Pass the 306-foot stone monument on Monument Circle, then stop in town for dinner. Check road conditions toward Brattleboro and Keene before leaving.',
    links: [['Dinner nearby', mapsUrl('restaurants Bennington VT')], ['New England 511', 'https://newengland511.org/']],
  },
  {
    id: 'home', day: 2, block: 'Evening', time: '11:00 PM', until: '11:00 PM', status: 'Estimated', title: 'Back in Boston', where: 'Boston, MA', point: 'boston',
    query: 'Boston, MA', via: ['Brattleboro, VT', 'Keene, NH'],
    leg: { label: 'From Bennington', road: 'VT‑9 and NH‑9 via Brattleboro and Keene', legs: ['monument-boston'] },
    text: 'Allow extra time for rest stops and snow. From Brattleboro, I‑91 South to I‑90 East is an alternative if conditions favor the interstate.',
  },
]
stops.forEach((s, i) => { if (s.leg) s.leg.leave = stops[i - 1].until })

export const legInfo = (leg: Leg) =>
  leg.legs.reduce((a, k) => ({ miles: a.miles + map.legs[k].miles, minutes: a.minutes + map.legs[k].minutes }), { miles: 0, minutes: 0 })

export const totals = (list: Stop[]) =>
  list.reduce((a, s) => {
    if (!s.leg) return a
    const i = legInfo(s.leg)
    return { miles: a.miles + i.miles, minutes: a.minutes + i.minutes }
  }, { miles: 0, minutes: 0 })

export const duration = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(' ')
}



export const costRows = [
  { id: 'motel', label: 'Hotel', detail: '1 room, taxes and XCover', low: hotel.estimate, high: hotel.estimate },
  { id: 'gas', label: 'Gas', detail: '', low: 85, high: 105 },
  { id: 'tolls', label: 'Tolls', detail: 'Mass Pike and NY Thruway', low: 15, high: 20 },
  { id: 'activities', label: 'Activities', detail: 'Add parking or entry fees if needed', low: 0, high: 0 },
  { id: 'food', label: 'Food & drinks', detail: 'Four meals, hot drinks and snacks', low: 160, high: 210 },
] as const
export type CostId = (typeof costRows)[number]['id']

export const packing = [
  { group: 'In the Car', items: ['Ice scraper and snow brush', 'Subzero washer fluid, topped up', 'Phone charging cables', 'E-ZPass transponder', 'Offline maps for NY‑73 and VT‑5A'] },
  { group: 'To Wear', items: ['Winter jacket', 'Gloves', 'Beanie', 'Warm layers and thick socks', 'Waterproof boots with traction'] },
  { group: 'From Home', items: ['Soft duffel bags', 'Cooler with fruit and snacks', 'Bottled water', 'Breakfast for both mornings', 'Packed lunch for Lake Willoughby', 'Photo ID, hotel booking and credit card'] },
]

export const credits = [
  ["Willoughby","King of Hearts","CC BY-SA 4.0","Lake Willoughby October 2021 003.jpg"],
  ["Loj","Mwanner","CC BY-SA 3.0","ADK Loj, North Elba, NY.JPG"],
  ["Broadway","Daniel Case","CC BY-SA 3.0","Broadway in downtown Saratoga Springs, NY.jpg"],
  ["Egg","Albany NY","CC BY-SA 3.0","TheEgg1.JPG"],
  ["Boston","Robbie Shade","CC BY 2.0","Boston Back Bay reflection.jpg"],
  ["Village","Whoisjohngalt","CC BY-SA 4.0","The Congregational Church in Manchester Village Vermont.jpg"],
  ["Heart","Mwanner","CC BY-SA 3.0","Heart Lake from the ADK Loj, North Elba, NY.JPG"],
  ["Mirror","Mwanner","CC BY-SA 3.0","Lake Placid - Mirror Lake.jpg"],
  ["Mirror View","Annacecchini","CC BY-SA 4.0","Mirror Lake View.jpg"],
  ["Willoughby View","Mwparenteau","CC BY-SA 3.0","Lake Willoughby, Westmore, Vermont, 2015.jpg"],
  ["Champlain","Niranjan Arminius","CC BY-SA 2.0","ChamplainBridgeFromCrownPT NY 20120526 (13972371801).jpg"],
  ["Pittsfield","Kenneth C. Zirkel","CC BY-SA 4.0","Park Square, Pittsfield, Massachusetts.jpg"],
  ['Silk Road Bridge', 'John Hoey', 'CC BY 2.0', 'Silk Road Bridge (1) (16006845300).jpg'],
  ['Red Lion Inn', 'John Phelan', 'CC BY-SA 4.0', 'Red Lion Inn, 2018, Stockbridge MA.jpg'],
  ['Empire State Plaza', 'Sashimi-b', 'CC BY-SA 4.0', 'Empire State Plaza at sunset.jpg'],
  ['Congress Park', 'Tyler A. McNeil', 'CC BY-SA 4.0', 'Congress Park, Saratoga Springs, New York.jpg'],
  ['Equinox Hotel', 'Rolf Müller', 'CC BY-SA 3.0', 'Equinox Hotel Manchester Village Vermont.jpg'],
  ['Bennington Monument', 'King of Hearts', 'CC BY-SA 4.0', 'Bennington Battle Monument October 2021 001.jpg'],
] as const

export const roads = [
  ['Mass511', 'Massachusetts', 'https://mass511.com/'],
  ['511NY', 'New York', 'https://511ny.org/'],
  ['New England 511', 'Vermont & NH', 'https://newengland511.org/'],
] as const

export function directions(places: string[]) {
  const q = new URLSearchParams({ api: '1', origin: places[0], destination: places.at(-1)!, travelmode: 'driving' })
  if (places.length > 2) q.set('waypoints', places.slice(1, -1).join('|'))
  return 'https://www.google.com/maps/dir/?' + q
}

// Mobile browsers support three intermediate stops. Join the legs at the same address.
export function routeParts(list: Stop[], view: 'all' | 'day1' | 'day2') {
  return ([1, 2] as const).filter(d => view === 'all' || view === 'day' + d).flatMap(day => {
    const points = list.filter(s => s.day === day).flatMap(s => [...(s.via ?? []), s.query])
    const parts = []
    for (let i = 0; i < points.length - 1; i += 4) {
      parts.push({ label: 'Day ' + day + ' · Part ' + (i / 4 + 1), url: directions(points.slice(i, i + 5)) })
    }
    return parts
  })
}

const clock = (t: string) => {
  const [, h, m, p] = /(\d+):(\d+) (AM|PM)/.exec(t)!
  return (Number(h) % 12 + (p === 'PM' ? 12 : 0)) * 60 + Number(m)
}
/** Minutes left over between the drive and the arrival time. */
export const buffer = (s: Stop) => (s.leg?.leave ? clock(s.time) - clock(s.leg.leave) - legInfo(s.leg).minutes : 0)

export const stayMinutes = (s: Stop) => clock(s.until) - clock(s.time)
