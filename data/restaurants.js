'use strict';

const areas = [
  'Gandimaisamma',
  'Bahadurpally',
  'Dundigal',
  'Kukatpally',
  'KPHB Colony',
  'JNTU',
  'Nizampet',
  'Pragathi Nagar',
  'Hyder Nagar',
  'Chintal',
  'IDPL',
  'Gajularamaram',
  'Shapur Nagar',
  'Jeedimetla',
  'Balanagar',
  'Suraram',
  'Quthbullapur',
  'Suchitra',
  'Kompally',
  'Bachupally'
];

const imageByCategory = {
  Mandi: 'assets/icons/mandi.svg',
  Biryani: 'assets/icons/biryani.svg',
  Both: 'assets/icons/both.svg'
};

const LAST_VERIFIED = '2026-12-09';

const representativeFood = {
  Mandi: ['chicken-mandi', 'mutton-mandi', 'mixed-mandi'],
  Biryani: ['chicken-biryani', 'mutton-biryani', 'fry-biryani'],
  Both: ['mixed-mandi', 'chicken-biryani', 'chicken-mandi']
};
function makeRestaurant(entry, index) {
  const isVegetarian = /vegetarian|\bveg shanti/i.test(entry.name + ' ' + (entry.specialties || ''));
  const fallbackImage = isVegetarian ? 'assets/icons/vegetarian.svg' : imageByCategory[entry.category] || 'assets/icons/both.svg';
  const variants = representativeFood[entry.category] || representativeFood.Both;
  const choice = /fry.piece|fry biryani/i.test(entry.specialties || '') && entry.category === 'Biryani' ? 'fry-biryani' : variants[index % variants.length];
  const representative = !entry.image && !isVegetarian;
  const image = entry.image || (representative ? `assets/restaurants/representative-${choice}.webp` : fallbackImage);
  const photoKind = entry.photoKind || (entry.image ? 'branch-exterior' : representative ? 'representative' : 'illustration');
  const isRealPhoto = ['branch-exterior', 'signature-food'].includes(photoKind);
  return {
    id: entry.id,
    name: entry.name,
    area: entry.area,
    address: entry.address || '',
    category: entry.category,
    specialties: entry.specialties || '',
    image,
    fallbackImage,
    isRealPhoto,
    photoKind,
    imageSource: entry.imageSource || (representative ? 'Generated representative food imagery — not restaurant-specific' : 'Local project illustration'),
    imageCredit:
      entry.imageCredit ||
      (representative ? 'AI-generated illustrative food photograph; not an actual dish from this branch.' : 'Local vector artwork; view Maps for branch photos.'),
    mapsUrl: entry.mapsUrl || '',
    mapsEmbedUrl: entry.mapsEmbedUrl || '',
    referenceUrl: entry.referenceUrl || '',
    placeId: entry.placeId || '',
    officialWebsite: entry.officialWebsite || '',
    verification: entry.verification || 'Listed Candidate',
    verificationSource: entry.verificationSource || 'Directory search reference',
    lastVerified: entry.lastVerified || LAST_VERIFIED,
    featured: Boolean(entry.featured)
  };
}

