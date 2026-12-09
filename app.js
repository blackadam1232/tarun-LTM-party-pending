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

const RESPONSIBILITY_OPTIONS = [
  'Sponsored by Tarun',
  'Friends Split',
  'Custom Contribution',
  'To Be Decided'
];

const defaults = {
  venue: restaurants[0] ? restaurants[0].id : '',
  food: 'Mandi',
  date: '',
  time: '',
  friends: 10,
  price: 400,
  starters: 0,
  beverages: 0,
  desserts: 0,
  extras: 500,
  discountPct: 0,
  taxPct: 0,
  amountPaid: 0,
  paymentResponsibility: 'Sponsored by Tarun',
  paymentStatus: 'pending',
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

function clampNum(val, min, max, fallback, intOnly) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.min(max, Math.max(min, n));
  return intOnly ? Math.round(clamped) : Math.round(clamped * 100) / 100;
}

function sanitizeBillingState() {
  state.friends = clampNum(state.friends, 1, 500, defaults.friends, true);
  state.price = clampNum(state.price, 0, 100000, defaults.price);
  state.starters = clampNum(state.starters, 0, 100000, 0);
  state.beverages = clampNum(state.beverages, 0, 100000, 0);
  state.desserts = clampNum(state.desserts, 0, 100000, 0);
  state.extras = clampNum(state.extras, 0, 100000, defaults.extras);
  state.discountPct = clampNum(state.discountPct, 0, 100, 0);
  state.taxPct = clampNum(state.taxPct, 0, 100, 0);
  state.amountPaid = clampNum(state.amountPaid, 0, 10000000, 0);
  if (!RESPONSIBILITY_OPTIONS.includes(state.paymentResponsibility)) {
    state.paymentResponsibility = defaults.paymentResponsibility;
  }
  if (!['pending', 'partial', 'paid'].includes(state.paymentStatus)) {
    state.paymentStatus = 'pending';
  }
  if (!['pending', 'planned', 'complete'].includes(state.status)) {
    state.status = 'pending';
  }
}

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
  sanitizeBillingState();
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

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const money = (x) => {
  const safe = Math.max(0, round2(Number(x) || 0));
  const decimals = Number.isInteger(safe) ? 0 : 2;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(safe);
};

function calcBilling(s = state) {
  const guests = clampNum(s.friends, 1, 500, defaults.friends, true);
  const price = clampNum(s.price, 0, 100000, defaults.price);
  const starters = clampNum(s.starters, 0, 100000, 0);
  const beverages = clampNum(s.beverages, 0, 100000, 0);
  const desserts = clampNum(s.desserts, 0, 100000, 0);
  const extras = clampNum(s.extras, 0, 100000, 0);
  const foodSubtotal = round2(guests * price);
  const additionalExpenses = round2(starters + beverages + desserts + extras);
  const subtotal = round2(foodSubtotal + additionalExpenses);
  const discountPct = clampNum(s.discountPct, 0, 100, 0);
  const discountAmount = round2((subtotal * discountPct) / 100);
  const taxable = Math.max(0, round2(subtotal - discountAmount));
  const taxPct = clampNum(s.taxPct, 0, 100, 0);
  const taxAmount = round2((taxable * taxPct) / 100);
  const grandTotal = round2(taxable + taxAmount);
  const amountPaid = clampNum(s.amountPaid, 0, 10000000, 0);
  const balance = Math.max(0, round2(grandTotal - amountPaid));
  return {
    guests,
    price,
    starters,
    beverages,
    desserts,
    extras,
    foodSubtotal,
    additionalExpenses,
    subtotal,
    discountPct,
    discountAmount,
    taxable,
    taxPct,
    taxAmount,
    grandTotal,
    amountPaid,
    balance
  };
}

const total = () => calcBilling().grandTotal;

function responsibilityLabel(val = state.paymentResponsibility) {
  return val === 'Sponsored by Tarun'
    ? 'Sponsored by Tarun — proposed for fun'
    : val || 'Sponsored by Tarun — proposed for fun';
}

function getPaymentStamp(status = state.paymentStatus) {
  if (status === 'paid') {
    return { label: 'PARTY BILL SETTLED', tone: 'green', short: 'Paid' };
  }
  if (status === 'partial') {
    return { label: 'PARTIALLY SETTLED', tone: 'amber', short: 'Partially Paid' };
  }
  return { label: 'PARTY PAYMENT PENDING', tone: 'red', short: 'Pending' };
}

