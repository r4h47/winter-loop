# Winter Loop

A two-day winter road trip site: itinerary, route map, the Latham hotel, packing, and cost splitting. Vite, React, TypeScript.

    npm install
    npm run dev

`node scripts/build-map.mjs` regenerates the map. `npm run build` writes `dist`, which is published to the `gh-pages` branch.

Only planning estimates are public. The authenticated editor uses the private Supabase ledger. Use Save changes to persist the current budget, receipts and splits. Refresh checks the latest version. Signing out or reloading clears the in-memory session. Share Trip omits the hosted ledger. Guest costs remain in the browser or in the fragment of a guest Share Trip link. A hotel-only fragment (`#plan=hotel-<integer cents>`) imports the room total without changing other expenses. Anyone with a shared link can read those amounts. Keep booking credentials out of links and source control.

Photographs are from Wikimedia Commons under CC BY and CC BY-SA. Credits are in the site footer. Routes © OpenStreetMap contributors.
