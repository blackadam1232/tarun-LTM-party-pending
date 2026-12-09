'use strict';

const $ = (s) => document.querySelector(s);
const app = $('#app');

const STORAGE_KEY = 'tarun-party-v1';
const FAVOURITES_KEY = 'tarun-party-favourites-v1';

const pages = [
  ['dashboard', 'Dashboard'],
  ['case', 'Case File'],
  ['locations', 'Locations'],
  ['voting', 'Voting'],
  ['games', 'Games'],
  ['invoice', 'Invoice'],
  ['friends', 'Friends'],
  ['complete', 'Mission Complete']
];

const restaurantsById = new Map(restaurants.map((r) => [r.id, r]));
const evidenceNumbers = new Map(
  restaurants.map((r, i) => [r.id, String(i + 1).padStart(3, '0')])
);

const defaults = {
  venue: restaurants[0] ? restaurants[0].id : '',
  food: 'Mandi',
  date: '',
  time: '',
  friends: 10,
  price: 400,
  extras: 500,
  status: 'pending',
  votes: {},
  wishes: []
};

function loadFavourites(legacyShort) {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((id) => restaurantsById.has(id));
      }
    }
  } catch {}
  if (Array.isArray(legacyShort)) {
    return legacyShort
      .map((idx) => restaurants[idx] && restaurants[idx].id)
      .filter(Boolean);
  }
  return [];
}

let state = { ...defaults };
let favourites = [];

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  state = { ...defaults, ...saved };
  if (typeof state.venue === 'number') {
    state.venue = restaurants[state.venue] ? restaurants[state.venue].id : defaults.venue;
  } else if (!restaurantsById.has(state.venue)) {
    state.venue = defaults.venue;
  }
  if (state.votes && typeof state.votes.venue === 'number') {
    state.votes.venue = restaurants[state.votes.venue]
      ? restaurants[state.votes.venue].id
      : undefined;
  }
  favourites = loadFavourites(saved.short);
  delete state.short;
} catch {
  favourites = loadFavourites();
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function saveFavourites() {
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));
  } catch {}
}

const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

const mapsSearchUrl = (q) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

function restaurantMapsUrl(r) {
  if (!r) return 'https://www.google.com/maps/';
  if (r.placeId) {
    return (
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(r.name) +
      '&query_place_id=' +
      encodeURIComponent(r.placeId)
    );
  }
  // A coordinate-only pin does not open the business details / reviews.
  if (r.mapsUrl && !/[?&]query=-?\d+(?:\.\d+)?,(?:%20)?-?\d+(?:\.\d+)?(?:&|$)/i.test(r.mapsUrl)) return r.mapsUrl;
  return mapsSearchUrl(`${r.name}, ${r.address || r.area + ', Hyderabad, Telangana'}`);
}

function restaurantDirectionsUrl(r) {
  if (!r) return 'https://www.google.com/maps/';
  const dest = r.address
    ? `${r.name}, ${r.address}`
    : `${r.name}, ${r.area}, Hyderabad, Telangana`;
  let url = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest);
  if (r.placeId) {
    url += '&destination_place_id=' + encodeURIComponent(r.placeId);
  }
  return url;
}

function areaDiscoveryLinks(area) {
  return [
    { label: 'Find Mandi restaurants', query: `Mandi restaurants ${area} Hyderabad` },
    { label: 'Find Biryani restaurants', query: `Biryani restaurants ${area} Hyderabad` },
    { label: 'Find group dining restaurants', query: `Group dining family restaurants ${area} Hyderabad` },
    { label: 'Explore all restaurants', query: `Restaurants ${area} Hyderabad` }
  ];
}

const money = (x) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(x);

const total = () => state.friends * state.price + state.extras;

function currentVenue() {
  return restaurantsById.get(state.venue) || restaurants[0];
}

function venueLabel(r) {
  return r ? `${r.name} — ${r.area}` : 'Not selected';
}

const isFavourite = (id) => favourites.includes(id);

const portrait = `<div class="portrait pin"><img src="assets/tarun.webp" alt="Tarun's original uploaded portrait">Ramagiri Tarun Siddhratha</div>`;
const heading = (a, b) =>
  `<div class="eyebrow">Case LTM-001 · Friends association</div><h1>${a} <span class="red">${b}</span></h1>`;
const link = (href, text) => `<a class="btn" href="${href}">${text}</a>`;
const localNotice = `<p class="muted local-note">Note: Selections, favourites, and votes are saved locally in this browser only and are not synchronized across devices.</p>`;

const checklist = () =>
  `<ul class="check"><li class="done">Placement confirmed</li><li class="${
    state.votes.venue !== undefined ? 'done' : ''
  }">Venue proposed</li><li class="${state.date ? 'done' : ''}">Date proposed</li><li class="${
    state.status === 'complete' ? 'done' : ''
  }">Party celebrated</li></ul>`;

function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.style.display = 'block';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    el.style.display = 'none';
  }, 2400);
}

function share(t) {
  window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener,noreferrer');
}

function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 70; i++) {
    const e = document.createElement('i');
    e.className = 'confetti';
    e.style.cssText = `left:${Math.random() * 100}%;background:hsl(${
      Math.random() * 360
    } 90% 60%);animation-delay:${Math.random() * 0.7}s`;
    document.body.append(e);
    setTimeout(() => e.remove(), 3000);
  }
}

function options() {
  return areas
    .map((area) => {
      const items = restaurants.filter((r) => r.area === area);
      if (!items.length) return '';
      return `<optgroup label="${esc(area)}">${items
        .map(
          (r) =>
            `<option value="${esc(r.id)}" ${
              r.id === state.venue ? 'selected' : ''
            }>${esc(venueLabel(r))}</option>`
        )
        .join('')}</optgroup>`;
    })
    .join('');
}