function getCelebrationStamp(status = state.status) {
  if (status === 'complete') return { label: 'MISSION COMPLETE', tone: 'green' };
  if (status === 'planned') return { label: 'PARTY PLANNED', tone: 'gold' };
  return { label: 'PARTY PENDING', tone: 'red' };
}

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
  const b = calcBilling();
  const when = `${state.date || 'TBD'}${state.time ? ' ' + state.time : ''}`;
  return `Tarun bro, party ivvu ra! 🎉\nVenue: ${venueLabel(v)}\nCategory: ${
    v.category === 'Both' ? 'Mandi / Biryani (Both)' : v.category
  }\nFood preference: ${state.food}\nProposed date: ${when}\nGuests: ${
    b.guests
  }\nPayment responsibility: ${responsibilityLabel()}\nEstimated total: ${money(
    b.grandTotal
  )}\nRemaining balance: ${money(b.balance)}\nPayment status: ${
    getPaymentStamp().short
  }\nMaps: ${restaurantMapsUrl(v)}`;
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
  const b = calcBilling();
  return `${heading('Party', 'Settlement')}<div class="grid"><div class="paper"><h2>Budget calculator</h2><label for="friends">Friends count</label><input id="friends" type="number" min="1" max="500" value="${
    b.guests
  }"><label for="price">Estimated food per person (₹)</label><input id="price" type="number" min="0" max="100000" value="${
    b.price
  }"><label for="extras">Other expenses (₹)</label><input id="extras" type="number" min="0" max="100000" value="${
    b.extras
  }"></div><div class="paper"><h2>Fictional party invoice</h2><p><b>Selected venue:</b> ${esc(
    venueLabel(v)
  )}</p><p><b>Payment responsibility:</b> ${esc(
    responsibilityLabel()
  )}</p><p><b>Payment status:</b> ${esc(getPaymentStamp().short)}</p><div class="actions"><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantMapsUrl(v)
  )}">View on Google Maps ↗</a><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(
    restaurantDirectionsUrl(v)
  )}">Get Directions ↗</a></div><hr><p>Food subtotal: <b id="subtotal">${money(
    b.foodSubtotal
  )}</b></p><p>Additional expenses: <b id="extra-total">${money(
    b.additionalExpenses
  )}</b></p>${
    b.discountPct > 0
      ? `<p>Discount (${b.discountPct}%): <b>- ${money(b.discountAmount)}</b></p>`
      : ''
  }${
    b.taxPct > 0
      ? `<p>Estimated tax (${b.taxPct}%): <b>${money(b.taxAmount)}</b></p>`
      : ''
  }<hr><p>Total estimate</p><strong class="metric" id="total">${money(
    b.grandTotal
  )}</strong><p>Remaining balance: <b>${money(
    b.balance
  )}</b></p><p>Illustrative only. Not a payment demand or restaurant quotation. Saved locally on this device only.</p><div class="actions"><button type="button" id="plan" class="success">Save proposed plan</button><button type="button" id="share-plan">Share on WhatsApp</button>${link(
    '#complete',
    'Open Certificate & Full Billing →'
  )}</div></div></div>`;
}

function friends() {
  return `${heading('Friends', 'Zone')}<div class="grid"><div class="paper"><h2>Leave a wish</h2><label for="wish">Message</label><textarea id="wish" maxlength="300" placeholder="Congratulations bro!"></textarea><button type="button" id="add-wish">Save wish locally</button><div id="wishes">${state.wishes
    .map((w) => `<p>${esc(w)}</p>`)
    .join('')}</div></div><div class="panel"><h2>Party demand generator</h2><p id="demand">Job vachindi ra... Party ivvu ra!</p><div class="actions"><button type="button" id="new-demand">Generate</button><button type="button" id="share-demand" class="success">Share on WhatsApp</button></div></div><div class="panel"><h2>Placement meme</h2>${portrait}<p class="gold">Job secured. Party not found.</p><button type="button" id="meme">Save meme image</button></div></div>`;
}

const OFFICIAL_DISCLAIMER =
  "Unofficial friends' celebration certificate. Not issued by LTM. Billing amounts are illustrative party estimates, not an official restaurant invoice or payment demand.";

function formatBreakdownNotes(b) {
  const parts = [];
  if (b.starters > 0) parts.push(`Starters ${money(b.starters)}`);
  if (b.beverages > 0) parts.push(`Beverages ${money(b.beverages)}`);
  if (b.desserts > 0) parts.push(`Desserts ${money(b.desserts)}`);
  if (b.extras > 0) parts.push(`Other ${money(b.extras)}`);
  return parts.join(', ');
}