const restaurants = [
  // 1. Gandimaisamma
  {
    id: 'mannat-arabian-mandi-gandimaisamma',
    name: 'Mannat Arabian Mandi',
    area: 'Gandimaisamma',
    address: 'Nos. 3 & 4, Gandimaisamma X Road, Near Bus Stop, Gandimaisamma, Hyderabad, Telangana 500043',
    category: 'Mandi',
    specialties: 'Mutton Juicy Mandi, Chicken Al-Faham Mandi, Chicken Fry Piece Mandi',
    verification: 'Verified Branch',
    verificationSource: 'District.in, Wanderboat & Swiggy listings',
    referenceUrl: 'https://www.district.in/dining/hyderabad/mannat-arabian-mandi-family-restaurant-suraram',
    featured: true
  },
  {
    id: 'pista-house-gandimaisamma',
    name: 'Pista House',
    area: 'Gandimaisamma',
    address: '4, HCJF+26H M. Kotilingareddy Road, Survey No. 217/A, Dommari Pochampally, Gandimaisamma, Hyderabad, Telangana 500043',
    category: 'Biryani',
    specialties: 'Zafrani Dum Biryani, Chicken Dum Biryani, Hyderabadi Haleem (Seasonal)',
    image: 'assets/restaurants/pista-house-mutton-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Pista_house_mutton_biryani.jpg',
    imageCredit: 'Manyamgrains via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=17.57949777426414,78.4209945161826',
    officialWebsite: 'https://pistahouse.in/pages/store-locator-1',
    verification: 'Verified Branch',
    verificationSource: 'Official Pista House Store Locator',
    featured: true
  },
  {
    id: 'lazeez-arabian-mandi-gandimaisamma',
    name: 'Lazeez Arabian Mandi & Shawarma',
    area: 'Gandimaisamma',
    address: 'Plot No. 161/1, Near Gandimaisamma X-Roads, Gandimaisamma, Hyderabad, Telangana 500043',
    category: 'Mandi',
    specialties: 'Arabian Mandi, Shawarma',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy & Justdial listings'
  },
  {
    id: 'ujwala-grand-gandimaisamma',
    name: 'Ujwala Grand',
    area: 'Gandimaisamma',
    address: 'Near Gandimaisamma & Dundigal Cross Roads, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Hyderabadi Biryani, Multi-cuisine Family Dining',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },

  // 2. Bahadurpally
  {
    id: 'pista-house-bahadurpally',
    name: 'Pista House',
    area: 'Bahadurpally',
    address: 'Bahadurpally Main Road, Bahadurpally, Hyderabad, Telangana 500043',
    category: 'Biryani',
    specialties: 'Zafrani Dum Biryani, Mutton Dum Biryani, Hyderabadi Haleem (Seasonal)',
    image: 'assets/restaurants/pista-house-mutton-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Pista_house_mutton_biryani.jpg',
    imageCredit: 'Manyamgrains via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    officialWebsite: 'https://pistahouse.in/',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial & Swiggy delivery listing (not listed on official store locator)',
    featured: true
  },
  {
    id: 'asdiqa-mandi-bahadurpally',
    name: 'Asdiqa Mandi & Restaurant',
    area: 'Bahadurpally',
    address: 'H.No. 1-139, Bahadurpally, Dundigal-Gandimaisamma, Hyderabad, Telangana 500043',
    category: 'Both',
    specialties: 'Arabian Mandi, Biryani',
    verification: 'Verified Branch',
    verificationSource: 'District.in, Magicpin & Justdial listings'
  },
  {
    id: 'friends-mandi-bahadurpally',
    name: "Friend's Mandi",
    area: 'Bahadurpally',
    address: 'Bahadurpally (Kompally Road corridor), Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Chicken Mandi, Mutton Mandi',
    verification: 'Listed Candidate',
    verificationSource: 'Swiggy & Justdial locality listings'
  },

  // 3. Dundigal
  {
    id: 'em-babu-thinnara-dundigal',
    name: 'Em Babu Thinnara Mandi & Resto',
    area: 'Dundigal',
    address: 'Gandimaisamma X Road, Miyapur Road, Dundigal, Hyderabad, Telangana 500043',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },
  {
    id: 'brr-bawarchi-dundigal',
    name: 'BRR Bawarchi Family Restaurant',
    area: 'Dundigal',
    address: 'Plot 1, Survey 163, Dommara Pochampally Village, Dundigal Mandal, Hyderabad, Telangana 500043',
    category: 'Biryani',
    specialties: 'Hyderabadi Dum Biryani, Family Dining',
    verification: 'Verified Branch',
    verificationSource: 'District.in branch listing'
  },
  {
    id: 'my-village-kitchen-dundigal',
    name: 'My Village Kitchen Restaurant',
    area: 'Dundigal',
    address: 'Beside IG Statue, Sri Residency, Miyapur Highway, Bowrampet, Dundigal, Hyderabad',
    category: 'Biryani',
    specialties: 'Biryani, Group Family Dining',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },
  {
    id: 'dilse-arabian-mandi-dundigal',
    name: 'Dilse Arabian Mandi',
    area: 'Dundigal',
    address: 'Gandimaisamma X Road, Dundigal, Hyderabad, Telangana 500043',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },

  // 4. Kukatpally
  {
    id: 'barkaas-kukatpally',
    name: 'Barkaas Indo Arabic Restaurant',
    area: 'Kukatpally',
    address: '2nd Floor, PNR Empire, Besides Kalamandir Lane, HMT Sathavahana Nagar, Kukatpally, Hyderabad, Telangana 500072',
    category: 'Mandi',
    specialties: 'Big Daddy Mandi, Chicken BBQ Mandi, Mutton Juicy Mandi, Kunafa',
    mapsUrl: 'https://maps.app.goo.gl/3f3PtT8pxZSC5XT37',
    officialWebsite: 'https://www.barkaas.com/',
    verification: 'Verified Branch',
    verificationSource: 'Official Barkaas website & Google Maps share link',
    featured: true
  },
  {
    id: 'the-joint-al-mandi-kukatpally',
    name: 'The Joint Al Mandi',
    area: 'Kukatpally',
    address: '3rd Floor, PNR Empire, NH 65, HMT Sathavahana Nagar, Raji Reddy Nagar, Kukatpally, Hyderabad, Telangana 500072',
    category: 'Mandi',
    specialties: 'Mutton Juicy Mandi, Chicken Al Faham Mandi, Mutton Raan Mandi',
    mapsUrl: 'https://www.google.com/maps/place/THE+JOINT+AL-+MANDI/@17.49562,78.3999284,17z/data=!4m6!3m5!1s0x3bcb91575a0c5bbb:0xabcdcef0031a07ef!8m2!3d17.49562!4d78.3999284',
    officialWebsite: 'https://www.thejointalmandi.com/',
    verification: 'Verified Branch',
    verificationSource: 'Official The Joint Al Mandi website & Google Maps embed'
  },
  {
    id: 'dosthugaallu-mandi-kukatpally',
    name: 'Dosthugaallu Mandi & Restaurant',
    area: 'Kukatpally',
    address: '2-22-85/B, Pipeline Road, Allwyn Colony, Vivekananda Nagar, Kukatpally, Hyderabad, Telangana 500072',
    category: 'Mandi',
    specialties: 'Chicken Fry Mandi, Mutton Mandi, Fish Fry Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy & Justdial branch listings'
  },
  {
    id: 'al-aadaab-mandi-kukatpally',
    name: 'Al Aadaab Arabian Mandi',
    area: 'Kukatpally',
    address: 'Pipeline Road, Opposite Patel Kunta (HUDA) Park, Vijay Nagar Colony, Kukatpally, Hyderabad, Telangana 500072',
    category: 'Mandi',
    specialties: 'Chicken Mandi, Mutton Mandi, Fish Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy Dineout & Justdial branch listings'
  },
  {
    id: 'paradise-biryani-kukatpally',
    name: 'Paradise Biryani',
    area: 'Kukatpally',
    address: 'Lower Ground Floor, South India Shopping Mall Building, Near JNTU Metro Station, Pillar No. A-692, Kukatpally, Hyderabad, Telangana 500085',
    category: 'Biryani',
    specialties: 'Hyderabadi Chicken Dum Biryani, Mutton Dum Biryani',
    image: 'assets/restaurants/paradise-hyderabadi-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Hyderabadi_Biryani_in_Paradise_House.jpg',
    imageCredit: 'Humaira Ali via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    mapsUrl: 'https://www.google.com/maps/place/Paradise+Biryani/@17.491742,78.3983561,17z/data=!4m6!3m5!1s0x3bcb91952b4d7d2b:0xd1c9aa834b19b23f!8m2!3d17.491742!4d78.3983561',
    officialWebsite: 'https://www.paradisefoodcourt.in/restaurants-in-kukatpally-loacation.html',
    verification: 'Verified Branch',
    verificationSource: 'Official Paradise Food Court website & Google Maps embed'
  },

  // 5. KPHB Colony
  {
    id: 'gismat-jail-mandi-kphb',
    name: 'Gismat Jail Mandi',
    area: 'KPHB Colony',
    address: '2nd Floor, PNR Empire Building, Besides Kalamandir, KPHB Main Road, Kukatpally, Hyderabad, Telangana 500072',
    category: 'Mandi',
    specialties: 'Mutton Mandi, Chicken Mandi, Arabian Special Fish, Apricot Delight',
    image: 'assets/restaurants/gismat-jumbo-mandi.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Chicken_jumbo_mandi,_gismat_arabic_restaurant,_labbipet,_vijayawada-DSC_0003.jpg',
    imageCredit: 'V Bhavya via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy & Justdial branch listings',
    featured: true
  },
  {
    id: 'mehfil-kphb',
    name: 'Mehfil Restaurant',
    area: 'KPHB Colony',
    address: 'KPHB Colony (serving KPHB Colony, Kukatpally & JNTU), Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Hyderabadi Chicken & Mutton Dum Biryani, Chicken Majestic, Irani Chai',
    image: 'assets/restaurants/mehfil-kphb.webp',
    imageSource: 'https://www.mehfilbiryani.com/branches/kphb',
    imageCredit: 'Mehfil Group of Restaurants (non-commercial reuse permitted per site terms)',
    mapsUrl: 'https://maps.app.goo.gl/FL82tK4aQcgadzV87',
    officialWebsite: 'https://www.mehfilbiryani.com/branches/kphb',
    verification: 'Verified Branch',
    verificationSource: 'Official Mehfil branch page & Google Maps share link'
  },
  {
    id: 'platform-65-kphb',
    name: 'Platform 65',
    area: 'KPHB Colony',
    address: '3rd Floor, PNR Empire, Beside KPHB Metro Station, Pillar No. A737, Kukatpally, Hyderabad, Telangana 500072',
    category: 'Biryani',
    specialties: 'Kaju Biryani, Special Dum Biryanis, Apollo Fish',
    mapsUrl: 'https://www.google.com/maps/place/Platform+65+,+The+Train+Restaurant/@17.4954104,78.3994266,15z/data=!4m5!3m4!1s0x0:0x58ab48e16b3b6cdb!8m2!3d17.4954104!4d78.3994266',
    officialWebsite: 'https://platform65.in/our-branches/kphb-hyderabad/',
    verification: 'Verified Branch',
    verificationSource: 'Official Platform 65 branch page & Google Maps place link'
  },
  {
    id: 'the-park-arabian-mandi-kphb',
    name: 'The Park Arabian Mandi',
    area: 'KPHB Colony',
    address: 'KPHB Colony Commercial Hub, Kukatpally, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Chicken Ghee Roast Mandi, Arabian Mandi',
    officialWebsite: 'https://www.theparkmandi.com/',
    verification: 'Listed Candidate',
    verificationSource: 'Swiggy & Magicpin locality listings'
  },
  {
    id: 'i-love-mandi-kphb',
    name: 'I Love Mandi',
    area: 'KPHB Colony',
    address: 'Gokul Plots, 9th Phase, KPHB Colony, Hafeezpet, Hyderabad, Telangana 500085',
    category: 'Mandi',
    specialties: 'Chicken Mandi, Mutton Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Wintrav branch address listing'
  },
  {
    id: 'kritunga-kphb',
    name: 'Kritunga Restaurant',
    area: 'KPHB Colony',
    address: 'Near Ramya Grounds, KPHB Phase 3 (PNR Empire / KPHB Main Road corridor), Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Ragi Sangati with Natukodi Pulusu, Bamboo Chicken, Kodi Fry Piece Biryani',
    image: 'assets/restaurants/kritunga-special-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Kritunga_special_chicken_biriyani.JPG',
    imageCredit: 'Hasna e via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    officialWebsite: 'https://kritungarestaurant.com/',
    verification: 'Verified Branch',
    verificationSource: 'Justdial & EazyDiner branch listings'
  },

  // 6. JNTU
  {
    id: 'yum-yum-tree-jntu',
    name: 'Yum Yum Tree Arabian Food Court',
    area: 'JNTU',
    address: 'JNTU Metro Station, Beside Indian Oil Petrol Pump, Dharma Reddy Colony Phase II, KPHB, Hyderabad, Telangana 500090',
    category: 'Mandi',
    specialties: 'Mutton Hand-Piece Mandi, Special Chicken Al Faham Mandi, Chicken Wings Mandi',
    image: 'assets/restaurants/yum-yum-tree-mandi.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Mandi_biryani-yum_yum_tree-Gachibowli-Telangana-DSC001.jpg',
    imageCredit: 'Nskjnv via Wikimedia Commons (CC0 Public Domain) — signature dish photo',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin, District.in & Justdial branch listings',
    featured: true
  },
  {
    id: 'mandi-king-jntu',
    name: 'Mandi King Arabian Restaurant',
    area: 'JNTU',
    address: 'Shop No. 101, Manjeera Majestic Commercial, JNTU - Hitech City Road, Dharma Reddy Colony Phase 1, KPHB, Hyderabad, Telangana 500085',
    category: 'Mandi',
    specialties: 'Mutton Madbee, Chicken Faham Mandi, Mixed Grill Platters',
    officialWebsite: 'https://mandikingrestaurant.com/',
    verification: 'Verified Branch',
    verificationSource: 'District.in, Swiggy & Magicpin branch listings',
    featured: true
  },
  {
    id: 'mandilicious-jntu',
    name: 'Mandilicious',
    area: 'JNTU',
    address: '#101, BSR Belleza, 1st Floor, Above HDFC Bank, Opposite JNTU Gate, KPHB Colony, Hyderabad, Telangana 500072',
    category: 'Mandi',
    specialties: 'Mixed Juicy Mandi, Arabian Family Platters',
    officialWebsite: 'https://mandilicious.in/',
    verification: 'Verified Branch',
    verificationSource: 'Official website, Swiggy & Justdial listings'
  },
  {
    id: 'naidu-gari-kunda-biryani-jntu',
    name: 'Naidu Gari Kunda Biryani',
    area: 'JNTU',
    address: '1st Floor, BSR Belleza, Above HDFC Bank, Dharma Reddy Colony, Near JNTU, KPHB, Hyderabad, Telangana 500072',
    category: 'Biryani',
    specialties: 'Special Chicken & Mutton Pot Biryani, Bahubali Thali',
    mapsUrl: 'https://goo.gl/maps/hSgwe1N7n5FXfsCW7',
    officialWebsite: 'https://naidugarikundabiryani.com/branches',
    verification: 'Verified Branch',
    verificationSource: 'Official Naidu Gari Kunda Biryani branches page & Google Maps link'
  },

  // 7. Nizampet
  {
    id: 'hiyya-dino-mandi-nizampet',
    name: 'Hiyya Dino Mandi',
    area: 'Nizampet',
    address: '1st Floor, SBR Pride, GPR Multiplex, Nizampet Road, Jai Bharat Nagar, Nagarjuna Homes, Kukatpally, Hyderabad, Telangana 500085',
    category: 'Mandi',
    specialties: 'Dinosaur-Themed Group Mandi Platters, Mutton & Chicken Mandi',
    officialWebsite: 'https://www.hiyya.in/',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin & Telangana Today branch reports',
    featured: true
  },
  {
    id: 'pista-house-nizampet',
    name: 'Pista House',
    area: 'Nizampet',
    address: 'Ground Floor, F9XR+64J Fortune Signature, Nizampet X Road, Sardar Patel Nagar, KPHB, Hyderabad, Telangana 500085',
    category: 'Biryani',
    specialties: 'Zafrani Dum Biryani, Hyderabadi Haleem (Seasonal)',
    image: 'assets/restaurants/pista-house-mutton-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Pista_house_mutton_biryani.jpg',
    imageCredit: 'Manyamgrains via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=17.499182529012757,78.39280740525855',
    officialWebsite: 'https://pistahouse.in/pages/store-locator-1',
    verification: 'Verified Branch',
    verificationSource: 'Official Pista House Store Locator'
  },
  {
    id: 'mehfil-nizampet',
    name: 'Mehfil Restaurant',
    area: 'Nizampet',
    address: '49/15, Jai Bharat Nagar, Nizampet X Roads, Beside More Mega Store, Kukatpally, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Chicken & Mutton Dum Biryani, Chicken Majestic, Irani Chai',
    image: 'assets/restaurants/mehfil-nizampet-x-road.webp',
    imageSource: 'https://www.mehfilbiryani.com/branches/nizampet-x-road',
    imageCredit: 'Mehfil Group of Restaurants (non-commercial reuse permitted per site terms)',
    mapsUrl: 'https://maps.app.goo.gl/4qk8kbzjG8NY3P3U6',
    officialWebsite: 'https://www.mehfilbiryani.com/branches/nizampet-x-road',
    verification: 'Verified Branch',
    verificationSource: 'Official Mehfil branch page & Google Maps share link'
  },
  {
    id: 'arabian-mandi-nizampet',
    name: 'Arabian Mandi Nizampet',
    area: 'Nizampet',
    address: '1st Floor, Plot No. 23, Above Bata Showroom, Balaji Nagar, Nizampet, Hyderabad, Telangana 500090',
    category: 'Mandi',
    specialties: 'Chicken Mandi, Mutton Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin & Justdial branch listings'
  },
  {
    id: 'new-indo-arabian-mandi-nizampet',
    name: 'New Indo Arabian Mandi House',
    area: 'Nizampet',
    address: 'Nizampet Main Road, Nizampet, Hyderabad, Telangana 500090',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Listed Candidate',
    verificationSource: 'Swiggy & District.in locality listings'
  },

  // 8. Pragathi Nagar
  {
    id: 'kritunga-pragathi-nagar',
    name: 'Kritunga Restaurant',
    area: 'Pragathi Nagar',
    address: '2nd Floor, Pragathi Heights, Plot No. 45 & 46, Opposite Indian Bank, Pragathi Nagar Road, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Rayalaseema Mutton Fry Biryani, Bamboo Chicken, Ragi Sangati',
    image: 'assets/restaurants/kritunga-special-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Kritunga_special_chicken_biriyani.JPG',
    imageCredit: 'Hasna e via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    officialWebsite: 'https://kritungarestaurant.com/',
    verification: 'Verified Branch',
    verificationSource: 'EazyDiner & Swiggy branch listings'
  },
  {
    id: 'gismat-jail-mandi-pragathi-nagar',
    name: 'Gismat Jail Mandi',
    area: 'Pragathi Nagar',
    address: 'Plot 1534 & 1535, Elite Commercial Complex, Manjeera Water Tank Road, Pragathi Nagar, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Jail-Themed Chicken & Mutton Mandi, Arabian Special Fish',
    image: 'assets/restaurants/gismat-jumbo-mandi.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Chicken_jumbo_mandi,_gismat_arabic_restaurant,_labbipet,_vijayawada-DSC_0003.jpg',
    imageCredit: 'V Bhavya via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    verification: 'Verified Branch',
    verificationSource: 'District.in & Justdial branch listings'
  },
  {
    id: 'mandi-99-pragathi-nagar',
    name: 'Mandi 99',
    area: 'Pragathi Nagar',
    address: 'Pragathi Nagar - Bachupally Main Road, Pragathi Nagar, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Chicken Mandi, Mutton Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },
  {
    id: 'chichaz-kitchen-pragathi-nagar',
    name: "Chicha'z Kitchen",
    area: 'Pragathi Nagar',
    address: 'Near Apartment No. 800, Pragathi Nagar, Bachupally, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Hyderabadi Dum Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },

  // 9. Hyder Nagar
  {
    id: 'shah-ghouse-hyder-nagar',
    name: 'Shah Ghouse Hotel & Restaurant',
    area: 'Hyder Nagar',
    address: 'H.No. 125/43, Plot No. 6, 1st Floor, Seven Hills Colony, Hyder Nagar, Nizampet, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Hyderabadi Mutton & Chicken Dum Biryani, Pathar ka Ghosht, Haleem',
    image: 'assets/restaurants/shah-ghouse-haleem.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Shah_Ghouse_Haleem.jpg',
    imageCredit: 'Amit Pathak via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    officialWebsite: 'https://www.shahghouse.co.in/',
    verification: 'Verified Branch',
    verificationSource: 'Justdial satellite branch listing'
  },
  {
    id: 'falana-mandi-hyder-nagar',
    name: 'Falana Arabian Mandi House',
    area: 'Hyder Nagar',
    address: 'Hyder Nagar, KPHB Colony, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },
  {
    id: 'holi-bar-restaurant-hyder-nagar',
    name: 'Holi Bar & Restaurant',
    area: 'Hyder Nagar',
    address: 'Bhavya Alekhya Exotica Commercial Complex, Hyder Nagar, Kukatpally, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Hyderabadi Dum Biryani, Family Dining & Starters',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin, Swiggy & VenueBookingz listings'
  },
  {
    id: 'moghuls-paradiez-hyder-nagar',
    name: 'Moghuls Paradiez Restaurant',
    area: 'Hyder Nagar',
    address: 'Hyder Nagar, Kukatpally, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Mughlai Biryani, Group Banquet Dining',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },

  // 10. Chintal
  {
    id: 'sahara-family-restaurant-chintal',
    name: 'Sahara Family Restaurant',
    area: 'Chintal',
    address: 'Plots No. 213, 214, 217 (6-172/3NR), Sudarshan Nagar, HMT Road, Chintal, Hyderabad, Telangana 500054',
    category: 'Both',
    specialties: 'Hyderabadi Biryani, North Indian & Family Dining',
    verification: 'Verified Branch',
    verificationSource: 'District.in, Magicpin & Justdial branch listings'
  },
  {
    id: 'kritunga-chintal',
    name: 'Kritunga Restaurant',
    area: 'Chintal',
    address: '3rd Floor, A2A Central, Jeedimetla Main Road, Surya Nagar, Chintal, Quthbullapur Circle, Hyderabad, Telangana 500054',
    category: 'Biryani',
    specialties: 'Bamboo Chicken, Rayalaseema Mutton Biryani, Ragi Sangati',
    image: 'assets/restaurants/kritunga-special-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Kritunga_special_chicken_biriyani.JPG',
    imageCredit: 'Hasna e via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    officialWebsite: 'https://kritungarestaurant.com/',
    verification: 'Verified Branch',
    verificationSource: 'District.in & Magicpin branch listings'
  },
  {
    id: 'ana-sagar-chintal',
    name: 'Ana Sagar Family Restaurant',
    area: 'Chintal',
    address: 'Chintal, Quthbullapur Circle, Hyderabad, Telangana 500054',
    category: 'Both',
    specialties: 'Mandi, Biryani, Multi-cuisine Family Meals',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin branch listing'
  },

  // 11. IDPL
  {
    id: 'al-saba-hotel-idpl',
    name: 'Al-Saba Hotel',
    area: 'IDPL',
    address: 'Shop No. 60-9/1, IDPL X Road, Near Indian Oil Petrol Pump, Chintal, Hyderabad, Telangana 500054',
    category: 'Biryani',
    specialties: 'Hyderabadi Biryani, Kalyani Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin, Wanderboat & Justdial branch listings'
  },
  {
    id: 'veg-shanti-family-dhaba-idpl',
    name: 'Veg Shanti Family Dhaba',
    area: 'IDPL',
    address: '1st Floor, Plot No. 47-11, Near Ganesh Nagar Bus Stop, Sri Sai Colony, IDPL, Chintal, Hyderabad, Telangana 500054',
    category: 'Biryani',
    specialties: 'Vegetarian Biryanis, North Indian Dhaba Combos',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin & Wanderboat branch listings'
  },

  // 12. Gajularamaram
  {
    id: 'al-barkat-biryani-gajularamaram',
    name: 'Al-Barkat Biryani House',
    area: 'Gajularamaram',
    address: 'Shop No. 1, Ground Floor, Circle-57, Shapur Nagar, Gajularamaram, Hyderabad, Telangana 500055',
    category: 'Biryani',
    specialties: 'Hyderabadi Biryani, Indo-Chinese Starters',
    verification: 'Verified Branch',
    verificationSource: 'District.in branch listing'
  },
  {
    id: 'signature-mandi-gajularamaram',
    name: 'Signature Mandi & Restaurant',
    area: 'Gajularamaram',
    address: 'Gajularamaram, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Group Arabian Mandi Platters',
    verification: 'Listed Candidate',
    verificationSource: 'District.in locality listing'
  },
  {
    id: 'mrcb-family-restaurant-gajularamaram',
    name: 'MRCB Family Restaurant',
    area: 'Gajularamaram',
    address: 'Beside Chitharamma Temple, Near UMCC Hospital, Gajularamaram Main Road, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Budget Biryanis, Family Meals',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },
  {
    id: 'medapadu-biryani-gajularamaram',
    name: 'Medapadu Biryani',
    area: 'Gajularamaram',
    address: 'Vokshit Enclave, Road No. 2, Balaji Layout, Mettakanigudem, Gajularamaram, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Local Biryani Packs',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin branch listing'
  },

  // 13. Shapur Nagar
  {
    id: 'abu-zayed-bait-al-mandi-shapur-nagar',
    name: 'Abu Zayed Bait Al Mandi',
    area: 'Shapur Nagar',
    address: 'Shapur Nagar Main Road, Phase 1, Hyderabad, Telangana 500055',
    category: 'Mandi',
    specialties: 'Arabian Mandi, Middle Eastern Platters, Kunafa',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy, Magicpin & Justdial branch listings'
  },
  {
    id: 'pakeza-kalyani-biryani-shapur-nagar',
    name: 'Pakeza Kalyani Biryani',
    area: 'Shapur Nagar',
    address: 'Plot No. 83, Gajularamaram Road, Shapur Nagar, Jeedimetla, Hyderabad, Telangana 500055',
    category: 'Biryani',
    specialties: 'Kalyani Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin & Justdial branch listings'
  },
  {
    id: 'magic-bucket-biryani-shapur-nagar',
    name: 'Magic Bucket Biryani',
    area: 'Shapur Nagar',
    address: 'Door No. 32-004, 2nd Floor, Serena Shopping Mall, Shapur Nagar Main Road, Hyderabad, Telangana 500055',
    category: 'Both',
    specialties: 'Bucket Biryani, Arabian Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy, District.in & Magicpin branch listings'
  },

  // 14. Jeedimetla
  {
    id: 'the-park-arabian-mandi-jeedimetla',
    name: 'The Park Arabian Mandi',
    area: 'Jeedimetla',
    address: 'Jeedimetla - Chintal Road, Jeedimetla, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Chicken Ghee Roast Mandi, Mixed Platters',
    officialWebsite: 'https://www.theparkmandi.com/',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy branch listing'
  },
  {
    id: 'sagar-arabian-mandi-jeedimetla',
    name: 'Sagar Arabian Mandi',
    area: 'Jeedimetla',
    address: 'Survey 283, Shapur Nagar, Quthbullapur, Jeedimetla, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Mutton Mandi, Chicken Mandi',
    verification: 'Verified Branch',
    verificationSource: 'District.in branch listing'
  },
  {
    id: 'darbars-mandi-jeedimetla',
    name: "Darbar's Mandi & Restaurant",
    area: 'Jeedimetla',
    address: 'Near Mayur Bar, Pipeline Road, IDA Jeedimetla, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },
  {
    id: 'grill-house-mandi-jeedimetla',
    name: 'Grill House Arabian Mandi',
    area: 'Jeedimetla',
    address: 'Jeedimetla, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi, Kebabs',
    verification: 'Listed Candidate',
    verificationSource: 'Magicpin locality listing'
  },

  // 15. Balanagar
  {
    id: 'the-mandi-nation-balanagar',
    name: 'The Mandi Nation',
    area: 'Balanagar',
    address: '1st Floor, Main Road, Opposite BBR Hospital, Balanagar, Hyderabad, Telangana 500042',
    category: 'Mandi',
    specialties: 'Arabian Mandi, Middle Eastern & North Indian',
    verification: 'Verified Branch',
    verificationSource: 'EazyDiner & UpTo75 branch listings'
  },
  {
    id: 'bahar-biryani-cafe-balanagar',
    name: 'Bahar Biryani Cafe',
    area: 'Balanagar',
    address: '6-2-102/1/D/5, Near Vimal Theatre, Balanagar, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Hyderabadi Biryani',
    verification: 'Verified Branch',
    verificationSource: 'District.in branch listing'
  },
  {
    id: 'mummy-biryani-balanagar',
    name: 'Mummy Biryani',
    area: 'Balanagar',
    address: '6-48/28, Chowrasta, Balanagar, Hyderabad, Telangana 500042',
    category: 'Biryani',
    specialties: 'Hyderabadi Dum Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin branch listing'
  },

  // 16. Suraram
  {
    id: 'shah-arabian-mandi-suraram',
    name: 'Shah Arabian Mandi',
    area: 'Suraram',
    address: 'VLG Road, Suraram, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },
  {
    id: 'ns-kitchen-suraram',
    name: 'NS Kitchen Godavari Pulao & Dum Biryani',
    area: 'Suraram',
    address: '5-330, Suraram Colony, 2nd Om Jhanda, Suraram, Hyderabad, Telangana 500055',
    category: 'Biryani',
    specialties: 'Godavari Pulao, Dum Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin branch listing'
  },
  {
    id: 'biryani-house-suraram',
    name: 'Biryani House',
    area: 'Suraram',
    address: 'H.No. 3-79, Suraram Colony, Quthbullapur Circle No. 25, Hyderabad, Telangana 500055',
    category: 'Biryani',
    specialties: 'Dum Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy branch listing'
  },

  // 17. Quthbullapur
  {
    id: 'ms-mandi-quthbullapur',
    name: 'MS Mandi Arabian Cuisine',
    area: 'Quthbullapur',
    address: 'H.No. 06-631/16/NR, Vimana Puri Colony, Quthbullapur, Jeedimetla, Hyderabad, Telangana 500055',
    category: 'Mandi',
    specialties: 'Arabian Mandi',
    verification: 'Verified Branch',
    verificationSource: 'District.in branch listing'
  },
  {
    id: 'house-of-biryani-quthbullapur',
    name: 'House Of Biryani',
    area: 'Quthbullapur',
    address: 'Survey No. 188/B, Plot 4/5/12, 1st Floor, Sagar Enclave, Circle 25, Quthbullapur, Chintal Main Road, Hyderabad',
    category: 'Biryani',
    specialties: 'Hyderabadi Biryani',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin branch listing'
  },
  {
    id: 'babugari-pulaos-quthbullapur',
    name: 'Babugari Pulaos and Biryanis',
    area: 'Quthbullapur',
    address: 'Suchitra Road, Raghavendra Colony, Sri Durga Estates, Quthbullapur, Hyderabad, Telangana 500067',
    category: 'Biryani',
    specialties: 'Pulaos, Biryanis',
    verification: 'Verified Branch',
    verificationSource: 'Grexa branch listing'
  },

  // 18. Suchitra
  {
    id: 'gismat-jail-mandi-suchitra',
    name: 'Gismat Jail Mandi',
    area: 'Suchitra',
    address: '3rd Floor, Westside Building, Suchitra Cross Road, Suchitra, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Jail-Themed Mutton & Chicken Mandi',
    image: 'assets/restaurants/gismat-jumbo-mandi.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Chicken_jumbo_mandi,_gismat_arabic_restaurant,_labbipet,_vijayawada-DSC_0003.jpg',
    imageCredit: 'V Bhavya via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    verification: 'Verified Branch',
    verificationSource: 'Justdial & Restaurant Guru branch listings'
  },
  {
    id: 'pista-house-suchitra',
    name: 'Pista House',
    area: 'Suchitra',
    address: 'Suchitra Cross Road, Santa Sriram Estates, Jeedimetla, Hyderabad, Telangana 500063',
    category: 'Biryani',
    specialties: 'Zafrani Dum Biryani, Hyderabadi Haleem (Seasonal)',
    image: 'assets/restaurants/pista-house-mutton-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Pista_house_mutton_biryani.jpg',
    imageCredit: 'Manyamgrains via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=17.51292918857357,78.48066151373463',
    officialWebsite: 'https://pistahouse.in/pages/store-locator-1',
    verification: 'Verified Branch',
    verificationSource: 'Official Pista House Store Locator'
  },
  {
    id: 'chirag-arabian-mandi-suchitra',
    name: 'Chirag Arabian Mandi',
    area: 'Suchitra',
    address: 'Near Suchitra Junction, Suchitra, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi Rice Platters',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },
  {
    id: 'little-arabia-suchitra',
    name: 'Little Arabia',
    area: 'Suchitra',
    address: 'Near True Value, Suchitra, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi, Family Partition Seating',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },
  {
    id: 'wow-mandi-suchitra',
    name: 'Wow Mandi',
    area: 'Suchitra',
    address: 'Suchitra Cross Road, Suchitra, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Arabian Mandi, Starters',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  },

  // 19. Kompally
  {
    id: 'barkaas-kompally',
    name: 'Barkaas Indo Arabic Restaurant',
    area: 'Kompally',
    address: 'H.No. 3-10/2, Survey No. 105/C, Satyam Enclave, NH 44, Adjacent to Cine Planet, Kompally, Hyderabad, Telangana',
    category: 'Mandi',
    specialties: 'Big Daddy Mandi, Chicken BBQ Mandi, Mutton Juicy Mandi',
    mapsUrl: 'https://maps.app.goo.gl/JYB4ec1i7tK3vksK6',
    officialWebsite: 'https://www.barkaas.com/',
    verification: 'Verified Branch',
    verificationSource: 'Official Barkaas website & Google Maps share link'
  },
  {
    id: 'paradise-biryani-kompally',
    name: 'Paradise Biryani',
    area: 'Kompally',
    address: 'Sy. No. 103/B, Brundavan Colony, Kompally, Secunderabad, Hyderabad, Telangana 500014',
    category: 'Biryani',
    specialties: 'Hyderabadi Chicken Dum Biryani, Mutton Dum Biryani',
    image: 'assets/restaurants/paradise-hyderabadi-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Hyderabadi_Biryani_in_Paradise_House.jpg',
    imageCredit: 'Humaira Ali via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    mapsUrl: 'https://www.google.com/maps/place/Paradise+Biryani/@17.526052,78.4829764,17z/data=!4m6!3m5!1s0x3bcb8555780d310d:0x449e6eb1df43b743!8m2!3d17.526052!4d78.4829764',
    officialWebsite: 'https://www.paradisefoodcourt.in/restaurants-in-kompally.html',
    verification: 'Verified Branch',
    verificationSource: 'Official Paradise Food Court website & Google Maps embed'
  },
  {
    id: 'mandi-bistro-kompally',
    name: 'Mandi Bistro',
    area: 'Kompally',
    address: '1st Floor, Plot No. 1, Medchal Road, Opposite Satyam Enclave, Near D-Mart, Kompally, Hyderabad, Telangana 500067',
    category: 'Mandi',
    specialties: 'Chicken Mandi, Mutton Mandi, Arabian Desserts',
    verification: 'Verified Branch',
    verificationSource: 'Justdial & Homefoodi branch listings'
  },
  {
    id: 'platform-65-kompally',
    name: 'Platform 65',
    area: 'Kompally',
    address: '2nd Floor, Ratna Arcade Building, Beside Shiva Shivani Degree College, Above Croma Store, Kompally, Hyderabad, Telangana 500014',
    category: 'Biryani',
    specialties: 'Kaju Biryani, Special Dum Biryanis, Apollo Fish',
    mapsUrl: 'https://www.google.com/maps/place/Platform+65+-+The+Train+Restaurant/@17.5319568,78.4876401,15z/data=!4m6!3m5!1s0x3bcb85aab671268d:0x2e4fca0d10bf0eae!8m2!3d17.5319568!4d78.4876401!16s%2Fg%2F11rfc4y7jz?entry=ttu',
    officialWebsite: 'https://platform65.in/our-branches/kompally-hyderabad/',
    verification: 'Verified Branch',
    verificationSource: 'Official Platform 65 branch page & Google Maps place link'
  },
  {
    id: 'new-mehfil-kompally',
    name: 'New Mehfil Family Dhaba',
    area: 'Kompally',
    address: 'Plot No. 160/P, Dhulapally X Road, Kompally, Hyderabad, Telangana 500100',
    category: 'Biryani',
    specialties: 'Hyderabadi Dum Biryani, Family Dhaba Dining',
    verification: 'Verified Branch',
    verificationSource: 'Magicpin branch listing (independent from Mehfil Group)'
  },
  {
    id: 'hiyya-space-mandi-kompally',
    name: 'Hiyya Space Mandi',
    area: 'Kompally',
    address: '3rd Floor, Fairmount Downtown, Doolapally Road, Devender Colony, Bollaram, Kompally, Hyderabad, Telangana 500100',
    category: 'Mandi',
    specialties: 'Space-Themed Mandi Platters',
    mapsUrl: 'https://maps.app.goo.gl/dFoDiSko2MFTEWtW6',
    officialWebsite: 'https://hiyya-space-mandi.lovable.app/',
    verification: 'Verified Branch',
    verificationSource: 'Official site schema & Google Maps share link'
  },
  {
    id: 'chickpet-donne-biryani-kompally',
    name: 'Chickpet Donne Biryani House',
    area: 'Kompally',
    address: '1st Floor, Ganga Enclave, Beside D-Mart, Petbasheerabad, Kompally, Hyderabad, Telangana 500055',
    category: 'Biryani',
    specialties: 'Donne Biryani, Donne Pulao',
    verification: 'Verified Branch',
    verificationSource: 'Slurrp branch listing'
  },

  // 20. Bachupally
  {
    id: 'pista-house-bachupally',
    name: 'Pista House',
    area: 'Bachupally',
    address: 'Miyapur Road, Bachupally, Hyderabad, Telangana 500118',
    category: 'Biryani',
    specialties: 'Zafrani Dum Biryani, Hyderabadi Haleem (Seasonal)',
    image: 'assets/restaurants/pista-house-mutton-biryani.webp',
    photoKind: 'signature-food',
    imageSource: 'https://commons.wikimedia.org/wiki/File:Pista_house_mutton_biryani.jpg',
    imageCredit: 'Manyamgrains via Wikimedia Commons (CC BY-SA 4.0) — signature dish photo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=17.543944898627228,78.37073090964786',
    officialWebsite: 'https://pistahouse.in/pages/store-locator-1',
    verification: 'Verified Branch',
    verificationSource: 'Official Pista House Store Locator'
  },
  {
    id: 'raju-gari-biryani-bachupally',
    name: 'Raju Gari Biryani',
    area: 'Bachupally',
    address: 'Near Swastik Hospital, Opposite Sreeman Narayana School, Nizampet Road, Bachupally, Hyderabad, Telangana 500118',
    category: 'Biryani',
    specialties: 'Andhra-Style & Pot Biryanis',
    verification: 'Verified Branch',
    verificationSource: 'Justdial branch listing'
  },
  {
    id: '9-star-family-restaurant-bachupally',
    name: '9 Star Family Restaurant & Bakers',
    area: 'Bachupally',
    address: 'Plot No. 7, Near Community Hall, Beside Bharat Petroleum, Bachupally, Miyapur, Hyderabad, Telangana 500090',
    category: 'Biryani',
    specialties: 'Tandoori Starters, Dum Biryani, Family Dining',
    verification: 'Verified Branch',
    verificationSource: 'Swiggy & Magicpin branch listings'
  },
  {
    id: 'sizzling-panda-bachupally',
    name: 'Sizzling Panda',
    area: 'Bachupally',
    address: 'Bachupally, Hyderabad, Telangana',
    category: 'Biryani',
    specialties: 'Biryani, Multi-cuisine & Chinese',
    verification: 'Listed Candidate',
    verificationSource: 'Justdial locality listing'
  }
].map(makeRestaurant);