function planText() {
  const v = currentVenue();
  const when = `${state.date || 'TBD'}${state.time ? ' ' + state.time : ''}`;
  return `Tarun bro, party ivvu ra! 🎉\nVenue: ${venueLabel(v)}\nFood: ${
    state.food
  }\nProposed date: ${when}\nEstimated budget: ${money(
    total()
  )}\nMaps: ${restaurantMapsUrl(v)}`;
}

function restaurantShareText(r) {
  const when = state.date
    ? `\nProposed date: ${state.date}${state.time ? ' ' + state.time : ''}`
    : '';
  return `Tarun bro, party ivvu ra! 🎉\nVenue candidate: ${r.name} (${r.area})\nCategory: ${
    r.category === 'Both' ? 'Mandi & Biryani' : r.category
  }${r.address ? `\nAddress: ${r.address}` : ''}${when}\nMaps: ${restaurantMapsUrl(r)}`;
}

function selectVenue(id) {
  if (!restaurantsById.has(id)) return;
  state.venue = id;
  state.votes = { ...state.votes, venue: id, food: state.food };
  save();
}

function dashboard() {
  const v = currentVenue();
  return `${heading('Operation', 'Party Pending')}<p class="gold">Job vachindi ra... Party ivvu ra!</p><div class="hero">${portrait}<div class="paper pin"><div class="eyebrow" style="color:#8b251f">Achievement unlocked</div><h2>Congratulations, Ramagiri Tarun Siddhratha!</h2><h1 style="font-size:3rem;color:#153b5c">Placed at LTM ✓</h1><span class="stamp">${
    state.status === 'complete'
      ? 'Party completed'
      : state.status === 'planned'
      ? 'Party planned'
      : 'Party pending'
  }</span><div class="actions">${link('#locations', '🍗 Party ivvu ra!')}</div></div><div class="paper pin"><h3>Investigation checklist</h3>${checklist()}</div></div><div class="grid">${[
    ['Placement', '100%', 'green'],
    [
      'Party progress',
      state.status === 'complete' ? '100%' : state.status === 'planned' ? '50%' : '0%',
      'red'
    ],
    ['Venue candidates', restaurants.length, 'gold'],
    ['Areas covered', areas.length, 'gold']
  ]
    .map(
      ([a, b, c]) =>
        `<div class="panel"><span class="muted">${a}</span><strong class="metric ${c}">${b}</strong>${
          String(b).endsWith('%')
            ? `<div class="metric-bar" style="--value:${parseInt(b, 10)}%;--accent:${
                c === 'green' ? '#5ce39b' : c === 'red' ? '#ff5864' : '#ffc857'
              }"><i></i></div>`
            : ''
        }</div>`
    )
    .join('')}</div><div class="panel selected-banner"><div class="selected-banner-info"><span class="eyebrow">Current Selected Party Venue</span><h3>${esc(
    venueLabel(v)
  )}</h3>${
    v.address ? `<p class="muted">${esc(v.address)}</p>` : ''
  }${localNotice}</div><div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantMapsUrl(v)
  )}">View on Google Maps ↗</a><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantDirectionsUrl(v)
  )}">Get Directions ↗</a>${link('#locations', 'Explore Locations')}${link(
    '#voting',
    'Vote & Share →'
  )}</div></div><div class="grid">${[
    ['locations', '🗺 Food investigation', 'Explore verified Mandi and Biryani spots across 20 areas'],
    ['voting', '🗳 Party voting', 'Choose the venue, date, and share on WhatsApp'],
    ['invoice', '🧾 Budget planner', 'Calculate the estimated party bill'],
    ['games', '🎮 Party games', 'Spin the wheel and laugh']
  ]
    .map(
      ([a, b, c]) =>
        `<div class="paper"><h3>${b}</h3><p>${c}</p>${link('#' + a, 'Open case →')}</div>`
    )
    .join('')}</div>`;
}

function casePage() {
  return `${heading('Case', 'File')}<div class="hero">${portrait}<div class="paper pin"><h2>Subject: Ramagiri Tarun Siddhratha</h2><p>Achievement: Successfully placed at LTM.</p><p>Mission: Celebrate with friends.</p><span class="stamp">Placement confirmed</span></div><div class="paper pin">${checklist()}</div></div><div class="panel" style="margin-top:24px"><h2>Achievement timeline</h2><div class="timeline">${[
    'Placement secured',
    'Friends celebrate',
    'Venue selection',
    'Party date',
    'Celebration'
  ]
    .map(
      (t, i) =>
        `<div class="timeline-step ${i === 0 ? 'achieved' : ''}"><b>${
          i === 0 ? '✓' : String(i + 1).padStart(2, '0')
        }</b><span>${t}</span></div>`
    )
    .join('')}</div><div class="progress"><i style="width:${
    state.status === 'complete' ? 100 : state.status === 'planned' ? 65 : 25
  }%"></i></div></div>`;
}

const PAGE_SIZE = 16;
let visibleCount = PAGE_SIZE;
const filterState = {
  area: 'All areas',
  food: 'All',
  search: '',
  favOnly: false,
  photosOnly: false
};

function renderSelectedVenueBanner() {
  const v = currentVenue();
  return `<div class="panel selected-banner" id="selected-venue-banner"><div class="selected-banner-info"><span class="eyebrow">Selected Party Venue</span><h3>${esc(
    v.name
  )} <span class="muted">· 📍 ${esc(v.area)}</span></h3>${
    v.address ? `<p class="muted">${esc(v.address)}</p>` : ''
  }${localNotice}</div><div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantMapsUrl(v)
  )}">View on Google Maps ↗</a><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantDirectionsUrl(v)
  )}">Get Directions ↗</a>${link('#voting', 'Proceed to Voting →')}<button type="button" class="success" id="share-selected-venue">Share on WhatsApp</button></div></div>`;
}