function renderLaurelSideSvg(mirror) {
  return `<svg class="cert-laurel ${mirror ? 'is-right' : 'is-left'}" viewBox="0 0 90 150" aria-hidden="true">
    <path d="M72 135C36 108 26 62 56 16" fill="none" stroke="#a6751b" stroke-width="3"/>
    ${[126, 110, 93, 76, 59, 42, 26]
      .map(
        (y, idx) =>
          `<ellipse cx="${36 + (idx % 2) * 14}" cy="${y}" rx="13" ry="6" transform="rotate(${-32 + idx * 5} ${
            36 + (idx % 2) * 14
          } ${y})" fill="#d4a038" stroke="#7d5510" stroke-width="1"/>`
      )
      .join('')}
  </svg>`;
}

function renderGoldMedalSvg() {
  return `<svg class="cert-medal-svg" viewBox="0 0 110 140" role="img" aria-label="Commemorative embossed gold medal">
    <polygon points="34,76 22,135 42,120 52,136 55,76" fill="#9f1723"/>
    <polygon points="56,76 58,136 69,120 88,135 76,76" fill="#7c101a"/>
    <circle cx="55" cy="46" r="36" fill="#b47f1e" stroke="#6f480a" stroke-width="3" stroke-dasharray="6 3"/>
    <circle cx="55" cy="46" r="29" fill="url(#goldGrad)" stroke="#7c520d" stroke-width="2"/>
    <defs><radialGradient id="goldGrad" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff3b8"/><stop offset="55%" stop-color="#d8a238"/><stop offset="100%" stop-color="#8b5e11"/></radialGradient></defs>
    <text x="55" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="bold" fill="#472a04">LTM</text>
    <text x="55" y="56" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" font-weight="bold" fill="#472a04">★ OFFER ★</text>
  </svg>`;
}

function renderRubberStampSvg(idPrefix) {
  return `<svg class="ltm-rubber-stamp" viewBox="0 0 220 220" role="img" aria-label="Unofficial LTM placement achievement stamp created by friends">
    <defs>
      <path id="${idPrefix}-topArc" d="M 32,110 A 78,78 0 1,1 188,110"/>
      <path id="${idPrefix}-botArc" d="M 30,115 A 80,80 0 0,0 190,115"/>
    </defs>
    <circle cx="110" cy="110" r="102" fill="rgba(180,27,41,0.04)" stroke="#b41b29" stroke-width="5" stroke-dasharray="14 2 22 1 10 2"/>
    <circle cx="110" cy="110" r="93" fill="none" stroke="#b41b29" stroke-width="2"/>
    <circle cx="110" cy="110" r="62" fill="none" stroke="#b41b29" stroke-width="2"/>
    <text fill="#b41b29" font-family="Georgia,serif" font-size="10.2" font-weight="bold" letter-spacing="1.2">
      <textPath href="#${idPrefix}-topArc" startOffset="50%" text-anchor="middle">LTM PLACEMENT ACHIEVEMENT</textPath>
    </text>
    <text fill="#b41b29" font-family="Georgia,serif" font-size="10" font-weight="bold" letter-spacing="1.3">
      <textPath href="#${idPrefix}-botArc" startOffset="50%" text-anchor="middle">★ FRIENDS ASSOCIATION ★</textPath>
    </text>
    <text x="110" y="92" text-anchor="middle" font-family="Impact,Arial,sans-serif" font-size="13.5" fill="#b41b29" letter-spacing="0.6">OFFER SECURED</text>
    <text x="110" y="109" text-anchor="middle" font-family="Georgia,serif" font-size="8.6" font-weight="bold" fill="#b41b29">PLACEMENT SUCCESSFUL</text>
    <circle cx="110" cy="139" r="15" fill="#157f47"/>
    <path d="M 103 139 l 5 5 l 10 -11" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function buildExportData() {
  const v = currentVenue();
  const b = calcBilling();
  const payStamp = getPaymentStamp();
  const celStamp = getCelebrationStamp();
  const catLabel = v.category === 'Both' ? 'Mandi / Biryani (Both)' : v.category;
  const imgNote =
    v.photoKind === 'branch-exterior'
      ? 'Branch storefront photo'
      : v.photoKind === 'signature-food'
      ? 'Brand-associated signature dish photo'
      : v.photoKind === 'representative'
      ? 'Representative AI food illustration (not actual branch dish)'
      : 'Illustrative venue icon';
  return {
    venueName: v.name,
    venueType: catLabel,
    venueArea: v.area,
    venueAddress: v.address || `${v.area}, Hyderabad, Telangana`,
    venueImage: v.image,
    imageNote: imgNote,
    mapsUrl: restaurantMapsUrl(v),
    directionsUrl: restaurantDirectionsUrl(v),
    proposedDate: state.date || 'To be decided',
    proposedTime: state.time || 'To be decided',
    billing: b,
    additionalBreakdown: formatBreakdownNotes(b),
    responsibilityLabel: responsibilityLabel(),
    paymentStatusLabel: payStamp.short,
    paymentStamp: payStamp,
    celebrationStamp: celStamp,
    fmtMoney: money
  };
}

function certBillingRowsHtml(d) {
  const b = d.billing;
  const extraNote = d.additionalBreakdown ? ` (${esc(d.additionalBreakdown)})` : '';
  const rows = [
    ['Invoice Reference', 'LTM-PARTY-001'],
    ['Party Host', 'Ramagiri Tarun Siddhratha'],
    ['Company', 'LTM'],
    ['Occasion', 'Placement Celebration'],
    ['Selected Restaurant', d.venueName],
    ['Restaurant Category', d.venueType],
    ['Restaurant Locality', d.venueArea],
    ['Full Address', d.venueAddress],
    ['Proposed Party Date', d.proposedDate],
    ['Proposed Party Time', d.proposedTime],
    ['Number of Friends', String(b.guests)],
    ['Food Cost per Person', money(b.price)],
    ['Additional Expenses', `${money(b.additionalExpenses)}${extraNote}`],
    ['Discount', b.discountPct > 0 ? `- ${money(b.discountAmount)} (${b.discountPct}%)` : 'None (0%)'],
    ['Estimated Tax', b.taxPct > 0 ? `${money(b.taxAmount)} (${b.taxPct}% estimate)` : '₹0 (0%)'],
    ['Estimated Total', money(b.grandTotal)],
    ['Amount Paid / Balance', `${money(b.amountPaid)} paid · Bal: ${money(b.balance)}`],
    ['Payment Responsibility', d.responsibilityLabel],
    ['Party Payment Status', d.paymentStatusLabel]
  ];
  return rows
    .map(
      ([k, val]) =>
        `<tr><th scope="row">${esc(k)}</th><td>${esc(val)}</td></tr>`
    )
    .join('');
}

