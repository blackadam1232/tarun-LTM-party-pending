# Party Location & Celebration Planner

A static web application for planning a friends' celebration meetup and investigating restaurant options across North and West Hyderabad. It includes eight hash-routed views, a filterable 80-restaurant directory, venue voting, an illustrative budget calculator, party mini-games, and a mission summary — built purely with HTML, CSS, and vanilla JavaScript with no backend, build step, API keys, or package installation required.

## Features

- **Dashboard & Case File:** Milestone summary, interactive party checklist, and progress timeline.
- **Food Investigation Directory:** 80 restaurant records across 20 Hyderabad localities (`data/restaurants.js`) with search by name, locality, or specialty, area filtering, cuisine toggles (`All`, `Mandi`, `Biryani`), browser-saved favourites, and 80 area-level Google Maps discovery links (4 per area).
- **Google Maps & WhatsApp Integration:** Every card has Maps, favourites, venue selection and a Details modal with directions, photos/reviews, sources and WhatsApp. Existing specific Maps references are retained; name + full address searches are used where exact place links are unavailable, including coordinate-only references (for business details). No API key. The optional map-preview feature accepts only actual share-generated `https://www.google.com/maps/embed?pb=...` URLs; none were supplied, so no map iframe is fabricated.
- **Branch Photos & Illustrations:** Verified branch exterior WebP photos (`assets/restaurants/`, Mehfil branches via non-commercial reuse terms) and CC0 / CC BY-SA 4.0 signature food photos (`Wikimedia Commons` for Pista House, Gismat Jail Mandi, Yum Yum Tree, Kritunga, Paradise Biryani, and Shah Ghouse), with clearly labeled generated representative food imagery for 62 records and an illustration for the vegetarian venue. Brand dish photos do not establish which branch is pictured. All other photos and license statements are retained from the supplied project and have not been independently re-licensed or fully reverified.
- **Party Voting & Budget Planner:** Venue, food preference, date, and time selection synchronized across views, plus an illustrative per-person budget calculator and WhatsApp invite generator.
- **Games, Friends & Celebration:** Spin-the-wheel picker, local wishes wall, shareable meme PNG downloads via HTML `<canvas>`, expandable landscape placement & party billing certificate with bundled local QR codes, 300-DPI PNG/PDF/A4 print exports, payment responsibility/status controls, and celebration status tracking.

## V4 mobile and photo update

- 80 records preserved: 2 branch-photo records, 15 brand food-photo records, 62 AI-generated representative-food records, and 1 neutral illustration for the vegetarian restaurant. The six new generated assets are local WebP files and are not real restaurant photos.
- Compact cards, mobile bottom navigation, swipeable featured destinations, filters above the featured section, async-decoded card images, 16-card batches with Show more, collapsible area discovery and accessible restaurant detail dialog.
- Use the official Google Maps URLs documentation: https://developers.google.com/maps/documentation/urls/get-started. Exact listing links are not guaranteed for every restaurant; confirm the destination on Maps.

## Covered Areas (20)

Gandimaisamma, Bahadurpally, Dundigal, Kukatpally, KPHB Colony, JNTU, Nizampet, Pragathi Nagar, Hyder Nagar, Chintal, IDPL, Gajularamaram, Shapur Nagar, Jeedimetla, Balanagar, Suraram, Quthbullapur, Suchitra, Kompally, Bachupally.

## Running Locally

Start a static HTTP server in the project root:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000` or `http://localhost:8000` in your browser. Serving over HTTP is recommended over opening `index.html` via `file://` so `localStorage` persistence and `<canvas>` image downloads work reliably.

## Deploying on Vercel

1. Push the project files to a GitHub repository.
2. Import the repository in Vercel with **Framework Preset:** `Other`, empty **Build Command**, and **Output Directory:** `.` (no environment variables needed).
3. Deploy (clean URL settings are preconfigured in `vercel.json`).

## Notes

- Selections, favourites, votes, and wishes are stored locally per browser in `localStorage` and are not synchronized across users or devices.
- Restaurant addresses and branch details should be confirmed on Google Maps for current hours, seating, and availability before visiting.
- Budget calculations are illustrative estimates only.

## Project Structure

- `index.html` — Application shell and layout
- `style.css` — Responsive detective-board theme and card grid styles
- `app.js` — Client-side hash router, filtering, state persistence, and UI logic
- `data/restaurants.js` — Centralized dataset of 80 restaurants across 20 areas
- `assets/` — Icons, textures, local portrait image, and branch WebP photos
- `vercel.json` — Static hosting configuration
- `README.md` — Project documentation