function renderImageAttribution(r) {
  const src = r.imageSource || '';
  const isUrl = /^https?:\/\//.test(src);
  const linkText = src.includes('commons.wikimedia.org')
    ? 'Wikimedia Commons ↗'
    : 'Official branch source ↗';
  const sourceHtml = isUrl
    ? `<a href="${esc(src)}" target="_blank" rel="noopener noreferrer">${linkText}</a>`
    : esc(src);
  return `<p class="venue-credit"><b>Image:</b> ${sourceHtml} · ${esc(r.imageCredit)}</p>`;
}

function photoMeta(r) {
  const kinds = {
    'branch-exterior': ['has-photo', 'Branch photo', `Restaurant exterior: ${r.name}, ${r.area}`],
    'signature-food': ['has-food-photo', 'Brand food photo', `Brand-associated dish photo; not necessarily this branch`],
    representative: ['has-representative', 'AI food illustration', 'Generated representative food image; not an actual restaurant photo'],
    illustration: ['is-illustration', 'Food illustration', 'Illustrative food artwork']
  };
  return kinds[r.photoKind] || kinds.illustration;
}
function mediaHtml(r, featured = false, modal = false) {
  const [cls, badge, alt] = photoMeta(r);
  return `<div class="foodicon ${cls}">
    <img src="${esc(r.image)}" data-fallback="${esc(r.fallbackImage)}" alt="${esc(alt)}" loading="eager" decoding="async" width="800" height="450">
    <span class="evidence-num overlay-tl">Evidence #${evidenceNumbers.get(r.id)}</span>
    ${r.featured ? '<span class="priority-badge overlay-tr">Priority lead</span>' : ''}
    <span class="media-badge overlay-br">${esc(badge)}</span>
  </div>`;
}
function mapReferenceType(r) {
  if (r.placeId) return 'Place ID supplied';
  if (r.mapsUrl && /maps\/place\/|maps\.app\.goo\.gl|goo\.gl\/maps/.test(r.mapsUrl)) return 'Saved Maps listing link';
  if (r.mapsUrl) return 'Saved location reference';
  return 'Name + address search';
}
function renderVenueCard(r, featuredMode = false) {
  const fav = isFavourite(r.id), selected = state.venue === r.id;
  const catLabel = r.category === 'Both' ? 'Mandi & Biryani' : r.category;
  return `<article class="panel venue ${selected ? 'is-selected' : ''} ${featuredMode ? 'is-featured' : ''}">
    <button type="button" class="venue-media" data-details="${esc(r.id)}" aria-label="Details for ${esc(r.name)}, ${esc(r.area)}">${mediaHtml(r, featuredMode)}</button>
    <div class="venue-meta"><span class="tag">${esc(catLabel)}</span>${selected ? '<span class="selected-label">✓ Selected</span>' : ''}</div>
    <h3>${esc(r.name)}</h3><p class="locality">📍 ${esc(r.area)}</p>
    <p class="venue-detail venue-specialty">${esc(r.specialties || 'See listing for menu details')}</p>
    <div class="actions venue-actions compact-actions">
      <a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(restaurantMapsUrl(r))}">View Maps ↗</a>
      <button type="button" class="secondary ${fav ? 'is-fav' : ''}" aria-pressed="${fav}" data-fav="${esc(r.id)}">${fav ? '♥ Saved' : '♡ Save'}</button>
      <button type="button" class="${selected ? 'success' : 'secondary'}" data-choose="${esc(r.id)}">${selected ? '✓ Selected' : 'Select Venue'}</button>
      <button type="button" class="secondary" data-details="${esc(r.id)}">Details →</button>
    </div>
  </article>`;
}
function openRestaurantDetails(id) {
  const r = restaurantsById.get(id), dialog = $('#restaurant-dialog');
  if (!r || !dialog) return;
  const selected = state.venue === id, fav = isFavourite(id);
  const suppliedEmbed = /^https:\/\/www\.google\.com\/maps\/embed\?pb=/.test(r.mapsEmbedUrl) ? r.mapsEmbedUrl : '';
  $('#restaurant-details').innerHTML = `${mediaHtml(r, false, true)}
    <div class="detail-body"><div class="eyebrow">Restaurant evidence · ${esc(r.area)}</div><h2 id="restaurant-dialog-title">${esc(r.name)}</h2>
    <div class="venue-meta"><span class="tag">${esc(r.category)}</span><span class="verify-tag">${esc(r.verification)} · supplied data</span></div>
    <p><b>Address:</b> ${esc(r.address || 'Check Maps for the exact address')}</p>
    <p><b>Specialties:</b> ${esc(r.specialties || 'See restaurant menu')}</p>${renderImageAttribution(r)}
    <p class="venue-detail"><b>Listing source:</b> ${esc(r.verificationSource)} · ${esc(r.lastVerified)} (original dataset)</p>
    ${r.referenceUrl ? `<p class="venue-site"><a href="${esc(r.referenceUrl)}" target="_blank" rel="noopener noreferrer">Restaurant reference ↗</a></p>` : ''}
    ${r.officialWebsite ? `<p class="venue-site"><a href="${esc(r.officialWebsite)}" target="_blank" rel="noopener noreferrer">Official site / branch page ↗</a></p>` : ''}
    <div class="map-reference"><b>Google Maps</b><p class="muted">${esc(mapReferenceType(r))}. Confirm branch details, opening hours and seating on Maps.</p>
    ${suppliedEmbed ? `<button type="button" class="secondary" data-map-preview="${esc(id)}">Load map preview</button><div id="map-preview"></div>` : ''}
    <div class="venue-actions"><a class="btn" href="${esc(restaurantMapsUrl(r))}" target="_blank" rel="noopener noreferrer">Photos & Reviews ↗</a><a class="btn secondary" href="${esc(restaurantDirectionsUrl(r))}" target="_blank" rel="noopener noreferrer">Directions ↗</a></div></div>
    <div class="venue-actions"><button type="button" class="${selected ? 'success' : ''}" data-choose="${esc(id)}">${selected ? '✓ Selected' : 'Select Party Venue'}</button><button type="button" class="secondary ${fav ? 'is-fav' : ''}" data-fav="${esc(id)}" aria-pressed="${fav}">${fav ? '♥ Saved' : '♡ Save Favourite'}</button><button type="button" class="success" data-share-venue="${esc(id)}">Share on WhatsApp</button></div></div>`;
  dialog.dataset.restaurantId = id;
  if (!dialog.open) { dialog.showModal(); document.body.classList.add('dialog-open'); }
}
function closeRestaurantDetails() {
  const dialog = $('#restaurant-dialog');
  if (dialog.open) dialog.close();
}