function certificateMarkup(idSuffix = 'preview') {
  const d = buildExportData();
  const qrSvg =
    globalThis.CelebrationExports && CelebrationExports.createQrSvg
      ? CelebrationExports.createQrSvg(d.mapsUrl, 3)
      : '';
  return `<article class="cert-parchment">
    <div class="cert-ornament-inner">
      <div class="cert-left">
        <div class="cert-kicker">CASE LTM-001 · UNOFFICIAL FRIENDS ASSOCIATION KEEPSAKE</div>
        <h2 class="cert-title">CERTIFICATE OF PLACEMENT &amp; PARTY COMMITMENT</h2>
        <div class="cert-portrait-row">
          ${renderLaurelSideSvg(false)}
          <div class="cert-avatar-frame"><img src="assets/tarun.webp" alt="Ramagiri Tarun Siddhratha portrait"></div>
          ${renderLaurelSideSvg(true)}
        </div>
        <p class="cert-presented">Presented with pride to</p>
        <div class="cert-ribbon"><span>RAMAGIRI TARUN SIDDHRATHA</span></div>
        <h3 class="cert-achievement">Successfully Secured a Job Offer at LTM</h3>
        <p class="cert-message">Congratulations on your placement! Your hard work has paid off. Your friends are proud of your achievement and eagerly await the placement celebration.</p>
        <div class="cert-seals-row">
          ${renderGoldMedalSvg()}
          <div class="cert-stamp-box">${renderRubberStampSvg('cert-' + idSuffix)}<span class="stamp-micro">Unofficial Friends Keepsake · Not an LTM Seal</span></div>
          <div class="cert-qr-box"><div class="qr-svg-wrap">${qrSvg}</div><span>Scan for Maps</span></div>
        </div>
        <div class="cert-status-strip">
          <span class="status-pill tone-green">LTM OFFER SECURED</span>
          <span class="status-pill tone-${esc(d.paymentStamp.tone)}">${esc(d.paymentStamp.label)}</span>
          <span class="status-pill tone-${esc(d.celebrationStamp.tone)}">${esc(d.celebrationStamp.label)}</span>
        </div>
      </div>
      <div class="cert-right">
        <div class="cert-ledger-head">PARTY BILLING &amp; VENUE COMMITMENT</div>
        <table class="cert-bill-table"><tbody>${certBillingRowsHtml(d)}</tbody></table>
      </div>
      <div class="cert-footer">
        <p class="cert-tagline">“Location fix ayyindi. Bill kuda ready!”</p>
        <p class="cert-disclaimer">${esc(OFFICIAL_DISCLAIMER)}</p>
      </div>
    </div>
  </article>`;
}

function buildPrintInvoiceHtml() {
  const d = buildExportData();
  const b = d.billing;
  const qrSvg =
    globalThis.CelebrationExports && CelebrationExports.createQrSvg
      ? CelebrationExports.createQrSvg(d.mapsUrl, 3)
      : '';
  return `<section class="a4-invoice-sheet">
    <div class="a4-inv-head">
      <img src="assets/tarun.webp" alt="Ramagiri Tarun Siddhratha">
      <div>
        <div class="eyebrow">CASE LTM-001 · PLACEMENT CELEBRATION ESTIMATE</div>
        <h2>PARTY INVOICE · LTM-PARTY-001</h2>
        <p>Host: Ramagiri Tarun Siddhratha · Company: LTM · Responsibility: ${esc(d.responsibilityLabel)}</p>
      </div>
    </div>
    <div class="cert-status-strip" style="margin:12px 0">
      <span class="status-pill tone-green">LTM OFFER SECURED</span>
      <span class="status-pill tone-${esc(d.paymentStamp.tone)}">${esc(d.paymentStamp.label)}</span>
      <span class="status-pill tone-${esc(d.celebrationStamp.tone)}">${esc(d.celebrationStamp.label)}</span>
    </div>
    <div class="a4-inv-venue">
      <div>
        <strong>SELECTED VENUE: ${esc(d.venueName)} — ${esc(d.venueArea)}</strong>
        <p>Category: ${esc(d.venueType)} · Schedule: ${esc(d.proposedDate)} ${esc(d.proposedTime)}</p>
        <p>${esc(d.venueAddress)} (${esc(d.imageNote)})</p>
      </div>
      <div class="qr-svg-wrap">${qrSvg}</div>
    </div>
    <table class="cert-bill-table a4-table"><tbody>
      <tr><th>Guests × Food cost / guest (${b.guests} × ${money(b.price)})</th><td>${money(b.foodSubtotal)}</td></tr>
      <tr><th>Starters</th><td>${money(b.starters)}</td></tr>
      <tr><th>Beverages</th><td>${money(b.beverages)}</td></tr>
      <tr><th>Desserts</th><td>${money(b.desserts)}</td></tr>
      <tr><th>Other expenses</th><td>${money(b.extras)}</td></tr>
      <tr><th>Additional expenses total</th><td>${money(b.additionalExpenses)}</td></tr>
      <tr><th>Subtotal</th><td>${money(b.subtotal)}</td></tr>
      <tr><th>Discount (${b.discountPct}%)</th><td>- ${money(b.discountAmount)}</td></tr>
      <tr><th>Taxable amount</th><td>${money(b.taxable)}</td></tr>
      <tr><th>Estimated tax (${b.taxPct}% illustrative estimate)</th><td>${money(b.taxAmount)}</td></tr>
      <tr><th><strong>Estimated Grand Total</strong></th><td><strong>${money(b.grandTotal)}</strong></td></tr>
      <tr><th>Amount Already Paid</th><td>${money(b.amountPaid)}</td></tr>
      <tr><th><strong>Remaining Balance</strong></th><td><strong>${money(b.balance)}</strong></td></tr>
    </tbody></table>
    <p class="cert-tagline">“Placement success, party next!”</p>
    <p class="cert-disclaimer">${esc(OFFICIAL_DISCLAIMER)}</p>
  </section>`;
}

