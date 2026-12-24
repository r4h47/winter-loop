# Winter Loop

A two-day winter road trip site: itinerary, route map, the Latham hotel, packing, and cost splitting. Vite, React, TypeScript.

    npm install
    npm run dev

`node scripts/build-map.mjs` regenerates the map. `npm run build` writes `dist`, which is published to the `gh-pages` branch.

Only planning estimates are public. Actual expenses stay in each browser or after the # in a Share Trip link. A hotel-only fragment (`#plan=hotel-<integer cents>`) imports the room total without changing other expenses. Anyone with a shared link can read those amounts. Keep booking credentials out of links and source control.

Photographs are from Wikimedia Commons under CC BY and CC BY-SA; credits are in the site footer. Routes © OpenStreetMap contributors.