function locations() {
  const mandiCount = restaurants.filter(
    (r) => r.category === 'Mandi' || r.category === 'Both'
  ).length;
  const biryaniCount = restaurants.filter(
    (r) => r.category === 'Biryani' || r.category === 'Both'
  ).length;
  const bothCount = restaurants.filter((r) => r.category === 'Both').length;
  const exactMapCount = restaurants.filter((r) => r.mapsUrl || r.placeId).length;
  const realPhotoCount = restaurants.filter((r) => r.isRealPhoto).length;
  const repCount = restaurants.filter((r) => r.photoKind === 'representative').length;
  const featuredList = restaurants.filter((r) => r.featured);

  return `${heading('Operation: Food', 'Investigation')}<p class="gold lead-quote">Tarun bro, locations kuda ready. Ippudu party ivvu ra!</p>
  <div class="grid stats-grid">${[
    ['Total Restaurants', restaurants.length, 'gold', `${exactMapCount} supplied Maps refs · ${realPhotoCount} original photo records`],
    ['Areas Covered', areas.length, 'green', 'North & West Hyderabad'],
    ['Mandi Restaurants', mandiCount, 'red', `Includes ${bothCount} Mandi + Biryani`],
    ['Biryani Restaurants', biryaniCount, 'gold', `Includes ${bothCount} Mandi + Biryani`]
  ]
    .map(
      ([label, count, color, sub]) =>
        `<div class="panel stat-card"><span class="muted">${label}</span><strong class="metric ${color}">${count}</strong><span class="muted stat-sub">${sub}</span></div>`
    )
    .join('')}</div>
  <div id="selected-venue-slot">${renderSelectedVenueBanner()}</div>
  <p class="photo-notice">${repCount} cards use AI-generated representative food imagery, not branch photos. Open Maps for actual venue photos.</p>
  <section class="directory-filters" aria-label="Restaurant search">
    <div class="panel filters">
      <div class="filter-search">
        <label for="search">Search restaurant, area, or specialty</label>
        <input id="search" type="search" value="${esc(
          filterState.search
        )}" placeholder="Barkaas, Pista House, Mehfil, Mutton Mandi, Kompally…">
      </div>
      <div>
        <label for="area">Area (${areas.length})</label>
        <select id="area"><option>All areas</option>${areas
          .map(
            (a) =>
              `<option value="${esc(a)}" ${
                filterState.area === a ? 'selected' : ''
              }>${esc(a)}</option>`
          )
          .join('')}</select>
      </div>
      <div class="cuisine-filter">
        <span class="filter-label">Food category</span>
        <div class="pill-group" role="group" aria-label="Filter by food category">${[
          'All',
          'Mandi',
          'Biryani'
        ]
          .map(
            (cat) =>
              `<button type="button" class="pill ${
                filterState.food === cat ? 'active' : 'secondary'
              }" data-cuisine="${cat}" aria-pressed="${
                filterState.food === cat
              }">${cat}</button>`
          )
          .join('')}</div>
      </div>
      <div class="filter-actions">
        <button type="button" id="photos-only" class="${
          filterState.photosOnly ? 'success' : 'secondary'
        }" aria-pressed="${filterState.photosOnly}">Original photos (${realPhotoCount})</button>
        <button type="button" id="fav-only" class="${
          filterState.favOnly ? 'success' : 'secondary'
        }" aria-pressed="${filterState.favOnly}">♥ Favourites (${
    favourites.length
  })</button>
        <button type="button" id="clear-filters" class="secondary">Clear filters</button>
      </div>
    </div>
  </section>
  <section class="featured-section" aria-labelledby="featured-heading">
    <div class="section-head">
      <div><div class="eyebrow">Priority Evidence · Top Picks</div><h2 id="featured-heading">Featured Party Destinations</h2></div>
      <span class="stamp">Priority Branches</span>
    </div>
    <div class="venue-grid" id="featured-venues">${featuredList
      .map((r) => renderVenueCard(r, true))
      .join('')}</div>
  </section>
  <section aria-labelledby="directory-heading">
    <div class="section-head">
      <div><div class="eyebrow">Full Case Board</div><h2 id="directory-heading">All Investigated Restaurants</h2></div>
      <span class="muted" id="filter-status" role="status"></span>
    </div>
    <div class="venue-grid" id="venues"></div>
    <div class="directory-pagination" id="directory-pagination"></div>
  </section>
  <details class="area-discovery" aria-labelledby="discovery-heading" id="area-discovery"><summary class="discovery-summary">Explore all ${areas.length} areas on Google Maps</summary>
    <div class="section-head">
      <div><div class="eyebrow">Google Maps Discovery · No API Key</div><h2 id="discovery-heading">Explore All ${
        areas.length
      } Areas</h2></div>
      <span class="muted">Opens live Google Maps search in a new tab</span>
    </div>
    <div class="area-grid">${areas
      .map((a) => {
        const areaCount = restaurants.filter((r) => r.area === a).length;
        return `<div class="panel area-card"><h3>${esc(
          a
        )}</h3><p class="muted">${areaCount} directory ${
          areaCount === 1 ? 'lead' : 'leads'
        }</p><div class="discovery-links">${areaDiscoveryLinks(a)
          .map(
            (d) =>
              `<a class="btn secondary discovery-link" target="_blank" rel="noopener noreferrer" href="${esc(
                mapsSearchUrl(d.query)
              )}">${esc(d.label)} ↗</a>`
          )
          .join('')}</div></div>`;
      })
      .join('')}</div>
  </details>`;
}