function complete() {
  const v = currentVenue();
  const d = buildExportData();
  const b = d.billing;
  const qrSvg =
    globalThis.CelebrationExports && CelebrationExports.createQrSvg
      ? CelebrationExports.createQrSvg(d.mapsUrl, 4)
      : '';
  const [, badgeLabel, imgAlt] = photoMeta(v);

  return `${heading('Mission', state.status === 'complete' ? 'Complete' : 'Celebration')}
  <div class="telugu-banner" aria-label="Celebration notes">
    <p class="gold lead-quote">Job vachindi ra... Party ivvu ra!</p>
    <div class="telugu-pills">
      <span class="pill-chip">LTM offer secured. Party still pending!</span>
      <span class="pill-chip">Location fix ayyindi. Bill kuda ready!</span>
      <span class="pill-chip">Placement success, party next!</span>
    </div>
  </div>
  <div class="celebration-layout" id="cert-print-root">
    <div class="celebration-main">
      <section class="panel cert-section" id="cert-section" aria-labelledby="cert-preview-heading">
        <div class="section-head" style="margin-top:0">
          <div><div class="eyebrow">A4 Landscape Preview · 300 DPI Export Ready</div><h2 id="cert-preview-heading">Placement Certificate &amp; Billing Commitment</h2></div>
          <button type="button" class="secondary" id="expand-cert">Expand Fullscreen ⤢</button>
        </div>
        <div class="cert-preview-scroll" id="cert-live-preview">${certificateMarkup('live')}</div>
      </section>

      <section class="panel stamp-showcase" id="stamp-section" aria-labelledby="stamp-heading">
        <div class="stamp-showcase-grid">
          <div class="stamp-showcase-seal">${renderRubberStampSvg('showcase')}</div>
          <div>
            <div class="eyebrow">Commemorative Verification</div>
            <h2 id="stamp-heading">LTM Offer Achievement Stamp</h2>
            <p class="muted">Unofficial commemorative celebration stamp crafted by friends to celebrate Ramagiri Tarun Siddhratha's placement at LTM. Not an official LTM company seal or employment document.</p>
            <div class="cert-status-strip" id="dynamic-stamps-panel">
              <span class="status-pill tone-green">LTM OFFER SECURED</span>
              <span class="status-pill tone-${esc(d.paymentStamp.tone)}" id="stamp-payment">${esc(d.paymentStamp.label)}</span>
              <span class="status-pill tone-${esc(d.celebrationStamp.tone)}" id="stamp-celebration">${esc(d.celebrationStamp.label)}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="panel complete-venue-card" id="venue-section" aria-labelledby="venue-card-heading">
        <div class="section-head" style="margin-top:0">
          <div><div class="eyebrow">Live Dataset Integration · Zero Hardcoding</div><h2 id="venue-card-heading">Selected Celebration Restaurant</h2></div>
          ${link('#locations', 'Browse all 80 locations →')}
        </div>
        <div class="mc-venue-switch">
          <label for="complete-venue">Select celebration restaurant</label>
          <select id="complete-venue">${options()}</select>
        </div>
        <div class="mc-venue-body" id="mc-venue-details">
          <div class="foodicon ${photoMeta(v)[0]}">
            <img src="${esc(v.image)}" data-fallback="${esc(v.fallbackImage)}" alt="${esc(imgAlt)}" loading="eager" decoding="async" width="800" height="450">
            <span class="evidence-num overlay-tl">Evidence #${evidenceNumbers.get(v.id)}</span>
            <span class="media-badge overlay-br">${esc(badgeLabel)}</span>
          </div>
          <div class="mc-venue-info">
            <div class="venue-meta"><span class="tag">${esc(d.venueType)}</span><span class="verify-tag ${v.verification === 'Verified Branch' ? 'verified' : 'candidate'}">${esc(v.verification)}</span></div>
            <h3 id="mc-venue-title">${esc(v.name)}</h3>
            <p class="locality">📍 ${esc(v.area)}</p>
            <p class="venue-detail"><b>Address:</b> ${esc(d.venueAddress)}</p>
            <p class="venue-detail"><b>Image label:</b> ${esc(d.imageNote)}</p>
            <div class="mc-qr-inline">
              <div class="qr-svg-wrap">${qrSvg}</div>
              <div>
                <b>Local QR Code for Google Maps</b>
                <p class="muted">Generated offline inside the browser for ${esc(v.name)}.</p>
              </div>
            </div>
            <div class="actions venue-actions compact-actions">
              <a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(d.mapsUrl)}">View on Google Maps ↗</a>
              <a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(d.directionsUrl)}">Directions ↗</a>
              <a class="btn secondary" target="_blank" rel="noopener noreferrer" href="${esc(d.mapsUrl)}">Photos &amp; Reviews ↗</a>
            </div>
          </div>
        </div>
      </section>
    </div>

    <aside class="panel celebration-billing-panel" aria-labelledby="billing-panel-heading">
      <div class="eyebrow">Party Plan &amp; Billing</div>
      <h2 id="billing-panel-heading">${esc(d.venueName)} — ${esc(d.venueArea)}</h2>
      <p class="muted" id="billing-venue-addr">${esc(d.venueAddress)}</p>

      <div class="billing-inputs-grid" id="billing-inputs">
        <div><label for="mc-friends">Number of guests</label><input id="mc-friends" data-bill="friends" type="number" min="1" max="500" step="1" value="${b.guests}"></div>
        <div><label for="mc-price">Food cost / guest (₹)</label><input id="mc-price" data-bill="price" type="number" min="0" max="100000" step="10" value="${b.price}"></div>
        <div><label for="mc-starters">Starters (₹)</label><input id="mc-starters" data-bill="starters" type="number" min="0" max="100000" step="10" value="${b.starters}"></div>
        <div><label for="mc-beverages">Beverages (₹)</label><input id="mc-beverages" data-bill="beverages" type="number" min="0" max="100000" step="10" value="${b.beverages}"></div>
        <div><label for="mc-desserts">Desserts (₹)</label><input id="mc-desserts" data-bill="desserts" type="number" min="0" max="100000" step="10" value="${b.desserts}"></div>
        <div><label for="mc-extras">Other expenses (₹)</label><input id="mc-extras" data-bill="extras" type="number" min="0" max="100000" step="10" value="${b.extras}"></div>
        <div><label for="mc-discountPct">Discount (%)</label><input id="mc-discountPct" data-bill="discountPct" type="number" min="0" max="100" step="0.5" value="${b.discountPct}"></div>
        <div><label for="mc-taxPct">Optional tax (%)</label><input id="mc-taxPct" data-bill="taxPct" type="number" min="0" max="100" step="0.5" value="${b.taxPct}"></div>
        <div class="span-2"><label for="mc-amountPaid">Amount already paid (₹)</label><input id="mc-amountPaid" data-bill="amountPaid" type="number" min="0" max="10000000" step="10" value="${b.amountPaid}"></div>
      </div>
      <p class="muted" style="font-size:.78rem;margin-top:6px">Tax and amounts default to zero. Optional tax is an illustrative estimate only, not a verified restaurant tax invoice.</p>

      <div class="billing-totals-card" id="billing-totals-card">
        <div class="bill-row"><span>Food subtotal (${b.guests} × ${money(b.price)})</span><b id="mc-food-sub">${money(b.foodSubtotal)}</b></div>
        <div class="bill-row"><span>Additional expenses</span><b id="mc-add-exp">${money(b.additionalExpenses)}</b></div>
        <div class="bill-row"><span>Subtotal</span><b id="mc-subtotal">${money(b.subtotal)}</b></div>
        <div class="bill-row"><span>Discount (<span id="mc-disc-pct">${b.discountPct}</span>%)</span><b id="mc-discount-amt">- ${money(b.discountAmount)}</b></div>
        <div class="bill-row"><span>Taxable amount</span><b id="mc-taxable">${money(b.taxable)}</b></div>
        <div class="bill-row"><span>Estimated tax (<span id="mc-tax-pct">${b.taxPct}</span>%)</span><b id="mc-tax-amt">${money(b.taxAmount)}</b></div>
        <div class="bill-grand-row">
          <div><span>ESTIMATED GRAND TOTAL</span><strong class="metric gold" id="mc-grand-total">${money(b.grandTotal)}</strong></div>
          <div><span>REMAINING BALANCE</span><strong class="metric ${b.balance === 0 ? 'green' : 'red'}" id="mc-balance">${money(b.balance)}</strong></div>
        </div>
        <p class="muted" style="margin:6px 0 0;font-size:.8rem">Amount paid: <b id="mc-paid">${money(b.amountPaid)}</b></p>
      </div>

      <div class="responsibility-block">
        <label for="mc-responsibility">Payment responsibility</label>
        <select id="mc-responsibility">${RESPONSIBILITY_OPTIONS.map((opt) => `<option value="${esc(opt)}" ${state.paymentResponsibility === opt ? 'selected' : ''}>${esc(opt === 'Sponsored by Tarun' ? 'Sponsored by Tarun — proposed for fun' : opt)}</option>`).join('')}</select>
        <div class="billing-inputs-grid" style="margin-top:10px">
          <div><label for="mc-date">Proposed date</label><input type="date" id="mc-date" value="${esc(state.date)}"></div>
          <div><label for="mc-time">Proposed time</label><input type="time" id="mc-time" value="${esc(state.time)}"></div>
        </div>
      </div>

      <div class="status-controls-block">
        <label>Party payment status (manual only — no online payments)</label>
        <div class="pill-group">
          ${[['pending', 'Pending'], ['partial', 'Partially Paid'], ['paid', 'Paid']]
            .map(
              ([val, lbl]) =>
                `<button type="button" class="pill ${state.paymentStatus === val ? 'success' : 'secondary'}" data-pay-status="${val}" aria-pressed="${state.paymentStatus === val}">${lbl}</button>`
            )
            .join('')}
        </div>
        <div class="actions" style="margin-top:12px">
          <button type="button" id="plan" class="${state.status === 'planned' ? 'success' : 'secondary'}">Party Planned</button>
          <button type="button" id="finish" class="success">Mark party celebrated</button>
          <button type="button" id="confetti">Celebrate 🎉</button>
          <button type="button" id="reset" class="secondary">Reset local plan</button>
        </div>
      </div>

      <div class="export-actions-block">
        <div class="eyebrow" style="margin-bottom:8px">Exports &amp; Actions (100% Browser-Side)</div>
        <div class="export-btn-grid">
          <button type="button" id="download-cert-png">Download Certificate (PNG)</button>
          <button type="button" id="download-invoice-pdf">Download Party Invoice (PDF)</button>
          <button type="button" id="print-certificate" class="secondary">Print Certificate (A4)</button>
          <button type="button" id="print-invoice" class="secondary">Print Invoice (A4)</button>
          <button type="button" id="share-complete" class="success">Share Party Plan on WhatsApp</button>
          <a class="btn secondary" id="mc-open-maps" target="_blank" rel="noopener noreferrer" href="${esc(d.mapsUrl)}">View Restaurant on Maps ↗</a>
        </div>
      </div>

      ${localNotice}
      <p class="cert-disclaimer-dark">${esc(OFFICIAL_DISCLAIMER)}</p>
    </aside>
  </div>
  <div id="invoice-print-sheet" class="print-only-sheet">${buildPrintInvoiceHtml()}</div>`;
}

