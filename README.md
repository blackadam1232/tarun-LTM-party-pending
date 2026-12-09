# tarun-LTM-party-pending
A static, unofficial placement celebration for Ramagiri Tarun Siddhratha. Eight hash-routed pages; original uploaded portrait; **80** restaurant entries across **20** Hyderabad areas, plus **80** Google Maps area discovery links (4 per area). No backend, build process, API keys or package installation required.

## Preview
Run `python -m http.server 8000 --bind 127.0.0.1` in this directory, then open http://127.0.0.1:8000 or http://localhost:8000 (preferred over opening `index.html` as a `file://` URL so `localStorage` persistence and `<canvas>` meme/certificate PNG downloads work reliably).

## Deploy on Vercel
Extract ZIP or push the folder contents to a GitHub repository, import in Vercel, choose Framework Preset `Other`, leave Build Command empty, and set Output Directory to `.` if required (no environment variables needed). Alternatively run `vercel` / `npx vercel` from this folder.

## Covered Areas (20)
Gandimaisamma, Bahadurpally, Dundigal, Kukatpally, KPHB Colony, JNTU, Nizampet, Pragathi Nagar, Hyder Nagar, Chintal, IDPL, Gajularamaram, Shapur Nagar, Jeedimetla, Balanagar, Suraram, Quthbullapur, Suchitra, Kompally, Bachupally.

## Restaurant References & Verification
- **Directory (`data/restaurants.js`):** 80 unique restaurant records (0 duplicates) with `id`, `name`, `area`, `address`, `category`, `specialties`, `image`, `imageSource`, `imageCredit`, `mapsUrl`, `placeId`, `officialWebsite`, `verification`, `verificationSource`, `lastVerified`, and `featured`.
- **Authorized Branch Photographs (`assets/restaurants/`):** 2 branches use optimized `800 x 450` WebP street photographs from `mehfilbiryani.com` (which explicitly permits non-commercial photo sharing in its Terms of Use): `mehfil-nizampet-x-road.webp` and `mehfil-kphb.webp`.
- **Fallback Illustrations:** 78 entries retain local 16:9 vector illustrations clearly labeled `ILLUSTRATION · SEE MAPS PHOTOS` with `View on Google Maps` and `Photos & Reviews` links because unrelated-branch images and unlicensed third-party/All-Rights-Reserved photos are excluded.
- **Google Maps Actions (No API Key):** Every card provides `View on Google Maps`, `Get Directions`, `Photos & Reviews`, `Save Favourite`, `Select Party Venue`, and `Share on WhatsApp`, plus 4 area discovery links for all 20 areas.
- **Browser-Local State:** Party venue selection (`tarun-party-v1`) and favourites (`tarun-party-favourites-v1`) persist per browser in `localStorage` and sync across Dashboard, Locations, Voting, Invoice, and Mission Complete without any backend or cross-user synchronization.

## Important
The portrait (`assets/tarun.webp`) is the original user-provided file, not an AI recreation. Get Tarun's permission before public deployment. Confirm branch timings, availability, and seating on Google Maps before visiting. No fabricated ratings, review counts, opening hours, prices, Place IDs, or group vote totals. Budget estimates are illustrative; no money is owed. The final party status is manually marked. This fictional dashboard is not affiliated with LTM.

## Files
`index.html`, `style.css`, `app.js`, `data/restaurants.js`, `assets/`, `assets/restaurants/`, `vercel.json`, `README.md`.