function drawVenues(reset = true) {
  if (reset) visibleCount = PAGE_SIZE;
  const q = filterState.search.trim().toLowerCase();
  const filtered = restaurants.filter((r) => {
    const areaMatch = filterState.area === 'All areas' || r.area === filterState.area;
    const foodMatch =
      filterState.food === 'All' ||
      r.category === filterState.food ||
      r.category === 'Both';
    const textMatch =
      !q ||
      [r.name, r.area, r.address, r.specialties, r.category, r.verification]
        .join(' ')
        .toLowerCase()
        .includes(q);
    const favMatch = !filterState.favOnly || isFavourite(r.id);
    const photoMatch = !filterState.photosOnly || r.isRealPhoto;
    return areaMatch && foodMatch && textMatch && favMatch && photoMatch;
  });

  const statusEl = $('#filter-status');
  if (statusEl) {
    statusEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'match' : 'matches'} · ${Math.min(visibleCount, filtered.length)} displayed`;
  }

  const photoBtn = $('#photos-only');
  if (photoBtn) {
    photoBtn.className = filterState.photosOnly ? 'success' : 'secondary';
    photoBtn.setAttribute('aria-pressed', String(filterState.photosOnly));
  }

  const favBtn = $('#fav-only');
  if (favBtn) {
    favBtn.textContent = `♥ Favourites (${favourites.length})`;
    favBtn.className = filterState.favOnly ? 'success' : 'secondary';
    favBtn.setAttribute('aria-pressed', String(filterState.favOnly));
  }

  document.querySelectorAll('[data-cuisine]').forEach((btn) => {
    const active = btn.dataset.cuisine === filterState.food;
    btn.className = `pill ${active ? 'active' : 'secondary'}`;
    btn.setAttribute('aria-pressed', String(active));
  });

  const venuesEl = $('#venues');
  if (!venuesEl) return;

  const pagination = $('#directory-pagination');
  const featured = $('.featured-section');
  if (featured) featured.hidden = Boolean(q || filterState.area !== 'All areas' || filterState.food !== 'All' || filterState.favOnly || filterState.photosOnly);
  if (!filtered.length) {
    if (pagination) pagination.innerHTML = '';
    venuesEl.innerHTML = `<div class="paper empty-state"><h3>No matching evidence found</h3><p>No restaurants matched your current search or filter selection. Try clearing filters or explore the area Google Maps links below.</p><div class="actions"><button type="button" id="empty-clear-filters">Clear all filters</button></div></div>`;
    return;
  }

  venuesEl.innerHTML = filtered.slice(0, visibleCount).map((r) => renderVenueCard(r, false)).join('');
  if (pagination) pagination.innerHTML = visibleCount < filtered.length ? `<button type="button" class="secondary" id="load-more">Show ${Math.min(PAGE_SIZE, filtered.length - visibleCount)} more restaurants ↓</button><span class="muted">${Math.min(visibleCount, filtered.length)} / ${filtered.length}</span>` : `<span class="muted">All ${filtered.length} matching restaurants shown</span>`;
}

function refreshLocationUI() {
  const slot = $('#selected-venue-slot');
  if (slot) slot.innerHTML = renderSelectedVenueBanner();
  const featuredEl = $('#featured-venues');
  if (featuredEl) {
    featuredEl.innerHTML = restaurants
      .filter((r) => r.featured)
      .map((r) => renderVenueCard(r, true))
      .join('');
  }
  drawVenues(false);
}

function resetLocationFilters() {
  filterState.area = 'All areas';
  filterState.food = 'All';
  filterState.search = '';
  filterState.favOnly = false;
  filterState.photosOnly = false;
  if ($('#area')) $('#area').value = 'All areas';
  if ($('#search')) $('#search').value = '';
  drawVenues();
}

function voting() {
  const v = currentVenue();
  return `${heading('Party', 'Voting')}${localNotice}<div class="grid"><div class="paper"><h2>Propose venue</h2><label for="venue">Restaurant (${
    restaurants.length
  } options across ${areas.length} areas)</label><select id="venue">${options()}</select><label for="cuisine">Food preference</label><select id="cuisine">${[
    'Mandi',
    'Biryani',
    'Both'
  ]
    .map((f) => `<option ${f === state.food ? 'selected' : ''}>${f}</option>`)
    .join('')}</select><label for="date">Proposed date</label><input type="date" id="date" value="${esc(
    state.date
  )}"><label for="time">Proposed time</label><input type="time" id="time" value="${esc(
    state.time
  )}"><div class="actions"><button type="button" id="vote">Save my vote</button><button type="button" id="share-vote" class="success">Share on WhatsApp</button></div></div><div class="panel"><h2>My selection</h2><p id="vote-summary"><b>${esc(
    venueLabel(v)
  )}</b></p><p id="vote-address" class="muted">${esc(
    v.address || 'Check branch address on Google Maps'
  )}</p><p id="vote-details">${esc(state.food)} · ${esc(
    state.date || 'Date not fixed'
  )} ${esc(state.time)}</p><div class="actions"><a id="vote-maps" class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantMapsUrl(v)
  )}">View on Google Maps ↗</a><a id="vote-dir" class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantDirectionsUrl(v)
  )}">Get Directions ↗</a>${link('#invoice', 'Estimate budget →')}</div><p class="muted" style="margin-top:14px">No group vote counts are fabricated. Coordinate final group confirmation on WhatsApp.</p></div></div>`;
}