function refreshCompleteLiveSections() {
  if (document.body.dataset.page !== 'complete') return;
  const d = buildExportData();
  const b = d.billing;
  const setTxt = (id, val) => {
    const el = $(id);
    if (el) el.textContent = val;
  };
  setTxt('#mc-food-sub', money(b.foodSubtotal));
  const rowFood = $('#billing-totals-card .bill-row span');
  if (rowFood) rowFood.textContent = `Food subtotal (${b.guests} × ${money(b.price)})`;
  setTxt('#mc-add-exp', money(b.additionalExpenses));
  setTxt('#mc-subtotal', money(b.subtotal));
  setTxt('#mc-disc-pct', String(b.discountPct));
  setTxt('#mc-discount-amt', `- ${money(b.discountAmount)}`);
  setTxt('#mc-taxable', money(b.taxable));
  setTxt('#mc-tax-pct', String(b.taxPct));
  setTxt('#mc-tax-amt', money(b.taxAmount));
  setTxt('#mc-grand-total', money(b.grandTotal));
  const balEl = $('#mc-balance');
  if (balEl) {
    balEl.textContent = money(b.balance);
    balEl.className = `metric ${b.balance === 0 ? 'green' : 'red'}`;
  }
  setTxt('#mc-paid', money(b.amountPaid));
  setTxt('#billing-panel-heading', `${d.venueName} — ${d.venueArea}`);
  setTxt('#billing-venue-addr', d.venueAddress);
  if ($('#mc-open-maps')) $('#mc-open-maps').href = d.mapsUrl;

  if ($('#cert-live-preview')) $('#cert-live-preview').innerHTML = certificateMarkup('live');
  if ($('#cert-fullscreen-dialog')?.open) $('#cert-fullscreen-body').innerHTML = certificateMarkup('fs');
  if ($('#invoice-print-sheet')) $('#invoice-print-sheet').innerHTML = buildPrintInvoiceHtml();

  const pStamp = $('#stamp-payment');
  if (pStamp) {
    pStamp.textContent = d.paymentStamp.label;
    pStamp.className = `status-pill tone-${d.paymentStamp.tone}`;
  }
  const cStamp = $('#stamp-celebration');
  if (cStamp) {
    cStamp.textContent = d.celebrationStamp.label;
    cStamp.className = `status-pill tone-${d.celebrationStamp.tone}`;
  }
}

