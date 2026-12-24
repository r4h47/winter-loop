type Visit = {
  steps: [number, string][]
  photos?: [string, string][]
  nearby?: [string, string]
  more?: [string, string]
}

export const guides: Record<string, Visit> = {
  stockbridge: {
    steps: [
      [5, 'Find a legal space near the Red Lion Inn. Look up at the long porch and the lion sign above Main Street.'],
      [15, 'Walk west toward the old town center. Look for the painted storefronts and upstairs windows that appear in Norman Rockwell’s Christmas scene.'],
      [10, 'Turn back toward the inn for a group photo from the opposite sidewalk. Leave time to brush snow off the car.'],
    ],
    more: ['Stockbridge visitor guide', 'https://stockbridgechamber.org/visit/'],
  },
  pittsfield: {
    steps: [
      [45, 'Start at Burbank Park. Look across Onota Lake toward the wooded hills. Follow a clear stretch of shoreline and turn back halfway through your time.'],
      [45, 'Drive downtown to Park Square. Find the sundial in the photo, then look for the stone church and the historic buildings around the green.'],
      [60, 'Walk up North Street for lunch. Confirm halal preparation when ordering or choose a vegetarian dish.'],
      [30, 'Warm up, use the restrooms and return to the car. Keep the 12:30 departure to allow time for parking in Albany.'],
    ],
    nearby: ['Park Square', 'Park Square, Pittsfield, MA'],
    more: ['Onota Lake access', 'https://www.mass.gov/info-details/onota-lake'],
  },
  plaza: {
    steps: [
      [15, 'Park in the visitor lot and follow the Concourse signs. Photograph your garage level before going upstairs.'],
      [20, 'Look north along the pools toward the State Capitol. Compare its ornate roofline with the four identical agency towers.'],
      [15, 'Walk toward The Egg to see how its curved shell sits on a narrow base. If the plaza is windy, head inside to look for public art in the Concourse.'],
      [10, 'Follow the visitor parking signs back to the car. If parking ran long, keep the Capitol viewpoint and skip the extra walk.'],
    ],
    photos: [['egg', 'The Egg, a performing arts venue on the plaza']],
    more: ['Visitor parking map', 'https://empirestateplaza.ny.gov/empire-state-plaza-visitor-parking-lots'],
  },
  saratoga: {
    steps: [
      [10, 'Park near Broadway and enter Congress Park on foot.'],
      [30, 'Find the bronze Spirit of Life figure at the Spencer Trask Memorial. Follow the paths past the stone bridges and spring pavilions while there is daylight.'],
      [30, 'Return to Broadway for the brick façades and shop windows. Pick up a hot drink before the drive back south.'],
      [10, 'Regroup at the car. Sunset is about 4:28 PM, so take park photos first.'],
    ],
    photos: [['broadway', 'Broadway in downtown Saratoga Springs']],
    nearby: ['Spirit of Life', 'Spirit of Life, Congress Park, Saratoga Springs, NY'],
  },
  latham: {
    steps: [
      [25, 'Check in, unload the car and confirm the morning key return with the desk. Ask about takeaway breakfast.'],
      [75, 'Choose a dinner spot together. Allow time for the round trip and order a packed meal for Tuesday if needed.'],
      [35, 'Fill the tank, download the lake routes and pack the cooler. Set out boots and warm layers before bed.'],
    ],
    nearby: ['Fuel nearby', 'Gas station near 400 Old Loudon Road Latham NY'],
  },
  placid: {
    steps: [
      [5, 'Start near the public beach at the south end of Mirror Lake. Face north to see the village along the western shore.'],
      [20, 'Take a short out-and-back walk on the cleared lakeside path. Look for the mountains behind the waterfront lodges. Turn around after ten minutes rather than attempting the full circuit.'],
      [10, 'Take a group shot from shore and head back to the car. The library opens after the planned departure.'],
    ],
    photos: [['mirror-view', 'The village waterfront on Mirror Lake']],
    nearby: ['Beach viewpoint', 'Mirror Lake Public Beach, Lake Placid, NY'],
    more: ['Mirror Lake guide', 'https://www.lakeplacid.com/fishing/mirror-lake-pier-or-boat'],
  },
  heart: {
    steps: [
      [5, 'Check with staff at the High Peaks Information Center about fees and visitor access. If the lot is full, continue toward Crown Point.'],
      [15, 'With permission, follow the short signed approach to the lodge and look across the lake toward the forest. Keep to cleared areas on shore.'],
      [5, 'Return to the car. Save the mountain trails for a longer visit and check the Vermont forecast before crossing Lake Champlain.'],
    ],
    photos: [['loj', 'Adirondak Loj beside Heart Lake']],
    more: ['High Peaks Information Center', 'https://adk.org/explore/high-peaks-information-center/'],
  },
  willoughby: {
    steps: [
      [5, 'Pull into the south-end lot off VT‑5A. Check the surface before walking and stay clear of snowplows.'],
      [10, 'Face north up the lake. Mount Hor rises on the left and Mount Pisgah on the right. Use a wide view to frame the narrow gap between them.'],
      [15, 'Eat your packed lunch and switch drivers. If the wind is strong, eat in the parked car. The summit hikes will not fit this stop.'],
    ],
    photos: [['willoughby-view', 'Lake Willoughby in summer'], ['champlain', 'Lake Champlain Bridge, crossed earlier on the drive from New York']],
    nearby: ['Crown Point crossing', 'Lake Champlain Bridge, Crown Point, NY'],
  },
  manchester: {
    steps: [
      [5, 'Find public parking in the historic village near the Equinox. Manchester Center is a separate stop farther north.'],
      [10, 'Look for the white portico and village church along Main Street. Stay on well-lit, cleared sidewalks. The photos show the buildings in daylight.'],
      [5, 'Return to the car. If parking is scarce, enjoy the façades from the passenger seat and continue to Bennington.'],
    ],
    photos: [['village', 'The white steeple of the Congregational Church in Manchester Village']],
  },
  silk: {
    steps: [
      [5, 'Approach slowly, follow the posted restrictions and yield to traffic. Look for the red siding and heavy wooden framing at the entrance.'],
      [5, 'Cross without stopping. Only take a photo if you can park legally off the road and see clearly. Otherwise continue to Monument Circle.'],
    ],
  },
  bennington: {
    steps: [
      [10, 'Drive around Monument Circle for an exterior view of the stone obelisk commemorating the 1777 battle. The observation level is closed in December.'],
      [30, 'Pick up a quick dinner in town. Order ahead if possible and check the route through Brattleboro while waiting.'],
      [10, 'Refuel, take a restroom break and agree who will drive the final stretch. Push back the arrival estimate if anyone needs more rest.'],
    ],
    more: ['Monument season', 'https://benningtonbattlemonument.com/contact/'],
  },
}