const wheelItems = ['Biryani', 'Mutton mandi', 'Pizza', 'Buffet', 'Ice cream', 'Your choice'];

function games() {
  return `${heading('Party', 'Games')}<div class="grid"><div class="panel"><h2>Spin the party wheel</h2><div class="wheel-wrap"><div class="wheel-pointer"></div><div class="wheel" id="wheel">${wheelItems
    .map((v, i) => `<div class="wheel-label" style="--angle:${i * 60 + 30}deg">${v}</div>`)
    .join('')}<span>SPIN</span></div></div><button type="button" id="spin">Spin now</button><p id="spin-result" class="gold" role="status"></p></div><div class="paper"><h2>Tarun, party isthava ra?</h2><div class="actions"><button type="button" id="yes" class="success">Yes, party istha!</button><button type="button" id="no" class="secondary">Inka time ivvu!</button></div><p id="reply" style="margin-top:20px"></p><hr><h2>Excuse generator</h2><p id="excuse">Salary vachaka chuddam ra!</p><button type="button" id="generate-excuse">Another excuse</button></div><div class="panel"><h2>Friendship hunger meter</h2><strong class="metric gold">98%</strong><p class="muted">Entirely fictional, for fun.</p><div class="progress"><i style="width:98%;background:#ffc857"></i></div></div></div>`;
}

function invoice() {
  const v = currentVenue();
  return `${heading('Party', 'Settlement')}<div class="grid"><div class="paper"><h2>Budget calculator</h2><label for="friends">Friends count</label><input id="friends" type="number" min="1" max="500" value="${
    state.friends
  }"><label for="price">Estimated food per person (₹)</label><input id="price" type="number" min="0" max="100000" value="${
    state.price
  }"><label for="extras">Extras (₹)</label><input id="extras" type="number" min="0" max="100000" value="${
    state.extras
  }"></div><div class="paper"><h2>Fictional party invoice</h2><p><b>Selected venue:</b> ${esc(
    venueLabel(v)
  )}</p><div class="actions"><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantMapsUrl(v)
  )}">View on Google Maps ↗</a><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantDirectionsUrl(v)
  )}">Get Directions ↗</a></div><hr><p>Food subtotal: <b id="subtotal">${money(
    state.friends * state.price
  )}</b></p><p>Extras: <b id="extra-total">${money(
    state.extras
  )}</b></p><hr><p>Total estimate</p><strong class="metric" id="total">${money(
    total()
  )}</strong><p>Illustrative only. Not a payment demand or restaurant quotation. Saved locally on this device only.</p><div class="actions"><button type="button" id="plan" class="success">Save proposed plan</button><button type="button" id="share-plan">Share on WhatsApp</button></div></div></div>`;
}

function friends() {
  return `${heading('Friends', 'Zone')}<div class="grid"><div class="paper"><h2>Leave a wish</h2><label for="wish">Message</label><textarea id="wish" maxlength="300" placeholder="Congratulations bro!"></textarea><button type="button" id="add-wish">Save wish locally</button><div id="wishes">${state.wishes
    .map((w) => `<p>${esc(w)}</p>`)
    .join('')}</div></div><div class="panel"><h2>Party demand generator</h2><p id="demand">Job vachindi ra... Party ivvu ra!</p><div class="actions"><button type="button" id="new-demand">Generate</button><button type="button" id="share-demand" class="success">Share on WhatsApp</button></div></div><div class="panel"><h2>Placement meme</h2>${portrait}<p class="gold">Job secured. Party not found.</p><button type="button" id="meme">Save meme image</button></div></div>`;
}

function complete() {
  const v = currentVenue();
  return `${heading(
    'Mission',
    state.status === 'complete' ? 'Complete' : 'Celebration'
  )}<div class="grid"><div class="paper cert"><img src="assets/tarun.webp" alt="Tarun"><h2>Congratulations!</h2><h3>Ramagiri Tarun Siddhratha</h3><p>Successfully placed at LTM. Your friends wish you a wonderful career!</p><span class="stamp">${
    state.status === 'complete' ? 'Party celebrated' : 'Placement achieved'
  }</span><div class="actions" style="justify-content:center"><button type="button" id="certificate">Save certificate</button></div></div><div class="panel"><h2>Party plan</h2><p><b>${esc(
    venueLabel(v)
  )}</b></p>${
    v.address ? `<p class="muted">${esc(v.address)}</p>` : ''
  }<p>${esc(state.date || 'Date not fixed')} ${esc(
    state.time
  )}</p><p>Estimated budget: ${money(total())}</p>${localNotice}<div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantMapsUrl(v)
  )}">View on Google Maps ↗</a><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantDirectionsUrl(v)
  )}">Get Directions ↗</a><button type="button" id="share-complete" class="success">Share Invite on WhatsApp</button></div><hr><p class="muted">Mark complete only after the actual party.</p><div class="actions"><button type="button" id="finish" class="success">Mark party celebrated</button><button type="button" id="confetti">Celebrate placement 🎉</button><button type="button" id="reset" class="secondary">Reset local plan</button></div></div></div>`;
}