function openCertFullscreen() {
  const dlg = $('#cert-fullscreen-dialog');
  if (!dlg) return;
  $('#cert-fullscreen-body').innerHTML = certificateMarkup('fs');
  if (!dlg.open) {
    dlg.showModal();
    document.body.classList.add('dialog-open');
  }
}

function closeCertFullscreen() {
  const dlg = $('#cert-fullscreen-dialog');
  if (dlg && dlg.open) dlg.close();
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function triggerCertPngDownload() {
  try {
    toast('Generating high-resolution 300 DPI certificate…');
    const c = await CelebrationExports.renderCertificateCanvas(buildExportData());
    const a = document.createElement('a');
    a.download = 'tarun-ltm-placement-certificate.png';
    a.href = c.toDataURL('image/png');
    a.click();
    toast('Certificate PNG downloaded');
  } catch (err) {
    toast('Use http://127.0.0.1:8000 or live site for PNG export (print works anytime).');
  }
}

async function triggerInvoicePdfDownload() {
  try {
    toast('Generating A4 Party Invoice PDF…');
    const c = await CelebrationExports.renderInvoicePdfCanvas(buildExportData());
    const blob = StaticPdfExport.buildPdfFromCanvas(c, {
      orientation: 'portrait',
      title: 'LTM-PARTY-001 Party Invoice'
    });
    triggerBlobDownload(blob, 'LTM-PARTY-001-party-invoice.pdf');
    toast('Party Invoice PDF downloaded');
  } catch (err) {
    toast('Use http://127.0.0.1:8000 or live site for PDF export (print works anytime).');
  }
}

function triggerPrintMode(mode) {
  document.body.dataset.printMode = mode;
  let styleTag = $('#dynamic-print-page');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'dynamic-print-page';
    document.head.appendChild(styleTag);
  }
  styleTag.textContent =
    mode === 'invoice'
      ? '@page { size: A4 portrait; margin: 10mm; }'
      : '@page { size: A4 landscape; margin: 6mm; }';
  window.print();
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
  closeCertFullscreen();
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
    state[e.target.id] = clampNum(v, Number(e.target.min), Number(e.target.max), state[e.target.id], e.target.id === 'friends');
    save();
    const b = calcBilling();
    if ($('#subtotal')) $('#subtotal').textContent = money(b.foodSubtotal);
    if ($('#extra-total')) $('#extra-total').textContent = money(b.additionalExpenses);
    if ($('#total')) $('#total').textContent = money(b.grandTotal);
  }
  const billField = e.target.dataset.bill;
  if (billField) {
    const raw = e.target.value.trim();
    if (raw === '') {
      state[billField] = billField === 'friends' ? 1 : 0;
    } else {
      const val = Number(raw);
      if (!Number.isFinite(val)) return;
      state[billField] = clampNum(
        val,
        Number(e.target.min || 0),
        Number(e.target.max || 10000000),
        state[billField],
        billField === 'friends'
      );
      if (val < Number(e.target.min || 0)) e.target.value = String(state[billField]);
    }
    save();
    refreshCompleteLiveSections();
  }
});