function canvasDownload(kind) {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 800;
  const x = c.getContext('2d');
  x.fillStyle = '#101923';
  x.fillRect(0, 0, 1200, 800);
  x.strokeStyle = '#ffc857';
  x.lineWidth = 12;
  x.strokeRect(20, 20, 1160, 760);
  const im = new Image();
  im.onload = () => {
    x.drawImage(im, 80, 120, 300, 400);
    x.fillStyle = '#ffc857';
    x.font = 'bold 48px sans-serif';
    x.fillText(kind === 'meme' ? 'PARTY NOT FOUND!' : 'CONGRATULATIONS!', 420, 180);
    x.fillStyle = '#fff';
    x.font = 'bold 32px sans-serif';
    x.fillText('Ramagiri Tarun Siddhratha', 420, 250);
    x.fillText('Successfully placed at LTM', 420, 310);
    x.font = '27px sans-serif';
    x.fillText('Job vachindi ra... Party ivvu ra!', 420, 390);
    x.fillText('Unofficial Friends Association', 420, 460);
    const a = document.createElement('a');
    a.download = 'tarun-' + kind + '.png';
    a.href = c.toDataURL('image/png');
    a.click();
  };
  im.src = 'assets/tarun.webp';
}

function render() {
  let p = location.hash.slice(1) || 'dashboard';
  if (!pages.some((a) => a[0] === p)) p = 'dashboard';
  $('#nav').innerHTML = pages
    .map(
      ([k, t], idx) =>
        `<a href="#${k}" class="${p === k ? 'active' : ''}" ${
          p === k ? 'aria-current="page"' : ''
        }><span aria-hidden="true">${['⌂', '▤', '⌖', '✓', '♟', '▧', '♡', '★'][idx]}</span> ${t}</a>`
    )
    .join('');

  closeRestaurantDetails();
  $('#mobile-nav').innerHTML = [['dashboard','Home','⌂'],['locations','Locations','⌖'],['voting','Vote','✓'],['games','Games','♟']].map(([key,label,icon]) => `<a href="#${key}" class="${p===key?'active':''}" ${p===key?'aria-current="page"':''}><span aria-hidden="true">${icon}</span>${label}</a>`).join('') + `<button type="button" id="more-nav" aria-controls="nav" aria-expanded="false" class="${['case','invoice','friends','complete'].includes(p)?'active':''}"><span aria-hidden="true">☰</span>More</button>`;
  app.innerHTML = {
    dashboard,
    case: casePage,
    locations,
    voting,
    games,
    invoice,
    friends,
    complete
  }[p]();

  $('#nav').classList.remove('open');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  document.body.dataset.page = p;

  if (p === 'locations') {
    drawVenues();
    if ($('#area')) {
      $('#area').addEventListener('change', (e) => {
        filterState.area = e.target.value;
        drawVenues();
      });
    }
    if ($('#search')) {
      $('#search').addEventListener('input', (e) => {
        filterState.search = e.target.value;
        drawVenues();
      });
    }
  }
  window.scrollTo(0, 0);
}

function readVote() {
  const selectedId = $('#venue').value;
  if (restaurantsById.has(selectedId)) {
    state.venue = selectedId;
  }
  state.food = $('#cuisine').value;
  state.date = $('#date').value;
  state.time = $('#time').value;
  save();
}

function updateVoteSummary() {
  const v = currentVenue();
  if ($('#vote-summary')) $('#vote-summary').innerHTML = `<b>${esc(venueLabel(v))}</b>`;
  if ($('#vote-address')) {
    $('#vote-address').textContent = v.address || 'Check branch address on Google Maps';
  }
  if ($('#vote-details')) {
    $('#vote-details').textContent = `${state.food} · ${
      state.date || 'Date not fixed'
    } ${state.time}`;
  }
  if ($('#vote-maps')) $('#vote-maps').href = restaurantMapsUrl(v);
  if ($('#vote-dir')) $('#vote-dir').href = restaurantDirectionsUrl(v);
}

app.addEventListener('input', (e) => {
  if (['friends', 'price', 'extras'].includes(e.target.id)) {
    const v = Number(e.target.value);
    if (!Number.isFinite(v)) return;
    state[e.target.id] = Math.min(
      Number(e.target.max),
      Math.max(Number(e.target.min), v)
    );
    save();
    $('#subtotal').textContent = money(state.friends * state.price);
    $('#extra-total').textContent = money(state.extras);
    $('#total').textContent = money(total());
  }
});

app.addEventListener('change', (e) => {
  if (['venue','cuisine','date','time'].includes(e.target.id) && document.body.dataset.page === 'voting') {
    readVote();
    updateVoteSummary();
  }
});

const random = (a) => a[Math.floor(Math.random() * a.length)];
let rotation = 0;

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || (!app.contains(b) && !$('#restaurant-dialog').contains(b))) return;
  if (b.dataset.details) { openRestaurantDetails(b.dataset.details); return; }
  if (b.id === 'close-restaurant') { closeRestaurantDetails(); return; }
  if (b.dataset.mapPreview) { const r = restaurantsById.get(b.dataset.mapPreview); if (r && /^https:\/\/www\.google\.com\/maps\/embed\?pb=/.test(r.mapsEmbedUrl)) { const f=document.createElement('iframe'); f.src=r.mapsEmbedUrl; f.title='Google Maps location'; f.loading='lazy'; f.referrerPolicy='no-referrer-when-downgrade'; $('#map-preview').replaceChildren(f); b.hidden=true; } return; }

  if (b.dataset.fav !== undefined) {
    const id = b.dataset.fav;
    if (!restaurantsById.has(id)) return;
    const adding = !isFavourite(id);
    favourites = adding
      ? [...favourites, id]
      : favourites.filter((item) => item !== id);
    saveFavourites();
    refreshLocationUI();
    if ($('#restaurant-dialog').open) openRestaurantDetails(id);
    toast(adding ? 'Saved to favourites locally' : 'Removed from favourites');
    return;
  }

  if (b.dataset.choose !== undefined) {
    const id = b.dataset.choose;
    const chosen = restaurantsById.get(id);
    if (!chosen) return;
    selectVenue(id);
    refreshLocationUI();
    if ($('#restaurant-dialog').open) openRestaurantDetails(id);
    toast(`Selected party venue: ${chosen.name} (${chosen.area})`);
    return;
  }

  if (b.dataset.shareVenue !== undefined) {
    const chosen = restaurantsById.get(b.dataset.shareVenue);
    if (chosen) share(restaurantShareText(chosen));
    return;
  }

  if (b.dataset.cuisine !== undefined) {
    filterState.food = b.dataset.cuisine;
    drawVenues();
    return;
  }

  switch (b.id) {
    case 'load-more':
      visibleCount += PAGE_SIZE;
      drawVenues(false);
      break;
    case 'photos-only':
      filterState.photosOnly = !filterState.photosOnly;
      drawVenues();
      break;
    case 'fav-only':
      filterState.favOnly = !filterState.favOnly;
      drawVenues();
      break;
    case 'clear-filters':
    case 'empty-clear-filters':
      resetLocationFilters();
      break;
    case 'share-selected-venue':
      share(planText());
      break;
    case 'vote':
      readVote();
      state.votes = { venue: state.venue, food: state.food };
      save();
      updateVoteSummary();
      toast('Your vote saved locally on this device');
      break;
    case 'share-vote':
      readVote();
      share(planText());
      break;
    case 'spin': {
      const i = Math.floor(Math.random() * wheelItems.length);
      const target = (360 - (i * 60 + 30)) % 360;
      rotation += 720 + (((target - (rotation % 360)) + 360) % 360);
      const w = $('#wheel');
      const result = $('#spin-result');
      w.style.transform = `rotate(${rotation}deg)`;
      b.disabled = true;
      result.textContent = 'Investigating…';
      setTimeout(
        () => {
          b.disabled = false;
          result.textContent = 'Result: ' + wheelItems[i];
        },
        matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1450
      );
      break;
    }
    case 'yes':
      $('#reply').textContent = 'Super ra! Let us pick a date.';
      celebrate();
      break;
    case 'no':
      $('#reply').textContent = 'Okay bro, when you are ready!';
      break;
    case 'generate-excuse':
      $('#excuse').textContent = random([
        'Salary first month settle avvali ra!',
        'Weekend lo chuddam!',
        'Menu decide cheyyandi first!',
        'Budget meeting pending ra!'
      ]);
      break;
    case 'plan':
      state.status = 'planned';
      save();
      toast('Proposed plan saved locally');
      break;
    case 'share-plan':
    case 'share-complete':
      share(planText());
      break;
    case 'add-wish': {
      const w = $('#wish').value.trim();
      if (w) {
        state.wishes.push(w);
        save();
        render();
      }
      break;
    }
    case 'new-demand':
      $('#demand').textContent = random([
        'Tarun bro, mandi mission start cheddama?',
        'Job vachindi ra, party ekkada?',
        'Biryani ready, friends ready, nuvvu ready aa?'
      ]);
      break;
    case 'share-demand':
      share($('#demand').textContent);
      break;
    case 'meme':
      canvasDownload('meme');
      break;
    case 'certificate':
      canvasDownload('certificate');
      break;
    case 'finish':
      if (confirm('Has the actual party happened?')) {
        state.status = 'complete';
        save();
        render();
        celebrate();
      }
      break;
    case 'confetti':
      celebrate();
      break;
    case 'reset':
      if (confirm('Reset your local party data?')) {
        state = { ...defaults, wishes: [], votes: {} };
        favourites = [];
        save();
        saveFavourites();
        render();
      }
      break;
  }
});

function toggleMenu() {
  const open = $('#nav').classList.toggle('open');
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  $('#more-nav')?.setAttribute('aria-expanded', String(open));
}
$('#menu-toggle').addEventListener('click', toggleMenu);
$('#mobile-nav').addEventListener('click', e => { if (e.target.closest('#more-nav')) toggleMenu(); });
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) { $('#nav').classList.remove('open'); $('#menu-toggle').setAttribute('aria-expanded','false'); $('#more-nav')?.setAttribute('aria-expanded','false'); } });
$('#restaurant-dialog').addEventListener('close', () => { document.body.classList.remove('dialog-open'); $('#restaurant-details').replaceChildren(); });
$('#restaurant-dialog').addEventListener('click', e => { if (e.target === $('#restaurant-dialog')) closeRestaurantDetails(); });
document.addEventListener('error', e => { const img=e.target; if (!(img instanceof HTMLImageElement) || !img.dataset.fallback) return; const f=img.dataset.fallback; delete img.dataset.fallback; img.src=f; img.alt='Food illustration fallback'; img.closest('.foodicon').className='foodicon is-illustration'; const badge=img.parentElement.querySelector('.media-badge'); if (badge) badge.textContent='Food illustration'; }, true);

window.addEventListener('hashchange', render);
render();