app.addEventListener('change', (e) => {
  if (['venue','cuisine','date','time'].includes(e.target.id) && document.body.dataset.page === 'voting') {
    readVote();
    updateVoteSummary();
  }
  if (document.body.dataset.page === 'complete') {
    if (e.target.id === 'complete-venue' && restaurantsById.has(e.target.value)) {
      selectVenue(e.target.value);
      render();
      toast(`Updated destination: ${currentVenue().name}`);
    } else if (e.target.id === 'mc-responsibility' && RESPONSIBILITY_OPTIONS.includes(e.target.value)) {
      state.paymentResponsibility = e.target.value;
      save();
      refreshCompleteLiveSections();
      toast(`Responsibility: ${responsibilityLabel()}`);
    } else if (e.target.id === 'mc-date') {
      state.date = e.target.value;
      save();
      refreshCompleteLiveSections();
    } else if (e.target.id === 'mc-time') {
      state.time = e.target.value;
      save();
      refreshCompleteLiveSections();
    }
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

  if (b.dataset.payStatus !== undefined) {
    if (['pending', 'partial', 'paid'].includes(b.dataset.payStatus)) {
      state.paymentStatus = b.dataset.payStatus;
      save();
      document.querySelectorAll('[data-pay-status]').forEach((btn) => {
        const active = btn.dataset.payStatus === state.paymentStatus;
        btn.className = `pill ${active ? 'success' : 'secondary'}`;
        btn.setAttribute('aria-pressed', String(active));
      });
      refreshCompleteLiveSections();
      toast(`Payment status: ${getPaymentStamp().short}`);
    }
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
      if (document.body.dataset.page === 'complete') render();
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
    case 'expand-cert':
      openCertFullscreen();
      break;
    case 'close-cert-fullscreen':
      closeCertFullscreen();
      break;
    case 'download-cert-png':
    case 'certificate':
      triggerCertPngDownload();
      break;
    case 'download-invoice-pdf':
      triggerInvoicePdfDownload();
      break;
    case 'print-certificate':
      triggerPrintMode('certificate');
      break;
    case 'print-invoice':
      triggerPrintMode('invoice');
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
$('#cert-fullscreen-dialog')?.addEventListener('close', () => { document.body.classList.remove('dialog-open'); $('#cert-fullscreen-body').replaceChildren(); });
$('#cert-fullscreen-dialog')?.addEventListener('click', e => { if (e.target === $('#cert-fullscreen-dialog')) closeCertFullscreen(); });
$('#close-cert-fullscreen')?.addEventListener('click', closeCertFullscreen);
window.addEventListener('afterprint', () => { delete document.body.dataset.printMode; });
document.addEventListener('error', e => { const img=e.target; if (!(img instanceof HTMLImageElement) || !img.dataset.fallback) return; const f=img.dataset.fallback; delete img.dataset.fallback; img.src=f; img.alt='Food illustration fallback'; img.closest('.foodicon').className='foodicon is-illustration'; const badge=img.parentElement.querySelector('.media-badge'); if (badge) badge.textContent='Food illustration'; }, true);

window.addEventListener('hashchange', render);
render();
